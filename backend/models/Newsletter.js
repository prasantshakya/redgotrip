const db = require('../config/db');

class Newsletter {
    // Subscribe new email
    static async subscribe(email) {
        try {
            const [result] = await db.query(
                'INSERT INTO newsletter_subscribers (email) VALUES (?)',
                [email]
            );
            return result.insertId;
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                throw new Error('Email already subscribed');
            }
            throw error;
        }
    }

    // Unsubscribe email
    static async unsubscribe(email) {
        await db.query(
            'UPDATE newsletter_subscribers SET status = "unsubscribed" WHERE email = ?',
            [email]
        );
        return true;
    }

    // Get all subscribers
    static async findAll() {
        const [subscribers] = await db.query(
            'SELECT * FROM newsletter_subscribers WHERE status = "active" ORDER BY created_at DESC'
        );
        return subscribers;
    }

    // Get subscriber count
    static async getCount() {
        const [result] = await db.query(
            'SELECT COUNT(*) as count FROM newsletter_subscribers WHERE status = "active"'
        );
        return result[0].count;
    }

    // Check if email exists
    static async exists(email) {
        const [result] = await db.query(
            'SELECT id FROM newsletter_subscribers WHERE email = ?',
            [email]
        );
        return result.length > 0;
    }
}

module.exports = Newsletter;