const RazorpayService = require('../services/razorpayService');
const { Booking } = require('../models');

class PaymentController {
    // Create Razorpay order
    static async createOrder(req, res) {
        try {
            const { amount, currency = 'INR', receipt } = req.body;

            const order = await RazorpayService.createOrder(amount, currency, receipt);

            res.json({
                success: true,
                orderId: order.id,
                amount: order.amount,
                currency: order.currency
            });
        } catch (error) {
            console.error('Create order error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Failed to create payment order' 
            });
        }
    }

    // Verify payment and update booking
    static async verifyPayment(req, res) {
        try {
            const { 
                razorpay_order_id, 
                razorpay_payment_id, 
                razorpay_signature,
                booking_id 
            } = req.body;

            // Verify signature
            const isValid = RazorpayService.verifyPaymentSignature(
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            );

            if (!isValid) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid payment signature' 
                });
            }

            // Get payment details
            const payment = await RazorpayService.getPaymentDetails(razorpay_payment_id);

            // Update booking with payment details
            if (booking_id) {
                await Booking.updatePayment(booking_id, {
                    payment_status: payment.status === 'captured' ? 'completed' : 'pending',
                    transaction_id: razorpay_payment_id,
                    payment_method: 'razorpay'
                });
            }

            res.json({
                success: true,
                message: 'Payment verified successfully',
                payment: {
                    id: razorpay_payment_id,
                    status: payment.status,
                    amount: payment.amount / 100,
                    method: payment.method
                }
            });
        } catch (error) {
            console.error('Payment verification error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Payment verification failed' 
            });
        }
    }

    // Get payment details
    static async getPaymentDetails(req, res) {
        try {
            const { paymentId } = req.params;
            const payment = await RazorpayService.getPaymentDetails(paymentId);

            res.json({
                success: true,
                payment: {
                    id: payment.id,
                    amount: payment.amount / 100,
                    currency: payment.currency,
                    status: payment.status,
                    method: payment.method,
                    email: payment.email,
                    contact: payment.contact
                }
            });
        } catch (error) {
            console.error('Get payment details error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Failed to fetch payment details' 
            });
        }
    }

    // Process refund
    static async processRefund(req, res) {
        try {
            const { paymentId } = req.params;
            const { amount } = req.body;

            const refund = await RazorpayService.refundPayment(paymentId, amount);

            // Update booking refund status
            if (req.body.booking_id) {
                // Add refund tracking to booking
                await Booking.update(req.body.booking_id, {
                    refund_status: 'processed',
                    refund_id: refund.id,
                    refund_amount: refund.amount / 100
                });
            }

            res.json({
                success: true,
                message: 'Refund processed successfully',
                refund: {
                    id: refund.id,
                    amount: refund.amount / 100,
                    status: refund.status
                }
            });
        } catch (error) {
            console.error('Refund error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Failed to process refund' 
            });
        }
    }
}

module.exports = PaymentController;