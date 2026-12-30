import crypto from 'node:crypto';
import { db, initializeDatabase } from './db.js';
import { hashPassword } from './auth.js';

/**
 * Initializes the Turso schema and seeds/locks ONLY the protected Developer account
 * from environment variables. No sample data or credentials are hardcoded.
 */
async function seedDeveloperAccount(): Promise<void> {
  const email = process.env.DEVELOPER_EMAIL?.trim().toLowerCase();
  const password = process.env.DEVELOPER_PASSWORD;
  const fullName = process.env.DEVELOPER_NAME?.trim() || 'Platform Developer';

  if (!email || !password) {
    console.log(
      '[seed] Skipping Developer account creation: set DEVELOPER_EMAIL and DEVELOPER_PASSWORD in backend/.env to seed it.'
    );
    return;
  }

  if (password.length < 8) {
    throw new Error('DEVELOPER_PASSWORD must be at least 8 characters long.');
  }

  const existing = await db.execute({
    sql: `SELECT id, role, is_protected FROM users WHERE email = ?`,
    args: [email],
  });

  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    await db.execute({
      sql: `UPDATE users
            SET role = 'developer', is_protected = 1, updated_at = datetime('now')
            WHERE id = ?`,
      args: [String(row.id)],
    });
    console.log('[seed] Protected Developer account verified and locked.');
    return;
  }

  await db.execute({
    sql: `INSERT INTO users (id, full_name, email, password_hash, role, is_protected)
          VALUES (?, ?, ?, ?, 'developer', 1)`,
    args: [crypto.randomUUID(), fullName, email, hashPassword(password)],
  });

  console.log('[seed] Protected Developer account created successfully.');
}

async function main(): Promise<void> {
  await initializeDatabase();
  await seedDeveloperAccount();
  console.log('[seed] Done.');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  });
