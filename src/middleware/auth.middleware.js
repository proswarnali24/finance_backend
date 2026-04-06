const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { USER_STATUSES } = require('../utils/constants');

const protect = catchAsync(async (req, _res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  const token = authHeader.split(' ')[1];
  const payload = jwt.verify(token, env.jwtSecret);

  const user = await User.findById(payload.sub);

  if (!user) {
    return next(new AppError('The user for this token no longer exists.', 401));
  }

  if (user.status !== USER_STATUSES.ACTIVE) {
    return next(new AppError('This user account is inactive.', 403));
  }

  req.user = user;
  return next();
});

const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }

  return next();
};

module.exports = {
  protect,
  authorize,
};
