const jwt = require('jsonwebtoken');

const HttpError = require('../utils/httpError');
const store = require('../data/store');

module.exports = async function requireAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(401, 'Token tidak ditemukan');
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const user = await store.findUserById(payload.id);

    if (!user) {
      throw new HttpError(401, 'User tidak valid');
    }

    req.user = store.sanitizeUser(user);
    next();
  } catch (error) {
    next(error instanceof HttpError ? error : new HttpError(401, 'Token tidak valid'));
  }
};
