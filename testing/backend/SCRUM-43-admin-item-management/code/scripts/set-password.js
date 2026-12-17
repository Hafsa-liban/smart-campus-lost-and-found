// Sets a real password for an existing user (e.g. the sample staff account).
// Usage, from the backend folder:
//   node scripts/set-password.js <email> <new password>
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.log('Usage: node scripts/set-password.js <email> <new password>');
    process.exitCode = 1;
    return;
  }
  if (password.length < 8) {
    console.log('Password must be at least 8 characters');
    process.exitCode = 1;
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'UPDATE users SET password_hash = ? WHERE email = ?',
    [hash, email.trim().toLowerCase()]
  );

  if (result.affectedRows === 0) {
    console.log(`No user found with email ${email}`);
    process.exitCode = 1;
  } else {
    console.log(`Password updated for ${email}`);
  }
}

main()
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());