const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    // Create new user
    static async create(userData) {
        const { username, email, password, role = 'editor' } = userData;
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await db.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            [username, email, hashedPassword, role]
        );

        return result.insertId;
    }

    // Find user by email
    static async findByEmail(email) {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        return users[0];
    }

    // Find user by username
    static async findByUsername(username) {
        const [users] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        return users[0];
    }

    // Find user by ID
    static async findById(id) {
        const [users] = await db.query(
            'SELECT id, username, email, role, profile_image, created_at FROM users WHERE id = ?',
            [id]
        );
        return users[0];
    }

    // Compare password
    static async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    // Update user
    static async update(id, updateData) {
        const { username, email, role, profile_image } = updateData;
        await db.query(
            'UPDATE users SET username = ?, email = ?, role = ?, profile_image = ? WHERE id = ?',
            [username, email, role, profile_image, id]
        );
        return true;
    }

    // Change password
    static async changePassword(id, newPassword) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        await db.query(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, id]
        );
        return true;
    }

    // Delete user
    static async delete(id) {
        await db.query('DELETE FROM users WHERE id = ?', [id]);
        return true;
    }

    // Get all users
    static async findAll() {
        const [users] = await db.query(
            'SELECT id, username, email, role, profile_image, created_at FROM users ORDER BY created_at DESC'
        );
        return users;
    }
}

module.exports = User;