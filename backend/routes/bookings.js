const express = require('express');
const { body } = require('express-validator');
const BookingController = require('../controllers/bookingController');
const { auth, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const bookingValidation = [
    body('package_id').isNumeric().withMessage('Package ID required'),
    body('customer_name').notEmpty().withMessage('Customer name required'),
    body('customer_email').isEmail().withMessage('Valid email required'),
    body('customer_phone').notEmpty().withMessage('Phone number required'),
    body('adults').isNumeric().withMessage('Number of adults required'),
    body('travel_date').isDate().withMessage('Valid travel date required'),
    body('total_amount').isNumeric().withMessage('Total amount required')
];

// Public routes
router.post('/', bookingValidation, validate, BookingController.createBooking);
router.get('/track/:bookingId', BookingController.getBookingByBookingId);
router.get('/customer/:email', BookingController.getBookingsByEmail);
router.post('/:id/cancel', BookingController.cancelBooking);

// Admin routes
router.get('/', auth, adminOnly, BookingController.getAllBookings);
router.get('/stats', auth, adminOnly, BookingController.getBookingStats);
router.get('/:id', auth, adminOnly, BookingController.getBookingById);
router.patch('/:id/status', auth, adminOnly, BookingController.updateBookingStatus);

module.exports = router;