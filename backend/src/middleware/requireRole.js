const HttpError = require('../utils/httpError');

module.exports = function requireRole(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return next(new HttpError(401, 'Belum login'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, 'Akses ditolak'));
    }

    return next();
  };
};
