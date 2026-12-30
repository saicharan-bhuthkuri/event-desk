import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Response } from 'express';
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

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));
app.use('/api/uploads', express.static(UPLOADS_DIR));

const ALLOWED_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

// Upload event banner image or PDF document (Admin & Developer only)
app.post(
  '/api/upload',
  requireAuth,
  requireRoles('admin', 'developer'),
  (req, res: Response) => {
    const dataUrl = String(req.body?.dataUrl ?? '');
    const originalName = String(req.body?.fileName ?? 'file').trim();
    const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrl);

    if (!match) {
      res.status(400).json({ error: 'Invalid file payload.' });
      return;
    }

    const mime = match[1].toLowerCase();
    const ext = ALLOWED_MIME[mime];
    if (!ext) {
      res.status(400).json({
        error: 'Only PNG, JPG, WEBP, GIF images and PDF files are allowed.',
      });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 8 * 1024 * 1024) {
      res.status(413).json({ error: 'File must be 8 MB or smaller.' });
      return;
    }

    const storedName = `${crypto.randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, storedName), buffer);

    res.status(201).json({
      url: `/api/uploads/${storedName}`,
      fileName: originalName,
      mime,
      size: buffer.length,
    });
  }
);

// Health check
app.get('/api/health', async (_req, res: Response) => {
  try {
    await db.execute('SELECT 1');
    res.json({ status: 'ok', database: 'turso', timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(503).json({ status: 'error', database: 'unreachable' });
  }
});

// Public Registration (always creates 'participant' — never 'admin' or 'developer')
app.post('/api/auth/register', async (req, res: Response) => {
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!fullName || !email || password.length < 8) {
    res.status(400).json({
      error: 'Full name, valid email, and password (min 8 characters) are required.',
    });
    return;
  }

  try {
    const existing = await db.execute({
      sql: `SELECT id FROM users WHERE email = ?`,
      args: [email],
    });
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const id = crypto.randomUUID();
    await db.execute({
      sql: `INSERT INTO users (id, full_name, email, password_hash, role, is_protected)
            VALUES (?, ?, ?, ?, 'participant', 0)`,
      args: [id, fullName, email, hashPassword(password)],
    });

    const token = await createSession(id);
    res.status(201).json({
      token,
      user: { id, fullName, email, role: 'participant', isProtected: false },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  try {
    const result = await db.execute({
      sql: `SELECT id, full_name, email, password_hash, role, is_protected
            FROM users WHERE email = ?`,
      args: [email],
    });

    const row = result.rows[0];
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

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
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Current authenticated user
app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json({ user: req.user });
});

// Logout
app.post('/api/auth/logout', requireAuth, async (req: AuthedRequest, res: Response) => {
  if (req.sessionTokenHash) {
    await deleteSession(req.sessionTokenHash);
  }
  res.json({ ok: true });
});

// --- User Management (Admin & Developer only, strict Developer protection) ---
app.get(
  '/api/users',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (_req, res: Response) => {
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
  }
);

app.patch(
  '/api/users/:id',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id);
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

    // Protected Developer accounts can NEVER be modified by another user
    if (isProtected && req.user?.id !== targetId) {
      res.status(403).json({
        error: 'Protected Developer account cannot be modified by other users.',
      });
      return;
    }

    const nextRole = req.body?.role ? String(req.body.role) : undefined;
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
      if (!['participant', 'admin', 'developer'].includes(nextRole)) {
        res.status(400).json({ error: 'Invalid role.' });
        return;
      }
    }

    const fullName = req.body?.fullName ? String(req.body.fullName).trim() : null;
    await db.execute({
      sql: `UPDATE users
            SET full_name = COALESCE(?, full_name),
                role = COALESCE(?, role),
                updated_at = datetime('now')
            WHERE id = ?`,
      args: [fullName, nextRole ?? null, targetId],
    });

    res.json({ ok: true });
  }
);

app.delete(
  '/api/users/:id',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req: AuthedRequest, res: Response) => {
    const targetId = String(req.params.id);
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
  }
);

// --- Events ---
app.get('/api/events', async (_req, res: Response) => {
  const result = await db.execute(
    `SELECT * FROM events ORDER BY created_at DESC`
  );
  res.json({ events: result.rows });
});

app.post(
  '/api/events',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const title = String(req.body?.title ?? '').trim();
    const type = String(req.body?.type ?? 'Hackathon');
    const status = String(req.body?.status ?? 'Upcoming');
    const eventDate = String(req.body?.date ?? '').trim();
    const mode = String(req.body?.mode ?? 'Hybrid');
    const location = String(req.body?.location ?? '').trim();
    const fee = String(req.body?.fee ?? 'Free');
    const summary = String(req.body?.summary ?? '').trim();

    if (!title || !eventDate || !location) {
      res.status(400).json({ error: 'Title, date, and location are required.' });
      return;
    }

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Date.now().toString().slice(-4);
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
        eventDate,
        mode,
        location,
        fee,
        summary,
        JSON.stringify(req.body?.details ?? {}),
      ],
    });

    res.status(201).json({ id, slug });
  }
);

// Update an existing event (Admin & Developer only)
app.put(
  '/api/events/:slug',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const slug = String(req.params.slug);
    const existing = await db.execute({
      sql: `SELECT id, details_json FROM events WHERE slug = ?`,
      args: [slug],
    });
    const row = existing.rows[0];
    if (!row) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const title = String(req.body?.title ?? '').trim();
    const type = String(req.body?.type ?? 'Hackathon');
    const status = String(req.body?.status ?? 'Upcoming');
    const eventDate = String(req.body?.date ?? '').trim();
    const mode = String(req.body?.mode ?? 'Hybrid');
    const location = String(req.body?.location ?? '').trim();
    const fee = String(req.body?.fee ?? 'Free');
    const summary = String(req.body?.summary ?? '').trim();

    if (!title || !eventDate || !location) {
      res.status(400).json({ error: 'Title, date, and location are required.' });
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

    const mergedDetails = {
      ...prevDetails,
      ...(typeof req.body?.details === 'object' && req.body.details
        ? req.body.details
        : {}),
    };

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
        eventDate,
        mode,
        location,
        fee,
        summary,
        JSON.stringify(mergedDetails),
        slug,
      ],
    });

    res.json({ ok: true, slug });
  }
);

// Delete an event (Admin & Developer only)
app.delete(
  '/api/events/:slug',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const slug = String(req.params.slug);
    await db.execute({ sql: `DELETE FROM events WHERE slug = ?`, args: [slug] });
    res.json({ ok: true });
  }
);

// --- Event Registration (Full Dynamic Form — Public or Authenticated) ---
app.post('/api/events/:slug/register-form', async (req, res: Response) => {
  const eventSlug = String(req.params.slug).trim();
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const mobileNumber = String(req.body?.mobileNumber ?? '').trim();
  const gender = String(req.body?.gender ?? '').trim();
  const dateOfBirth = String(req.body?.dateOfBirth ?? '').trim();
  const qualification = String(req.body?.qualification ?? '').trim();
  const institution = String(req.body?.institution ?? '').trim();
  const department = String(req.body?.department ?? '').trim();
  const designation = String(req.body?.designation ?? '').trim();
  const experience = String(req.body?.experience ?? '').trim();
  const whatsappConfirmed = Boolean(req.body?.whatsappConfirmed);
  const declarationConfirmed = Boolean(req.body?.declarationConfirmed);

  if (
    !fullName ||
    !email ||
    !mobileNumber ||
    !gender ||
    !dateOfBirth ||
    !qualification ||
    !institution ||
    !department ||
    !designation ||
    !experience
  ) {
    res.status(400).json({ error: 'All registration fields are required.' });
    return;
  }

  if (!whatsappConfirmed || !declarationConfirmed) {
    res.status(400).json({
      error: 'Both confirmation checkboxes are required to submit registration.',
    });
    return;
  }

  try {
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
        fullName,
        email,
        mobileNumber,
        gender,
        dateOfBirth,
        qualification,
        institution,
        department,
        designation,
        experience,
      ],
    });
    res.status(201).json({ ok: true, id, eventSlug, status: 'Confirmed' });
  } catch (err) {
    console.error('Event registration error:', err);
    res.status(500).json({ error: 'Failed to submit registration.' });
  }
});

// List ALL registrations across events (Admin & Developer only)
app.get(
  '/api/registrations',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const eventSlug = String(req.query?.eventSlug ?? '').trim();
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
  }
);

// List registrations for an event (Admin & Developer only)
app.get(
  '/api/events/:slug/registrations',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const eventSlug = String(req.params.slug).trim();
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
  }
);

// --- Event Registration (Legacy Quick Authenticated) ---
app.post(
  '/api/events/:slug/register',
  requireAuth,
  async (req: AuthedRequest, res: Response) => {
    const eventSlug = String(req.params.slug);
    await db.execute({
      sql: `INSERT OR IGNORE INTO registrations (id, event_slug, user_id, status)
            VALUES (?, ?, ?, 'Confirmed')`,
      args: [crypto.randomUUID(), eventSlug, req.user!.id],
    });
    res.status(201).json({ ok: true, eventSlug });
  }
);

// --- Circulars ---
app.get('/api/circulars', async (_req, res: Response) => {
  const result = await db.execute(
    `SELECT * FROM circulars ORDER BY created_at DESC`
  );
  res.json({ circulars: result.rows });
});

app.post(
  '/api/circulars',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const title = String(req.body?.title ?? '').trim();
    const category = String(req.body?.category ?? 'Announcement');
    const summary = String(req.body?.summary ?? '').trim();
    if (!title || !summary) {
      res.status(400).json({ error: 'Title and summary are required.' });
      return;
    }

    const id = crypto.randomUUID();
    const refNo = `ED/CIR/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 899)}`;
    const publishedDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    await db.execute({
      sql: `INSERT INTO circulars (id, ref_no, title, category, published_date, summary, body_json)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        refNo,
        title,
        category,
        publishedDate,
        summary,
        JSON.stringify(Array.isArray(req.body?.body) ? req.body.body : [summary]),
      ],
    });

    res.status(201).json({ id, refNo, publishedDate });
  }
);

