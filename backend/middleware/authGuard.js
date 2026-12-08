const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const value = req.get('Authorization') || '';
  const [scheme, token] = value.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (_) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
