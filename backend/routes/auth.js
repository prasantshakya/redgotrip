const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/authController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const loginValidation = [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
];

const registerValidation = [
    body('username').notEmpty().withMessage('Username required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['admin', 'editor'])
];

const changePasswordValidation = [
    body('currentPassword').notEmpty().withMessage('Current password required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
];

// Routes
router.post('/login', loginValidation, validate, AuthController.login);
router.post('/register', auth, adminOnly, registerValidation, validate, AuthController.register);
router.get('/me', auth, AuthController.getCurrentUser);
router.post('/change-password', auth, changePasswordValidation, validate, AuthController.changePassword);
router.post('/logout', auth, AuthController.logout);

module.exports = router;