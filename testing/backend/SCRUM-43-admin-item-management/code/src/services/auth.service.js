// Register and login logic: database queries, password hashing, tokens.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { getBlock } = require('./admin.service');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Never send password_hash back to the frontend.
function publicUser(row) {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    student_id: row.student_id,
    phone: row.phone,
    role: row.role,
  };
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function register({ fullName, email, password, phone }) {
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    throw httpError(409, 'An account with this email already exists');
  }

  // Student emails are "<9-digit number>@ostimteknik.edu.tr".
  const localPart = email.split('@')[0];
  const studentId = /^\d{9}$/.test(localPart) ? localPart : null;

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, student_id, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, studentId, phone, passwordHash]
    );
    const user = { id: result.insertId, full_name: fullName, email, student_id: studentId, phone, role: 'student' };
    return { user, token: createToken(user) };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw httpError(409, 'An account with this email already exists');
    }
    throw err;
  }
}

async function login({ email, password }) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const row = rows[0];
  const passwordOk = row ? await bcrypt.compare(password, row.password_hash) : false;

  // Same message for "no such email" and "wrong password".
  if (!passwordOk) throw httpError(401, 'Invalid email or password');

  // Blocked users cannot log in.
  if (await getBlock(row.id)) throw httpError(403, 'Your account has been blocked');
  const user = publicUser(row);
  return { user, token: createToken(user) };
}

async function getUserById(id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
  if (rows.length === 0) throw httpError(404, 'User not found');
  return publicUser(rows[0]);
}

module.exports = { register, login, getUserById };