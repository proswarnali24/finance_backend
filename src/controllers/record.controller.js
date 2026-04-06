const FinancialRecord = require('../models/FinancialRecord');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

const buildRecordFilter = (query) => {
  const filter = {};

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.dateFrom || query.dateTo) {
    filter.date = {};

    if (query.dateFrom) {
      filter.date.$gte = new Date(query.dateFrom);
    }

    if (query.dateTo) {
      filter.date.$lte = new Date(query.dateTo);
    }
  }

  if (query.search) {
    filter.notes = {
      $regex: query.search,
      $options: 'i',
    };
  }

  return filter;
};

const createRecord = catchAsync(async (req, res) => {
  const record = await FinancialRecord.create({
    ...req.validated.body,
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  const populated = await record.populate('createdBy updatedBy', 'name email role');

  res.status(201).json({
    status: 'success',
    data: {
      record: populated,
    },
  });
});

const listRecords = catchAsync(async (req, res) => {
  const query = req.validated.query;
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;
  const filter = buildRecordFilter(query);

  const [records, total] = await Promise.all([
    FinancialRecord.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy updatedBy', 'name email role'),
    FinancialRecord.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
    data: {
      records,
    },
  });
});

const getRecord = catchAsync(async (req, res, next) => {
  const record = await FinancialRecord.findById(req.validated.params.recordId).populate(
    'createdBy updatedBy',
    'name email role'
  );

  if (!record) {
    return next(new AppError('Financial record not found.', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      record,
    },
  });
});

const updateRecord = catchAsync(async (req, res, next) => {
  const record = await FinancialRecord.findById(req.validated.params.recordId);

  if (!record) {
    return next(new AppError('Financial record not found.', 404));
  }

  Object.assign(record, req.validated.body, {
    updatedBy: req.user._id,
  });

  await record.save();
  await record.populate('createdBy updatedBy', 'name email role');

  res.status(200).json({
    status: 'success',
    data: {
      record,
    },
  });
});

const deleteRecord = catchAsync(async (req, res, next) => {
  const record = await FinancialRecord.findByIdAndDelete(req.validated.params.recordId);

  if (!record) {
    return next(new AppError('Financial record not found.', 404));
  }

  res.status(204).send();
});

module.exports = {
  createRecord,
  listRecords,
  getRecord,
  updateRecord,
  deleteRecord,
};
