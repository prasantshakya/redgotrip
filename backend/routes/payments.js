const express = require('express');
const PaymentController = require('../controllers/paymentController');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/create-order', PaymentController.createOrder);
router.post('/verify', PaymentController.verifyPayment);

// Protected routes
router.get('/:paymentId', auth, PaymentController.getPaymentDetails);
router.post('/:paymentId/refund', auth, adminOnly, PaymentController.processRefund);

module.exports = router;