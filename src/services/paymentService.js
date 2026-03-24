import axios from 'axios';

const API_URL = 'https://www.redgotrips.com/backend/api';

// Load Razorpay script dynamically
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
            console.log('✅ Razorpay script loaded successfully');
            resolve(true);
        };
        script.onerror = () => {
            console.error('❌ Failed to load Razorpay script');
            resolve(false);
        };
        document.body.appendChild(script);
    });
};

export const paymentService = {
    // Create order on backend
    createOrder: async (amount, receipt = null) => {
        try {
            console.log('💰 Creating payment order for amount:', amount);
            const response = await axios.post(`${API_URL}/payments/create-order`, {
                amount,
                receipt
            });
            console.log('✅ Order created:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ Create order error:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Failed to create payment order');
        }
    },

    // Verify payment
    verifyPayment: async (paymentData, bookingId) => {
        try {
            console.log('🔍 Verifying payment:', paymentData);
            const response = await axios.post(`${API_URL}/payments/verify`, {
                ...paymentData,
                booking_id: bookingId
            });
            console.log('✅ Payment verification response:', response.data);
            return response.data;
        } catch (error) {
            console.error('❌ Verify payment error:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Payment verification failed');
        }
    },

    // Initialize Razorpay payment
    initPayment: async (options) => {
        try {
            const scriptLoaded = await loadRazorpayScript();
            
            if (!scriptLoaded) {
                throw new Error('Failed to load Razorpay SDK. Please check your internet connection.');
            }

            // Get Razorpay key from environment
            const razorpayKey = process.env.REACT_APP_RAZORPAY_KEY_ID;
            
            if (!razorpayKey) {
                console.error('❌ REACT_APP_RAZORPAY_KEY_ID is not defined in .env file');
                throw new Error('Razorpay key is not configured. Please check .env file.');
            }

            console.log('🚀 Initializing Razorpay with key:', razorpayKey.substring(0, 10) + '...');
            console.log('Payment options:', {
                amount: options.amount,
                currency: options.currency,
                orderId: options.orderId,
                name: options.name
            });

            return new Promise((resolve, reject) => {
                const razorpay = new window.Razorpay({
                    key: razorpayKey,
                    amount: options.amount,
                    currency: options.currency,
                    name: 'RedGoTrip',
                    description: options.description,
                    order_id: options.orderId,
                    handler: function(response) {
                        console.log('✅ Payment successful:', response);
                        resolve(response);
                    },
                    prefill: {
                        name: options.name,
                        email: options.email,
                        contact: options.phone
                    },
                    notes: options.notes,
                    theme: {
                        color: '#ec3134'
                    },
                    modal: {
                        ondismiss: function() {
                            console.log('❌ Payment modal dismissed by user');
                            reject(new Error('Payment cancelled by user'));
                        }
                    }
                });

                razorpay.open();
            });
        } catch (error) {
            console.error('❌ Payment initialization error:', error);
            throw error;
        }
    },

    // Offline payment option
    createOfflineBooking: async (bookingData) => {
        try {
            console.log('📝 Creating offline booking:', bookingData);
            const response = await axios.post(`${API_URL}/bookings`, {
                ...bookingData,
                payment_method: 'offline'
            });
            return response.data;
        } catch (error) {
            console.error('❌ Offline booking error:', error);
            throw error;
        }
    }
};