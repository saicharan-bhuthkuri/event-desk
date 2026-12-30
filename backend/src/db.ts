import 'dotenv/config';
import { createClient, type Client } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  throw new Error('Missing required environment variable: TURSO_DATABASE_URL');
}

export const db: Client = createClient({
  url,
  authToken,
});

export async function initializeDatabase(): Promise<void> {
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'participant' CHECK(role IN ('participant', 'admin', 'developer')),
        is_protected INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      `CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('Upcoming', 'Ongoing', 'Past')),
        event_date TEXT NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('On-Site', 'Online', 'Hybrid')),
        location TEXT NOT NULL,
        fee TEXT NOT NULL DEFAULT 'Free',
        summary TEXT NOT NULL,
        details_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS registrations (
        id TEXT PRIMARY KEY,
        event_slug TEXT NOT NULL,
        user_id TEXT,
        full_name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        mobile_number TEXT NOT NULL DEFAULT '',
        gender TEXT NOT NULL DEFAULT '',
        date_of_birth TEXT NOT NULL DEFAULT '',
        qualification TEXT NOT NULL DEFAULT '',
        institution TEXT NOT NULL DEFAULT '',
        department TEXT NOT NULL DEFAULT '',
        designation TEXT NOT NULL DEFAULT '',
        experience TEXT NOT NULL DEFAULT '',
        whatsapp_confirmed INTEGER NOT NULL DEFAULT 0,
        declaration_confirmed INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'Confirmed',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS circulars (
        id TEXT PRIMARY KEY,
        ref_no TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        published_date TEXT NOT NULL,
        summary TEXT NOT NULL,
        body_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TABLE IF NOT EXISTS credentials (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL CHECK(kind IN ('Certificate', 'Offer Letter')),
        holder_name TEXT NOT NULL,
        email TEXT NOT NULL,
        program TEXT NOT NULL,
        role_or_award TEXT NOT NULL,
        issued_date TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Valid' CHECK(status IN ('Valid', 'Revoked')),
        issuer TEXT NOT NULL DEFAULT 'Event Desk Operations Team',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )`,
      `CREATE TRIGGER IF NOT EXISTS prevent_delete_protected_developer
       BEFORE DELETE ON users
       WHEN OLD.role = 'developer' OR OLD.is_protected = 1
       BEGIN
         SELECT RAISE(ABORT, 'Protected Developer account cannot be deleted');
       END`,
      `CREATE TRIGGER IF NOT EXISTS prevent_demote_protected_developer
       BEFORE UPDATE OF role, is_protected ON users
       WHEN (OLD.role = 'developer' OR OLD.is_protected = 1)
        AND (NEW.role != 'developer' OR NEW.is_protected != 1)
       BEGIN
         SELECT RAISE(ABORT, 'Protected Developer role cannot be removed or downgraded');
       END`,
    ],
    'write'
  );

  // Safe migrations for existing Turso databases created before detailed registration fields
  const extraCols = [
    `full_name TEXT NOT NULL DEFAULT ''`,
    `email TEXT NOT NULL DEFAULT ''`,
    `mobile_number TEXT NOT NULL DEFAULT ''`,
    `gender TEXT NOT NULL DEFAULT ''`,
    `date_of_birth TEXT NOT NULL DEFAULT ''`,
    `qualification TEXT NOT NULL DEFAULT ''`,
    `institution TEXT NOT NULL DEFAULT ''`,
    `department TEXT NOT NULL DEFAULT ''`,
    `designation TEXT NOT NULL DEFAULT ''`,
    `experience TEXT NOT NULL DEFAULT ''`,
    `whatsapp_confirmed INTEGER NOT NULL DEFAULT 0`,
    `declaration_confirmed INTEGER NOT NULL DEFAULT 0`,
  ];

  for (const colDef of extraCols) {
    try {
      await db.execute(`ALTER TABLE registrations ADD COLUMN ${colDef}`);
    } catch {
      // Column already exists
    }
  }

  // Migrate legacy registrations table where user_id was NOT NULL / FK-constrained
  const regInfo = await db.execute(`PRAGMA table_info(registrations)`);
  const userIdCol = regInfo.rows.find((r) => String(r.name) === 'user_id');
  if (userIdCol && Number(userIdCol.notnull) === 1) {
    await db.batch(
      [
        `CREATE TABLE registrations_new (
          id TEXT PRIMARY KEY,
          event_slug TEXT NOT NULL,
          user_id TEXT,
          full_name TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          mobile_number TEXT NOT NULL DEFAULT '',
          gender TEXT NOT NULL DEFAULT '',
          date_of_birth TEXT NOT NULL DEFAULT '',
          qualification TEXT NOT NULL DEFAULT '',
          institution TEXT NOT NULL DEFAULT '',
          department TEXT NOT NULL DEFAULT '',
          designation TEXT NOT NULL DEFAULT '',
          experience TEXT NOT NULL DEFAULT '',
          whatsapp_confirmed INTEGER NOT NULL DEFAULT 0,
          declaration_confirmed INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'Confirmed',
          created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )`,
        `INSERT INTO registrations_new (
          id, event_slug, user_id, full_name, email, mobile_number,
          gender, date_of_birth, qualification, institution, department,
          designation, experience, whatsapp_confirmed, declaration_confirmed,
          status, created_at
        ) SELECT
          id, event_slug, user_id, full_name, email, mobile_number,
          gender, date_of_birth, qualification, institution, department,
          designation, experience, whatsapp_confirmed, declaration_confirmed,
          status, created_at
        FROM registrations`,
        `DROP TABLE registrations`,
        `ALTER TABLE registrations_new RENAME TO registrations`,
      ],
      'write'
    );
  }
}
