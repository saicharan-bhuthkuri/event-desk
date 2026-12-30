import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.js';

export type UserRole = 'participant' | 'admin' | 'developer';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isProtected: boolean;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  sessionTokenHash?: string;
}

const SESSION_TTL_DAYS = 7;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string): Promise<string> {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await db.execute({
    sql: `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)`,
    args: [tokenHash, userId, expiresAt],
  });

  return rawToken;
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await db.execute({
    sql: `DELETE FROM sessions WHERE token_hash = ?`,
    args: [tokenHash],
  });
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const rawToken = extractBearerToken(req);
  if (!rawToken) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const tokenHash = hashSessionToken(rawToken);
  try {
    const result = await db.execute({
      sql: `SELECT u.id, u.full_name, u.email, u.role, u.is_protected, s.expires_at
            FROM sessions s
            INNER JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ?`,
      args: [tokenHash],
    });

    const row = result.rows[0];
    if (!row) {
      res.status(401).json({ error: 'Invalid or expired session' });
      return;
    }

    const expiresAt = String(row.expires_at);
    if (new Date(expiresAt).getTime() <= Date.now()) {
      await deleteSession(tokenHash);
      res.status(401).json({ error: 'Session expired' });
      return;
    }

    req.user = {
      id: String(row.id),
      fullName: String(row.full_name),
      email: String(row.email),
      role: String(row.role) as UserRole,
      isProtected: Number(row.is_protected) === 1,
    };
    req.sessionTokenHash = tokenHash;
    next();
  } catch (err) {
    console.error('Auth verification error:', err);
    res.status(500).json({ error: 'Authentication check failed' });
  }
}

export function requireRoles(...allowed: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowed.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}

/**
 * Guarantees that a protected Developer account cannot be deleted, demoted,
 * or modified by any other user (including admins).
 */
export function isProtectedDeveloperTarget(target: {
  id: string;
  role: string;
  is_protected: number | bigint;
}): boolean {
  return target.role === 'developer' || Number(target.is_protected) === 1;
}
