import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import cors from 'cors';
import { db, initializeDatabase } from './db.js';
import {
  createSession,
  deleteSession,
  hashPassword,
  isProtectedDeveloperTarget,
  requireAuth,
  requireRoles,
  verifyPassword,
  type AuthedRequest,
  type UserRole,
} from './auth.js';
import {
  authIpRateLimiter,
  authedRateLimiter,
  checkAccountBackoff,
  clearAccountBackoff,
  publicRateLimiter,
  recordAccountFailure,
} from './rateLimit.js';
import {
  isValidCredentialId,
  isValidSlug,
  isValidUuid,
  validateCircularBody,
  validateCredentialBody,
  validateEventBody,
  validateEventRegistrationBody,
  validateLoginBody,
  validateRegisterBody,
  validateUploadBody,
  validateUserPatchBody,
} from './validation.js';
import { resolveSafeUpload, validateAndSaveUpload } from './uploads.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const JSON_BODY_LIMIT = process.env.JSON_BODY_LIMIT || '15mb';

// Remove Express fingerprint header
app.disable('x-powered-by');

// Trust proxy when deployed behind a reverse proxy (configurable)
if (process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

// Baseline security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: JSON_BODY_LIMIT }));

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Hardened file download/preview endpoint (never executes uploaded content)
app.get('/api/uploads/:filename', publicRateLimiter, (req, res: Response) => {
  const filename = String(req.params.filename || '');
  const resolved = resolveSafeUpload(filename);
  if (!resolved) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Content-Type', resolved.typeInfo.mime);
  res.setHeader(
    'Content-Disposition',
    `${resolved.typeInfo.disposition}; filename="${filename}"`
  );
  res.sendFile(resolved.fullPath);
});

// Upload event banner image or PDF document (Admin & Developer only)
app.post(
  '/api/upload',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  (req, res: Response) => {
    const parsed = validateUploadBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const saved = validateAndSaveUpload(parsed.data.dataUrl);
    if (!saved.ok) {
      res.status(saved.status).json({ error: saved.error });
      return;
    }

    res.status(201).json({
      url: `/api/uploads/${saved.storedName}`,
      fileName: parsed.data.fileName,
      mime: saved.mime,
      size: saved.size,
    });
  }
);

// Health check
app.get(
  '/api/health',
  publicRateLimiter,
  asyncHandler(async (_req, res: Response) => {
    try {
      await db.execute('SELECT 1');
      res.json({
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error('[health] Database connectivity error:', err);
      res.status(503).json({ status: 'error', error: 'Service temporarily unavailable.' });
    }
  })
);

// Public Registration (always creates 'participant' — never 'admin' or 'developer')
app.post(
  '/api/auth/register',
  authIpRateLimiter,
  asyncHandler(async (req, res: Response) => {
    const parsed = validateRegisterBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { fullName, email, password } = parsed.data;
    const backoff = checkAccountBackoff(email);
    if (!backoff.allowed) {
      res.setHeader('Retry-After', String(backoff.retryAfterSec));
      res.status(429).json({
        error: `Too many attempts for this email. Please retry in ${backoff.retryAfterSec}s.`,
      });
      return;
    }

    const existing = await db.execute({
      sql: `SELECT id FROM users WHERE email = ?`,
      args: [email],
    });
    if (existing.rows.length > 0) {
      recordAccountFailure(email);
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const id = crypto.randomUUID();
    await db.execute({
      sql: `INSERT INTO users (id, full_name, email, password_hash, role, is_protected)
            VALUES (?, ?, ?, ?, 'participant', 0)`,
      args: [id, fullName, email, hashPassword(password)],
    });

    clearAccountBackoff(email);
    const token = await createSession(id);
    res.status(201).json({
      token,
      user: { id, fullName, email, role: 'participant', isProtected: false },
    });
  })
);

// Login (per-IP + per-account exponential backoff, never hard lockout)
app.post(
  '/api/auth/login',
  authIpRateLimiter,
  asyncHandler(async (req, res: Response) => {
    const parsed = validateLoginBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { email, password } = parsed.data;
    const backoff = checkAccountBackoff(email);
    if (!backoff.allowed) {
      res.setHeader('Retry-After', String(backoff.retryAfterSec));
      res.status(429).json({
        error: `Too many failed login attempts. Please wait ${backoff.retryAfterSec}s and try again.`,
      });
      return;
    }

    const result = await db.execute({
      sql: `SELECT id, full_name, email, password_hash, role, is_protected
            FROM users WHERE email = ?`,
      args: [email],
    });

    const row = result.rows[0];
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      recordAccountFailure(email);
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    clearAccountBackoff(email);
    const userId = String(row.id);
    const token = await createSession(userId);
    res.json({
      token,
      user: {
        id: userId,
        fullName: String(row.full_name),
        email: String(row.email),
        role: String(row.role) as UserRole,
        isProtected: Number(row.is_protected) === 1,
      },
    });
  })
);

// Current authenticated user
app.get(
  '/api/auth/me',
  requireAuth,
  authedRateLimiter,
  (req: AuthedRequest, res: Response) => {
    res.json({ user: req.user });
  }
);

// Logout
app.post(
  '/api/auth/logout',
  requireAuth,
  authedRateLimiter,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    if (req.sessionTokenHash) {
      await deleteSession(req.sessionTokenHash);
    }
    res.json({ ok: true });
  })
);

// --- User Management (Admin & Developer only, strict Developer protection) ---
app.get(
  '/api/users',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (_req, res: Response) => {
    const result = await db.execute(
      `SELECT id, full_name, email, role, is_protected, created_at FROM users ORDER BY created_at DESC`
    );
    res.json({
      users: result.rows.map((r) => ({
        id: String(r.id),
        fullName: String(r.full_name),
        email: String(r.email),
        role: String(r.role),
        isProtected: Number(r.is_protected) === 1,
        createdAt: String(r.created_at),
      })),
    });
  })
);

app.patch(
  '/api/users/:id',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id);
    if (!isValidUuid(targetId)) {
      res.status(400).json({ error: 'Invalid user ID format.' });
      return;
    }

    const parsed = validateUserPatchBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const targetRes = await db.execute({
      sql: `SELECT id, role, is_protected FROM users WHERE id = ?`,
      args: [targetId],
    });
    const target = targetRes.rows[0];
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const isProtected = isProtectedDeveloperTarget({
      id: String(target.id),
      role: String(target.role),
      is_protected: Number(target.is_protected),
    });

    if (isProtected && req.user?.id !== targetId) {
      res.status(403).json({
        error: 'Protected Developer account cannot be modified by other users.',
      });
      return;
    }

    const { fullName, role: nextRole } = parsed.data;
    if (nextRole) {
      if (isProtected && nextRole !== 'developer') {
        res.status(403).json({
          error: 'Protected Developer role cannot be downgraded or changed.',
        });
        return;
      }
      if (nextRole === 'developer' && req.user?.role !== 'developer') {
        res.status(403).json({
          error: 'Only a Developer can assign the Developer role.',
        });
        return;
      }
    }

    await db.execute({
      sql: `UPDATE users
            SET full_name = COALESCE(?, full_name),
                role = COALESCE(?, role),
                updated_at = datetime('now')
            WHERE id = ?`,
      args: [fullName ?? null, nextRole ?? null, targetId],
    });

    res.json({ ok: true });
  })
);

