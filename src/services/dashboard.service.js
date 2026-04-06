const FinancialRecord = require('../models/FinancialRecord');
const { RECORD_TYPES } = require('../utils/constants');

const buildDateFilter = (query = {}) => {
  const date = {};

  if (query.dateFrom) {
    date.$gte = new Date(query.dateFrom);
  }

  if (query.dateTo) {
    date.$lte = new Date(query.dateTo);
  }

  return Object.keys(date).length ? { date } : {};
};

const getDashboardSummary = async (query = {}) => {
  const baseFilter = buildDateFilter(query);

  const [totals, categoryTotals, recentActivity, trends] = await Promise.all([
    FinancialRecord.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]),
    FinancialRecord.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: {
            category: '$category',
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id.category',
          type: '$_id.type',
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),
    FinancialRecord.find(baseFilter)
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .populate('createdBy', 'name email role'),
    FinancialRecord.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          label: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          type: '$_id.type',
          total: 1,
        },
      },
      { $sort: { label: 1 } },
    ]),
  ]);

  const income = totals.find((item) => item._id === RECORD_TYPES.INCOME)?.total || 0;
  const expenses = totals.find((item) => item._id === RECORD_TYPES.EXPENSE)?.total || 0;

  return {
    totals: {
      income,
      expenses,
      netBalance: income - expenses,
    },
    categoryTotals,
    recentActivity,
    monthlyTrends: trends,
  };
};

module.exports = {
  getDashboardSummary,
};
