const z = require('zod');
const { ROLES, USER_STATUSES } = require('../utils/constants');
const { mongoId } = require('./common.validation');

const userIdSchema = z.object({
  params: z.object({
    userId: mongoId,
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

const updateUserSchema = z.object({
  params: z.object({
    userId: mongoId,
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      email: z.string().trim().email().optional(),
      password: z.string().min(8).max(128).optional(),
      role: z.enum([ROLES.ADMIN, ROLES.ANALYST, ROLES.VIEWER]).optional(),
      status: z.enum([USER_STATUSES.ACTIVE, USER_STATUSES.INACTIVE]).optional(),
    })
    .refine((value) => Object.keys(value).length > 0, {
      message: 'At least one field is required for update.',
    }),
  query: z.object({}).optional(),
});

const createUserSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(8).max(128),
    role: z.enum([ROLES.ADMIN, ROLES.ANALYST, ROLES.VIEWER]),
    status: z.enum([USER_STATUSES.ACTIVE, USER_STATUSES.INACTIVE]).optional(),
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

module.exports = {
  createUserSchema,
  userIdSchema,
  updateUserSchema,
};