app.delete(
  '/api/users/:id',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id);
    if (!isValidUuid(targetId)) {
      res.status(400).json({ error: 'Invalid user ID format.' });
      return;
    }

    const targetRes = await db.execute({
      sql: `SELECT id, role, is_protected FROM users WHERE id = ?`,
      args: [targetId],
    });
    const target = targetRes.rows[0];
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (
      isProtectedDeveloperTarget({
        id: String(target.id),
        role: String(target.role),
        is_protected: Number(target.is_protected),
      })
    ) {
      res.status(403).json({
        error: 'Protected Developer account cannot be deleted.',
      });
      return;
    }

    await db.execute({ sql: `DELETE FROM users WHERE id = ?`, args: [targetId] });
    res.json({ ok: true });
  })
);

// --- Events ---
app.get(
  '/api/events',
  publicRateLimiter,
  asyncHandler(async (_req, res: Response) => {
    const result = await db.execute(
      `SELECT * FROM events ORDER BY created_at DESC`
    );
    res.json({ events: result.rows });
  })
);

app.post(
  '/api/events',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const parsed = validateEventBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { title, type, status, date, mode, location, fee, summary, details } =
      parsed.data;

    const slugBase =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'event';
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;
    const id = crypto.randomUUID();

    await db.execute({
      sql: `INSERT INTO events
            (id, slug, title, type, status, event_date, mode, location, fee, summary, details_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        slug,
        title,
        type,
        status,
        date,
        mode,
        location,
        fee,
        summary,
        JSON.stringify(details),
      ],
    });

    res.status(201).json({ id, slug });
  })
);

// Update an existing event (Admin & Developer only)
app.put(
  '/api/events/:slug',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const slug = String(req.params.slug);
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid event slug format.' });
      return;
    }

    const parsed = validateEventBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const existing = await db.execute({
      sql: `SELECT id, details_json FROM events WHERE slug = ?`,
      args: [slug],
    });
    const row = existing.rows[0];
    if (!row) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    let prevDetails: Record<string, unknown> = {};
    try {
      prevDetails = JSON.parse(String(row.details_json || '{}')) as Record<
        string,
        unknown
      >;
    } catch {
      prevDetails = {};
    }

    const { title, type, status, date, mode, location, fee, summary, details } =
      parsed.data;

    await db.execute({
      sql: `UPDATE events
            SET title = ?,
                type = ?,
                status = ?,
                event_date = ?,
                mode = ?,
                location = ?,
                fee = ?,
                summary = ?,
                details_json = ?
            WHERE slug = ?`,
      args: [
        title,
        type,
        status,
        date,
        mode,
        location,
        fee,
        summary,
        JSON.stringify({ ...prevDetails, ...details }),
        slug,
      ],
    });

    res.json({ ok: true, slug });
  })
);

// Delete an event (Admin & Developer only)
app.delete(
  '/api/events/:slug',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const slug = String(req.params.slug);
    if (!isValidSlug(slug)) {
      res.status(400).json({ error: 'Invalid event slug format.' });
      return;
    }
    await db.execute({ sql: `DELETE FROM events WHERE slug = ?`, args: [slug] });
    res.json({ ok: true });
  })
);

// --- Event Registration (Full Dynamic Form — Public) ---
app.post(
  '/api/events/:slug/register-form',
  publicRateLimiter,
  asyncHandler(async (req, res: Response) => {
    const eventSlug = String(req.params.slug).trim();
    if (!isValidSlug(eventSlug)) {
      res.status(400).json({ error: 'Invalid event slug format.' });
      return;
    }

    const parsed = validateEventRegistrationBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    // Confirm event exists before inserting
    const eventCheck = await db.execute({
      sql: `SELECT id FROM events WHERE slug = ?`,
      args: [eventSlug],
    });
    if (eventCheck.rows.length === 0) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    await db.execute({
      sql: `INSERT INTO registrations (
              id, event_slug, user_id, full_name, email, mobile_number,
              gender, date_of_birth, qualification, institution, department,
              designation, experience, whatsapp_confirmed, declaration_confirmed, status
            ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'Confirmed')`,
      args: [
        id,
        eventSlug,
        d.fullName,
        d.email,
        d.mobileNumber,
        d.gender,
        d.dateOfBirth,
        d.qualification,
        d.institution,
        d.department,
        d.designation,
        d.experience,
      ],
    });

    res.status(201).json({ ok: true, id, eventSlug, status: 'Confirmed' });
  })
);

// List ALL registrations across events (Admin & Developer only)
app.get(
  '/api/registrations',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const eventSlug = String(req.query?.eventSlug ?? '').trim();
    if (eventSlug && !isValidSlug(eventSlug)) {
      res.status(400).json({ error: 'Invalid event slug filter.' });
      return;
    }

    const sql = eventSlug
      ? `SELECT r.id, r.event_slug, COALESCE(e.title, r.event_slug) AS event_title,
                r.full_name, r.email, r.mobile_number, r.gender, r.date_of_birth,
                r.qualification, r.institution, r.department, r.designation,
                r.experience, r.whatsapp_confirmed, r.declaration_confirmed,
                r.status, r.created_at
         FROM registrations r
         LEFT JOIN events e ON e.slug = r.event_slug
         WHERE r.event_slug = ?
         ORDER BY r.created_at DESC`
      : `SELECT r.id, r.event_slug, COALESCE(e.title, r.event_slug) AS event_title,
                r.full_name, r.email, r.mobile_number, r.gender, r.date_of_birth,
                r.qualification, r.institution, r.department, r.designation,
                r.experience, r.whatsapp_confirmed, r.declaration_confirmed,
                r.status, r.created_at
         FROM registrations r
         LEFT JOIN events e ON e.slug = r.event_slug
         ORDER BY r.created_at DESC`;

    const result = await db.execute(
      eventSlug ? { sql, args: [eventSlug] } : sql
    );
    res.json({ registrations: result.rows });
  })
);

// List registrations for an event (Admin & Developer only)
app.get(
  '/api/events/:slug/registrations',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const eventSlug = String(req.params.slug).trim();
    if (!isValidSlug(eventSlug)) {
      res.status(400).json({ error: 'Invalid event slug format.' });
      return;
    }

    const result = await db.execute({
      sql: `SELECT id, event_slug, full_name, email, mobile_number, gender,
                   date_of_birth, qualification, institution, department,
                   designation, experience, status, created_at
            FROM registrations
            WHERE event_slug = ?
            ORDER BY created_at DESC`,
      args: [eventSlug],
    });
    res.json({ registrations: result.rows });
  })
);

// --- Event Registration (Legacy Quick Authenticated) ---
app.post(
  '/api/events/:slug/register',
  requireAuth,
  authedRateLimiter,
  asyncHandler(async (req: AuthedRequest, res: Response) => {
    const eventSlug = String(req.params.slug).trim();
    if (!isValidSlug(eventSlug)) {
      res.status(400).json({ error: 'Invalid event slug format.' });
      return;
    }
    await db.execute({
      sql: `INSERT OR IGNORE INTO registrations (id, event_slug, user_id, status)
            VALUES (?, ?, ?, 'Confirmed')`,
      args: [crypto.randomUUID(), eventSlug, req.user!.id],
    });
    res.status(201).json({ ok: true, eventSlug });
  })
);

// --- Circulars ---
app.get(
  '/api/circulars',
  publicRateLimiter,
  asyncHandler(async (_req, res: Response) => {
    const result = await db.execute(
      `SELECT * FROM circulars ORDER BY created_at DESC`
    );
    res.json({ circulars: result.rows });
  })
);

app.post(
  '/api/circulars',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const parsed = validateCircularBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { title, category, summary, body } = parsed.data;
    const id = crypto.randomUUID();
    const refNo = `ED/CIR/${new Date().getFullYear()}/${crypto.randomInt(100, 999)}`;
    const publishedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    await db.execute({
      sql: `INSERT INTO circulars (id, ref_no, title, category, published_date, summary, body_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, refNo, title, category, publishedDate, summary, JSON.stringify(body)],
    });

    res.status(201).json({ id, refNo, publishedDate });
  })
);

