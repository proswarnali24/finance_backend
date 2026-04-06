const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const { ROLES, USER_STATUSES } = require('../utils/constants');

const signToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const register = catchAsync(async (req, res, next) => {
  const { body } = req.validated;
  const userCount = await User.countDocuments();
  const existingUser = await User.findOne({ email: body.email });

  if (existingUser) {
    return next(new AppError('A user with this email already exists.', 409));
  }

  if (userCount > 0) {
    return next(
      new AppError(
        'Public registration is disabled after bootstrap. Use the admin user-management APIs instead.',
        403
      )
    );
  }

  const user = await User.create({
    ...body,
    role: ROLES.ADMIN,
    status: USER_STATUSES.ACTIVE,
  });

  res.status(201).json({
    status: 'success',
    data: {
      user: user.toSafeObject(),
    },
  });
});

const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }

  if (user.status !== USER_STATUSES.ACTIVE) {
    return next(new AppError('This user account is inactive.', 403));
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const token = signToken(user._id.toString());

  res.status(200).json({
    status: 'success',
    data: {
      token,
      user: user.toSafeObject(),
    },
  });
});

const me = (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user.toSafeObject(),
    },
  });
};

module.exports = {
  register,
  login,
  me,
};
