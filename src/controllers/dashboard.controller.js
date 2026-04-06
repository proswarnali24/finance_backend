const catchAsync = require('../utils/catchAsync');
const { getDashboardSummary } = require('../services/dashboard.service');

const dashboardSummary = catchAsync(async (req, res) => {
  const summary = await getDashboardSummary(req.validated.query);

  res.status(200).json({
    status: 'success',
    data: summary,
  });
});

module.exports = {
  dashboardSummary,
};
