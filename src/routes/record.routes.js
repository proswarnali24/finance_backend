const express = require('express');
const recordController = require('../controllers/record.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createRecordSchema,
  recordIdSchema,
  updateRecordSchema,
  recordQuerySchema,
} = require('../validations/record.validation');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(authorize(ROLES.ADMIN), validate(createRecordSchema), recordController.createRecord)
  .get(authorize(ROLES.ADMIN, ROLES.ANALYST), validate(recordQuerySchema), recordController.listRecords);

router
  .route('/:recordId')
  .get(authorize(ROLES.ADMIN, ROLES.ANALYST), validate(recordIdSchema), recordController.getRecord)
  .patch(authorize(ROLES.ADMIN), validate(updateRecordSchema), recordController.updateRecord)
  .delete(authorize(ROLES.ADMIN), validate(recordIdSchema), recordController.deleteRecord);

module.exports = router;
