const AppError = require('../utils/appError');

const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));

    return next(new AppError(`Validation failed: ${issues.map((issue) => issue.message).join(', ')}`, 400));
  }

  req.validated = result.data;
  return next();
};

module.exports = validate;
