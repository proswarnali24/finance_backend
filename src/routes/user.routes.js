const express = require('express');
const userController = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createUserSchema,
  userIdSchema,
  updateUserSchema,
} = require('../validations/user.validation');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN));

router.post('/', validate(createUserSchema), userController.createUser);
router.get('/', userController.listUsers);
router.get('/:userId', validate(userIdSchema), userController.getUser);
router.patch('/:userId', validate(updateUserSchema), userController.updateUser);

module.exports = router;
