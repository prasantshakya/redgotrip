const { Booking, Package } = require('../models');

class BookingController {
    // Create new booking (public)
    
    // Create new booking (public)
static async createBooking(req, res) {
    try {
        const bookingData = req.body;

        // Validate required fields
        const requiredFields = ['package_id', 'customer_name', 'customer_email', 'customer_phone', 'adults', 'travel_date', 'total_amount'];
        for (const field of requiredFields) {
            if (!bookingData[field]) {
                return res.status(400).json({ 
                    message: `Missing required field: ${field}` 
                });
            }
        }

        // Validate package exists
        const pkg = await Package.findById(bookingData.package_id);
        if (!pkg) {
            return res.status(404).json({ message: 'Package not found' });
        }

        // Calculate advance amount if not provided and payment method is advance
        if (!bookingData.advance_amount && bookingData.payment_method === 'advance') {
            bookingData.advance_amount = bookingData.total_amount * 0.2; // 20% advance
        }

        // Set default payment method if not provided
        if (!bookingData.payment_method) {
            bookingData.payment_method = 'full';
        }

        console.log('Creating booking with data:', bookingData);

        const bookingId = await Booking.create(bookingData);

        res.status(201).json({ 
            message: 'Booking created successfully',
            bookingId 
        });
    } catch (error) {
        console.error('Create booking error:', error);
        
        // Handle specific database errors
        if (error.code === 'ER_BAD_FIELD_ERROR') {
            return res.status(500).json({ 
                message: 'Database schema error. Please contact support.' 
            });
        }
        
        res.status(500).json({ 
            message: 'Server error: ' + error.message 
        });
    }
}

    // Get all bookings with filters (admin only)
    static async getAllBookings(req, res) {
        try {
            const filters = {
                status: req.query.status,
                payment_status: req.query.payment_status,
                from_date: req.query.from_date,
                to_date: req.query.to_date,
                search: req.query.search
            };

            const bookings = await Booking.findAll(filters);
            res.json(bookings);
        } catch (error) {
            console.error('Get bookings error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get booking by ID (admin only)
    static async getBookingById(req, res) {
        try {
            const booking = await Booking.findById(req.params.id);
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }
            res.json(booking);
        } catch (error) {
            console.error('Get booking error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get booking by booking ID (public for tracking)
    static async getBookingByBookingId(req, res) {
        try {
            const booking = await Booking.findByBookingId(req.params.bookingId);
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }
            
            // Remove sensitive information for public view
            delete booking.customer_phone;
            
            res.json(booking);
        } catch (error) {
            console.error('Get booking by ID error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get bookings by customer email (public for tracking)
    static async getBookingsByEmail(req, res) {
        try {
            const { email } = req.params;
            const bookings = await Booking.findByEmail(email);
            
            // Remove sensitive information
            bookings.forEach(b => delete b.customer_phone);
            
            res.json(bookings);
        } catch (error) {
            console.error('Get bookings by email error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Update booking status (admin only)
    static async updateBookingStatus(req, res) {
        try {
            const { booking_status, payment_status, cancellation_reason } = req.body;
            
            const booking = await Booking.findById(req.params.id);
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }

            await Booking.updateStatus(req.params.id, { 
                booking_status, 
                payment_status, 
                cancellation_reason 
            });

            res.json({ message: 'Booking updated successfully' });
        } catch (error) {
            console.error('Update booking error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Update payment details (admin only)
    static async updatePayment(req, res) {
        try {
            const { payment_status, advance_amount, transaction_id, payment_method } = req.body;
            
            const booking = await Booking.findById(req.params.id);
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }

            await Booking.updatePayment(req.params.id, { 
                payment_status, 
                advance_amount, 
                transaction_id, 
                payment_method 
            });

            res.json({ message: 'Payment updated successfully' });
        } catch (error) {
            console.error('Update payment error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Cancel booking (public with validation)
    static async cancelBooking(req, res) {
        try {
            const { email, reason } = req.body;
            
            const booking = await Booking.findById(req.params.id);
            if (!booking) {
                return res.status(404).json({ message: 'Booking not found' });
            }

            // Verify email matches
            if (booking.customer_email !== email) {
                return res.status(403).json({ message: 'Unauthorized' });
            }

            await Booking.cancel(req.params.id, reason);

            res.json({ message: 'Booking cancelled successfully' });
        } catch (error) {
            console.error('Cancel booking error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get booking statistics (admin only)
    static async getBookingStats(req, res) {
        try {
            const stats = await Booking.getStats();
            const recentBookings = await Booking.getRecent(5);
            
            res.json({
                ...stats,
                recent: recentBookings
            });
        } catch (error) {
            console.error('Get booking stats error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Export bookings for report (admin only)
    static async exportBookings(req, res) {
        try {
            const filters = {
                from_date: req.query.from_date,
                to_date: req.query.to_date,
                status: req.query.status
            };

            const bookings = await Booking.exportForReport(filters);
            
            // Format for CSV export
            const csvData = bookings.map(b => ({
                'Booking ID': b.booking_id,
                'Customer Name': b.customer_name,
                'Email': b.customer_email,
                'Phone': b.customer_phone,
                'Package': b.package_name,
                'Adults': b.adults,
                'Children': b.children,
                'Travel Date': b.travel_date,
                'Total Amount': b.total_amount,
                'Advance Paid': b.advance_amount,
                'Payment Method': b.payment_method,
                'Payment Status': b.payment_status,
                'Booking Status': b.booking_status,
                'Booking Date': b.booking_date
            }));

            res.json({
                message: 'Export data ready',
                data: csvData,
                count: csvData.length
            });
        } catch (error) {
            console.error('Export bookings error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }
}

module.exports = BookingController;