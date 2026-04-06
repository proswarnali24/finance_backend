const z = require('zod');
const { RECORD_TYPES } = require('../utils/constants');
const { mongoId, optionalDateString } = require('./common.validation');

const recordBody = {
  amount: z.coerce.number().positive(),
  type: z.enum([RECORD_TYPES.INCOME, RECORD_TYPES.EXPENSE]),
  category: z.string().trim().min(2).max(50),
  date: z.coerce.date(),
  notes: z.string().trim().max(500).optional(),
};

const createRecordSchema = z.object({
  body: z.object(recordBody),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const recordIdSchema = z.object({
  params: z.object({
    recordId: mongoId,
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateRecordSchema = z.object({
  params: z.object({
    recordId: mongoId,
  }),
  body: z
    .object({
      amount: z.coerce.number().positive().optional(),
      type: z.enum([RECORD_TYPES.INCOME, RECORD_TYPES.EXPENSE]).optional(),
      category: z.string().trim().min(2).max(50).optional(),
      date: z.coerce.date().optional(),
      notes: z.string().trim().max(500).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: 'At least one field is required for update.',
    }),
  query: z.object({}).optional(),
});

const recordQuerySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    page: z.coerce.number().int().positive().default(1).optional(),
    limit: z.coerce.number().int().positive().max(100).default(10).optional(),
    type: z.enum([RECORD_TYPES.INCOME, RECORD_TYPES.EXPENSE]).optional(),
    category: z.string().trim().min(2).max(50).optional(),
    dateFrom: optionalDateString,
    dateTo: optionalDateString,
    search: z.string().trim().max(100).optional(),
  }),
});

module.exports = {
  createRecordSchema,
  recordIdSchema,
  updateRecordSchema,
  recordQuerySchema,
};
