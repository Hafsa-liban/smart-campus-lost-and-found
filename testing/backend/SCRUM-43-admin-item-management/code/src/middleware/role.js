// Allows a route only for certain roles, e.g. requireRole('staff', 'admin').
// Always use it AFTER requireAuth, which sets req.user from the login token.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to do this' });
    }
    next();
  };
}

module.exports = { requireRole };