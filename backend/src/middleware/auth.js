const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { User, Doctor, Patient } = require('../models');
const ApiError = require('../utils/ApiError');

// 401 when there is no valid token
async function authenticate(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await User.findByPk(payload.id, { include: [Doctor, Patient] });
  if (!user || !user.isActive) throw new ApiError(401, 'Account is not active');

  req.user = user;
  next();
}

// 403 when the role is not allowed
const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, 'You do not have permission to do this');
  next();
};

module.exports = { authenticate, allow };
