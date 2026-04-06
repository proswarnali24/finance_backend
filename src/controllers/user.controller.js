const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const listUsers = catchAsync(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: {
      users: users.map((user) => user.toSafeObject()),
    },
  });
});

const createUser = catchAsync(async (req, res, next) => {
  const payload = req.validated.body;
  const existingUser = await User.findOne({ email: payload.email });

  if (existingUser) {
    return next(new AppError('A user with this email already exists.', 409));
  }

  const user = await User.create(payload);

  res.status(201).json({
    status: 'success',
    data: {
      user: user.toSafeObject(),
    },
  });
});

const getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.validated.params.userId);

  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user: user.toSafeObject(),
    },
  });
});

const updateUser = catchAsync(async (req, res, next) => {
  const { userId } = req.validated.params;
  const payload = req.validated.body;

  const user = await User.findById(userId).select('+password');

  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (payload.email && payload.email !== user.email) {
    const existingUser = await User.findOne({ email: payload.email });

    if (existingUser) {
      return next(new AppError('A user with this email already exists.', 409));
    }
  }

  Object.assign(user, payload);
  await user.save();

  res.status(200).json({
    status: 'success',
    data: {
      user: user.toSafeObject(),
    },
  });
});

module.exports = {
  listUsers,
  createUser,
  getUser,
  updateUser,
};
