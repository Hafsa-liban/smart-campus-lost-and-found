// Checks register and login input before it reaches the database.
const { validateUniversityEmail } = require('../utils/emailDomain');

function validateRegister(body) {
  const errors = [];
  const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const phone = typeof body.phone === 'string' && body.phone.trim() ? body.phone.trim() : null;

  if (fullName.length < 2 || fullName.length > 100) {
    errors.push('Full name must be between 2 and 100 characters');
  }

  const emailCheck = validateUniversityEmail(typeof body.email === 'string' ? body.email : '');
  if (!emailCheck.valid) errors.push(emailCheck.message);

  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (password.length > 72) errors.push('Password must be at most 72 characters');
  if (phone && phone.length > 30) errors.push('Phone must be at most 30 characters');

  return { errors, data: { fullName, email: emailCheck.email, password, phone } };
}

function validateLogin(body) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const errors = [];
  if (!email || !password) errors.push('Email and password are required');
  return { errors, data: { email, password } };
}

module.exports = { validateRegister, validateLogin };