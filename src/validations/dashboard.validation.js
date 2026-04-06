const z = require('zod');
const { optionalDateString } = require('./common.validation');

const dashboardQuerySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    dateFrom: optionalDateString,
    dateTo: optionalDateString,
  }),
});

module.exports = {
  dashboardQuerySchema,
};
