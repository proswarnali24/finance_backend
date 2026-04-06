const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { dashboardQuerySchema } = require('../validations/dashboard.validation');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.get(
  '/summary',
  protect,
  authorize(ROLES.ADMIN, ROLES.ANALYST, ROLES.VIEWER),
  validate(dashboardQuerySchema),
  dashboardController.dashboardSummary
);

module.exports = router;
