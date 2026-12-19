// Creates (or resets) the staff and admin accounts used by the Playwright tests.
// Usage, from the backend folder:
//   node scripts/create-test-accounts.js
// Default accounts (change with env vars STAFF_EMAIL, ADMIN_EMAIL, TEST_PASSWORD):
//   pw.staff@ostimteknik.edu.tr / Password123  (role staff)
//   pw.admin@ostimteknik.edu.tr / Password123  (role admin)
// Running it again resets the passwords and removes any block on these two accounts.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

const domain = (process.env.ALLOWED_EMAIL_DOMAINS || 'ostimteknik.edu.tr').split(',')[0].trim();
const password = process.env.TEST_PASSWORD || 'Password123';
const accounts = [
  { email: process.env.STAFF_EMAIL || `pw.staff@${domain}`, name: 'Playwright Staff', role: 'staff' },
  { email: process.env.ADMIN_EMAIL || `pw.admin@${domain}`, name: 'Playwright Admin', role: 'admin' },
];

async function main() {
  const hash = await bcrypt.hash(password, 10);
  for (const a of accounts) {
    const email = a.email.trim().toLowerCase();
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)`,
      [a.name, email, hash, a.role]
    );
    await pool.query(
      'DELETE b FROM blocked_users b JOIN users u ON u.id = b.user_id WHERE u.email = ?',
      [email]
    );
    console.log(`${a.role.padEnd(5)} ${email} / ${password}`);
  }
}

main()
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
