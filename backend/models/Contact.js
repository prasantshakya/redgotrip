const db = require('../config/db');

class Contact {
    // Create new contact message
    static async create(messageData) {
        const { name, email, phone, subject, message } = messageData;

        const [result] = await db.query(
            'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, subject, message]
        );

        return result.insertId;
    }

    // Get all messages
    static async findAll() {
        const [messages] = await db.query(
            'SELECT * FROM contact_messages ORDER BY created_at DESC'
        );
        return messages;
    }

    // Get message by ID
    static async findById(id) {
        const [messages] = await db.query(
            'SELECT * FROM contact_messages WHERE id = ?',
            [id]
        );
        return messages[0];
    }

    // Update message status
    static async updateStatus(id, status) {
        await db.query(
            'UPDATE contact_messages SET status = ? WHERE id = ?',
            [status, id]
        );
        return true;
    }

    // Delete message
    static async delete(id) {
        await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
        return true;
    }

    // Get unread messages count
    static async getUnreadCount() {
        const [result] = await db.query(
            'SELECT COUNT(*) as count FROM contact_messages WHERE status = "new"'
        );
        return result[0].count;
    }
}

module.exports = Contact;