// --- Public Credential Verification (Certificates & Offer Letters) ---
app.get('/api/verify/:id', async (req, res: Response) => {
  const id = String(req.params.id).trim();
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
});

// List all issued credentials (Admin & Developer only)
app.get(
  '/api/credentials',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (_req, res: Response) => {
    const result = await db.execute(
      `SELECT id, kind, holder_name, email, program, role_or_award, issued_date, status, issuer
       FROM credentials ORDER BY created_at DESC`
    );
    res.json({ credentials: result.rows });
  }
);

// Issue new Certificate or Offer Letter (Admin & Developer only)
app.post(
  '/api/credentials',
  requireAuth,
  requireRoles('admin', 'developer'),
  async (req, res: Response) => {
    const kind =
      req.body?.kind === 'Offer Letter' ? 'Offer Letter' : 'Certificate';
    const holderName = String(req.body?.holderName ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const program = String(req.body?.program ?? '').trim();
    const roleOrAward = String(req.body?.roleOrAward ?? 'Verified Completion').trim();

    if (!holderName || !program) {
      res.status(400).json({ error: 'Holder name and program are required.' });
      return;
    }

    const prefix = kind === 'Offer Letter' ? 'ED-OFFER' : 'ED-CERT';
    const id = `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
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

    res.status(201).json({ id, kind, holderName, program, roleOrAward, issuedDate, status: 'Valid' });
  }
);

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
