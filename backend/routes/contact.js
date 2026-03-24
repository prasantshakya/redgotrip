const express = require('express');
const { body } = require('express-validator');
const ContactController = require('../controllers/contactController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const contactValidation = [
    body('name').notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('message').notEmpty().withMessage('Message required')
];

const newsletterValidation = [
    body('email').isEmail().withMessage('Valid email required')
];

// Public routes
router.post('/contact', contactValidation, validate, ContactController.submitContact);
router.post('/newsletter/subscribe', newsletterValidation, validate, ContactController.subscribeNewsletter);
router.post('/newsletter/unsubscribe', newsletterValidation, validate, ContactController.unsubscribeNewsletter);

// Admin routes
router.get('/messages', auth, adminOnly, ContactController.getAllMessages);
router.get('/messages/:id', auth, adminOnly, ContactController.getMessageById);
router.patch('/messages/:id/status', auth, adminOnly, ContactController.updateMessageStatus);
router.delete('/messages/:id', auth, adminOnly, ContactController.deleteMessage);
router.get('/newsletter/stats', auth, adminOnly, ContactController.getNewsletterStats);
// Get unread count (admin only)
router.get('/messages/unread/count', auth, adminOnly, ContactController.getUnreadCount);
router.post('/messages/:id/reply', auth, adminOnly, ContactController.sendReply);


module.exports = router;