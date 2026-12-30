import type { NextFunction, Request, Response } from 'express';

function envInt(name: string, fallback: number, min = 1): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return parsed;
}

export const rateLimitConfig = {
  // Public endpoints (moderate)
  publicWindowMs: envInt('RATE_LIMIT_PUBLIC_WINDOW_MS', 60_000, 1_000),
  publicMax: envInt('RATE_LIMIT_PUBLIC_MAX', 60, 1),

  // Authenticated user actions (looser)
  authedWindowMs: envInt('RATE_LIMIT_AUTHED_WINDOW_MS', 60_000, 1_000),
  authedMax: envInt('RATE_LIMIT_AUTHED_MAX', 120, 1),

  // Auth routes — per-IP window (stricter)
  authIpWindowMs: envInt('RATE_LIMIT_AUTH_IP_WINDOW_MS', 15 * 60_000, 1_000),
  authIpMax: envInt('RATE_LIMIT_AUTH_IP_MAX', 20, 1),

  // Auth routes — per-account exponential backoff (no hard lockout)
  authAcctBaseMs: envInt('RATE_LIMIT_AUTH_ACCT_BASE_MS', 5_000, 500),
  authAcctMaxMs: envInt('RATE_LIMIT_AUTH_ACCT_MAX_MS', 15 * 60_000, 1_000),
  authAcctFreeAttempts: envInt('RATE_LIMIT_AUTH_ACCT_FREE_ATTEMPTS', 5, 1),
  authAcctFactor: envInt('RATE_LIMIT_AUTH_ACCT_FACTOR', 2, 2),
  authAcctResetMs: envInt('RATE_LIMIT_AUTH_ACCT_RESET_MS', 30 * 60_000, 1_000),
};

interface FixedWindowEntry {
  count: number;
  resetAt: number;
}

interface BackoffEntry {
  failures: number;
  nextAllowedAt: number;
  lastFailureAt: number;
}

const ipWindows = new Map<string, FixedWindowEntry>();
const accountBackoffs = new Map<string, BackoffEntry>();

// Periodic cleanup so maps cannot grow unbounded
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of ipWindows) {
    if (entry.resetAt <= now) ipWindows.delete(key);
  }
  for (const [key, entry] of accountBackoffs) {
    if (now - entry.lastFailureAt > rateLimitConfig.authAcctResetMs) {
      accountBackoffs.delete(key);
    }
  }
}, 5 * 60_000).unref();

export function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function createWindowRateLimiter(options: {
  name: string;
  windowMs: number;
  max: number;
  keyFn?: (req: Request) => string;
  message?: string;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const subject = options.keyFn ? options.keyFn(req) : getClientIp(req);
    const key = `${options.name}:${subject}`;

    let entry = ipWindows.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + options.windowMs };
      ipWindows.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, options.max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(options.max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error:
          options.message ||
          'Too many requests. Please wait a moment and try again.',
      });
      return;
    }

    next();
  };
}

export const publicRateLimiter = createWindowRateLimiter({
  name: 'public',
  windowMs: rateLimitConfig.publicWindowMs,
  max: rateLimitConfig.publicMax,
});

export const authedRateLimiter = createWindowRateLimiter({
  name: 'authed',
  windowMs: rateLimitConfig.authedWindowMs,
  max: rateLimitConfig.authedMax,
  keyFn: (req) => {
    const user = (req as { user?: { id?: string } }).user;
    return user?.id ? `user:${user.id}` : `ip:${getClientIp(req)}`;
  },
});

export const authIpRateLimiter = createWindowRateLimiter({
  name: 'auth-ip',
  windowMs: rateLimitConfig.authIpWindowMs,
  max: rateLimitConfig.authIpMax,
  message: 'Too many authentication attempts from this network. Please try again later.',
});

export function checkAccountBackoff(accountKey: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const normalized = accountKey.trim().toLowerCase();
  if (!normalized) return { allowed: true, retryAfterSec: 0 };

  const entry = accountBackoffs.get(normalized);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  const now = Date.now();
  if (now - entry.lastFailureAt > rateLimitConfig.authAcctResetMs) {
    accountBackoffs.delete(normalized);
    return { allowed: true, retryAfterSec: 0 };
  }

  if (now < entry.nextAllowedAt) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.nextAllowedAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordAccountFailure(accountKey: string): void {
  const normalized = accountKey.trim().toLowerCase();
  if (!normalized) return;

  const now = Date.now();
  const prev = accountBackoffs.get(normalized);
  const expired =
    !prev || now - prev.lastFailureAt > rateLimitConfig.authAcctResetMs;
  const failures = expired ? 1 : prev.failures + 1;

  let nextAllowedAt = now;
  if (failures > rateLimitConfig.authAcctFreeAttempts) {
    const exponent = failures - rateLimitConfig.authAcctFreeAttempts - 1;
    const delayMs = Math.min(
      rateLimitConfig.authAcctMaxMs,
      rateLimitConfig.authAcctBaseMs *
        Math.pow(rateLimitConfig.authAcctFactor, exponent)
    );
    nextAllowedAt = now + delayMs;
  }

  accountBackoffs.set(normalized, {
    failures,
    nextAllowedAt,
    lastFailureAt: now,
  });
}

export function clearAccountBackoff(accountKey: string): void {
  const normalized = accountKey.trim().toLowerCase();
  if (!normalized) return;
  accountBackoffs.delete(normalized);
}
