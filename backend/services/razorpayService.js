const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

class RazorpayService {
    // Create order
    static async createOrder(amount, currency = 'INR', receipt = null) {
        try {
            const options = {
                amount: amount * 100, // Razorpay expects amount in paise
                currency: currency,
                receipt: receipt || `receipt_${Date.now()}`,
                payment_capture: 1
            };

            const order = await razorpay.orders.create(options);
            return order;
        } catch (error) {
            console.error('Razorpay order creation error:', error);
            throw error;
        }
    }

    // Verify payment signature
    static verifyPaymentSignature(orderId, paymentId, signature) {
        const body = orderId + '|' + paymentId;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        return expectedSignature === signature;
    }

    // Get payment details
    static async getPaymentDetails(paymentId) {
        try {
            const payment = await razorpay.payments.fetch(paymentId);
            return payment;
        } catch (error) {
            console.error('Razorpay payment fetch error:', error);
            throw error;
        }
    }

    // Refund payment
    static async refundPayment(paymentId, amount = null) {
        try {
            const refundOptions = amount ? { amount: amount * 100 } : {};
            const refund = await razorpay.payments.refund(paymentId, refundOptions);
            return refund;
        } catch (error) {
            console.error('Razorpay refund error:', error);
            throw error;
        }
    }
}

module.exports = RazorpayService;