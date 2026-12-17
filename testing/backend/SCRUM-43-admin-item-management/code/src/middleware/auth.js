// Protects routes: only requests with a valid login token get through.
// Blocked users are refused, even if their token is still valid.
const jwt = require('jsonwebtoken');
const { getBlock } = require('../services/admin.service');

async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Please log in first' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Your session has expired, please log in again' });
  }

  try {
    const block = await getBlock(payload.id);
    if (block) {
      return res.status(403).json({ success: false, message: 'Your account has been blocked' });
    }
  } catch (err) {
    return next(err);
  }

  req.user = { id: payload.id, role: payload.role };
  next();
}

module.exports = { requireAuth };