// --- Public Credential Verification (Certificates & Offer Letters) ---
app.get(
  '/api/verify/:id',
  publicRateLimiter,
  asyncHandler(async (req, res: Response) => {
    const id = String(req.params.id).trim();
    if (!isValidCredentialId(id)) {
      res.status(400).json({ verified: false, error: 'Invalid credential ID format.' });
      return;
    }

    const result = await db.execute({
      sql: `SELECT id, kind, holder_name, program, role_or_award, issued_date, status, issuer
            FROM credentials WHERE UPPER(id) = UPPER(?)`,
      args: [id],
    });

    const row = result.rows[0];
    if (!row) {
      res.status(404).json({ verified: false, error: 'Credential not found.' });
      return;
    }

    res.json({
      verified: String(row.status) === 'Valid',
      credential: {
        id: String(row.id),
        kind: String(row.kind),
        holderName: String(row.holder_name),
        program: String(row.program),
        roleOrAward: String(row.role_or_award),
        issuedDate: String(row.issued_date),
        status: String(row.status),
        issuer: String(row.issuer),
      },
    });
  })
);

// List all issued credentials (Admin & Developer only)
app.get(
  '/api/credentials',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (_req, res: Response) => {
    const result = await db.execute(
      `SELECT id, kind, holder_name, email, program, role_or_award, issued_date, status, issuer
       FROM credentials ORDER BY created_at DESC`
    );
    res.json({ credentials: result.rows });
  })
);

