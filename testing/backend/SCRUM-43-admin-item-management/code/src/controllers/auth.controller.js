// Handles HTTP requests for /api/auth.
const authService = require('../services/auth.service');
const { validateRegister, validateLogin } = require('../validators/auth.validator');

async function register(req, res) {
  const { errors, data } = validateRegister(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors[0], errors });
  }
  const result = await authService.register(data);
  res.status(201).json({ success: true, message: 'Account created', ...result });
}

async function login(req, res) {
  const { errors, data } = validateLogin(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors[0], errors });
  }
  const result = await authService.login(data);
  res.status(200).json({ success: true, message: 'Logged in', ...result });
}

async function me(req, res) {
  const user = await authService.getUserById(req.user.id);
  res.status(200).json({ success: true, user });
}

module.exports = { register, login, me };