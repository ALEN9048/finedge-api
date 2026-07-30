const express = require('express');
const userController = require('../controllers/userController');
const { validateUser } = require('../middleware/validator');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/users', validateUser, userController.register);
router.post('/users/login', userController.login);
router.get('/users/me', requireAuth, userController.getMe);
router.get('/users', userController.listUsers);

module.exports = router;
