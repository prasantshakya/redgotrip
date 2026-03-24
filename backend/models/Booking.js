const db = require('../config/db');

class Booking {
    // Create new booking
    static async create(bookingData) {
        const {
            package_id, customer_name, customer_email, customer_phone,
            adults, children, travel_date, special_requests, total_amount, 
            advance_amount = null,
            payment_method = 'full'
        } = bookingData;

        // Generate unique booking ID
        const bookingId = 'BK' + Date.now() + Math.floor(Math.random() * 1000);

        try {
            const [result] = await db.query(
                `INSERT INTO bookings 
                 (package_id, booking_id, customer_name, customer_email, customer_phone, 
                  adults, children, travel_date, special_requests, total_amount, advance_amount,
                  payment_method, booking_status, payment_status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 'pending')`,
                [package_id, bookingId, customer_name, customer_email, customer_phone,
                 adults, children, travel_date, special_requests || null, total_amount, advance_amount,
                 payment_method]
            );

            return bookingId;
        } catch (error) {
            console.error('Database error in Booking.create:', error);
            throw error;
        }
    }

    // Get all bookings with filters
    static async findAll(filters = {}) {
        let query = `
            SELECT b.*, p.title as package_title, p.price as package_price 
            FROM bookings b
            LEFT JOIN packages p ON b.package_id = p.id
            WHERE 1=1
        `;
        const params = [];

        if (filters.status) {
            query += ' AND b.booking_status = ?';
            params.push(filters.status);
        }

        if (filters.payment_status) {
            query += ' AND b.payment_status = ?';
            params.push(filters.payment_status);
        }

        if (filters.from_date) {
            query += ' AND b.travel_date >= ?';
            params.push(filters.from_date);
        }

        if (filters.to_date) {
            query += ' AND b.travel_date <= ?';
            params.push(filters.to_date);
        }

        if (filters.search) {
            query += ` AND (b.customer_name LIKE ? OR b.customer_email LIKE ? OR b.booking_id LIKE ?)`;
            const searchTerm = `%${filters.search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        query += ' ORDER BY b.created_at DESC';

        try {
            const [bookings] = await db.query(query, params);
            return bookings;
        } catch (error) {
            console.error('Database error in Booking.findAll:', error);
            throw error;
        }
    }

    // Get booking by ID
    static async findById(id) {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, p.title as package_title, p.price as package_price,
                       p.duration, p.destinations
                FROM bookings b
                LEFT JOIN packages p ON b.package_id = p.id
                WHERE b.id = ?
            `, [id]);
            return bookings[0];
        } catch (error) {
            console.error('Database error in Booking.findById:', error);
            throw error;
        }
    }

    // Get booking by booking ID
    static async findByBookingId(bookingId) {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, p.title as package_title, p.price as package_price,
                       p.duration, p.destinations
                FROM bookings b
                LEFT JOIN packages p ON b.package_id = p.id
                WHERE b.booking_id = ?
            `, [bookingId]);
            return bookings[0];
        } catch (error) {
            console.error('Database error in Booking.findByBookingId:', error);
            throw error;
        }
    }

    // Get bookings by customer email
    static async findByEmail(email) {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, p.title as package_title, p.price as package_price,
                       p.duration, p.destinations
                FROM bookings b
                LEFT JOIN packages p ON b.package_id = p.id
                WHERE b.customer_email = ?
                ORDER BY b.created_at DESC
            `, [email]);
            return bookings;
        } catch (error) {
            console.error('Database error in Booking.findByEmail:', error);
            throw error;
        }
    }

    // Update booking status
    static async updateStatus(id, statusData) {
        const { booking_status, payment_status, cancellation_reason } = statusData;
        
        try {
            await db.query(
                'UPDATE bookings SET booking_status = ?, payment_status = ?, cancellation_reason = ? WHERE id = ?',
                [booking_status, payment_status, cancellation_reason, id]
            );
            return true;
        } catch (error) {
            console.error('Database error in Booking.updateStatus:', error);
            throw error;
        }
    }

    // Update payment details
    static async updatePayment(id, paymentData) {
        const { payment_status, advance_amount, transaction_id, payment_method } = paymentData;
        
        try {
            await db.query(
                'UPDATE bookings SET payment_status = ?, advance_amount = ?, transaction_id = ?, payment_method = ? WHERE id = ?',
                [payment_status, advance_amount, transaction_id, payment_method, id]
            );
            return true;
        } catch (error) {
            console.error('Database error in Booking.updatePayment:', error);
            throw error;
        }
    }

    // Cancel booking
    static async cancel(id, reason) {
        try {
            await db.query(
                'UPDATE bookings SET booking_status = "cancelled", cancellation_reason = ? WHERE id = ?',
                [reason, id]
            );
            return true;
        } catch (error) {
            console.error('Database error in Booking.cancel:', error);
            throw error;
        }
    }

    // Get recent bookings
    static async getRecent(limit = 5) {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, p.title as package_title 
                FROM bookings b
                LEFT JOIN packages p ON b.package_id = p.id
                ORDER BY b.created_at DESC
                LIMIT ?
            `, [limit]);
            return bookings;
        } catch (error) {
            console.error('Database error in Booking.getRecent:', error);
            throw error;
        }
    }

    // Get booking statistics
    static async getStats() {
        try {
            const [total] = await db.query('SELECT COUNT(*) as count FROM bookings');
            const [confirmed] = await db.query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = "confirmed"');
            const [cancelled] = await db.query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = "cancelled"');
            const [completed] = await db.query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = "completed"');
            const [pending] = await db.query('SELECT COUNT(*) as count FROM bookings WHERE payment_status = "pending"');
            const [revenue] = await db.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE payment_status != "pending"');
            
            // Monthly revenue
            const [monthlyRevenue] = await db.query(`
                SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    COUNT(*) as bookings,
                    COALESCE(SUM(total_amount), 0) as revenue
                FROM bookings
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month DESC
            `);

            return {
                total: total[0].count,
                confirmed: confirmed[0].count,
                cancelled: cancelled[0].count,
                completed: completed[0].count,
                pending_payment: pending[0].count,
                revenue: revenue[0].total,
                monthly_revenue: monthlyRevenue
            };
        } catch (error) {
            console.error('Database error in Booking.getStats:', error);
            throw error;
        }
    }

    // Get bookings by date range
    static async findByDateRange(startDate, endDate) {
        try {
            const [bookings] = await db.query(`
                SELECT b.*, p.title as package_title 
                FROM bookings b
                LEFT JOIN packages p ON b.package_id = p.id
                WHERE b.travel_date BETWEEN ? AND ?
                ORDER BY b.travel_date
            `, [startDate, endDate]);
            return bookings;
        } catch (error) {
            console.error('Database error in Booking.findByDateRange:', error);
            throw error;
        }
    }

    // Export bookings for report
    static async exportForReport(filters = {}) {
        let query = `
            SELECT 
                b.booking_id,
                b.customer_name,
                b.customer_email,
                b.customer_phone,
                p.title as package_name,
                b.adults,
                b.children,
                b.travel_date,
                b.total_amount,
                b.advance_amount,
                b.payment_method,
                b.payment_status,
                b.booking_status,
                b.created_at as booking_date
            FROM bookings b
            LEFT JOIN packages p ON b.package_id = p.id
            WHERE 1=1
        `;
        const params = [];

        if (filters.from_date) {
            query += ' AND b.created_at >= ?';
            params.push(filters.from_date);
        }

        if (filters.to_date) {
            query += ' AND b.created_at <= ?';
            params.push(filters.to_date);
        }

        if (filters.status) {
            query += ' AND b.booking_status = ?';
            params.push(filters.status);
        }

        query += ' ORDER BY b.created_at DESC';

        try {
            const [bookings] = await db.query(query, params);
            return bookings;
        } catch (error) {
            console.error('Database error in Booking.exportForReport:', error);
            throw error;
        }
    }
}

module.exports = Booking;