// Issue new Certificate or Offer Letter (Admin & Developer only)
app.post(
  '/api/credentials',
  requireAuth,
  authedRateLimiter,
  requireRoles('admin', 'developer'),
  asyncHandler(async (req, res: Response) => {
    const parsed = validateCredentialBody(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { kind, holderName, email, program, roleOrAward } = parsed.data;
    const prefix = kind === 'Offer Letter' ? 'ED-OFFER' : 'ED-CERT';
    const id = `${prefix}-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    const issuedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    await db.execute({
      sql: `INSERT INTO credentials (id, kind, holder_name, email, program, role_or_award, issued_date, status, issuer)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Valid', 'Event Desk Operations Team')`,
      args: [id, kind, holderName, email, program, roleOrAward, issuedDate],
    });

    res.status(201).json({
      id,
      kind,
      holderName,
      program,
      roleOrAward,
      issuedDate,
      status: 'Valid',
    });
  })
);

// 404 handler for unknown API routes
app.use('/api', (_req, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handler — never leak stack traces, paths, or raw DB errors
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const errorObj = err as { type?: string; status?: number; message?: string };

  if (errorObj?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON payload.' });
    return;
  }

  if (errorObj?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Request payload is too large.' });
    return;
  }

  const requestId = crypto.randomUUID().slice(0, 8);
  console.error(`[error:${requestId}] ${req.method} ${req.path}:`, err);

  res.status(500).json({
    error: 'An internal server error occurred. Please try again later.',
    requestId,
  });
});

async function start(): Promise<void> {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Event Desk API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
