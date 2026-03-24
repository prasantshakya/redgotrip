const jwt = require('jsonwebtoken');
const { User } = require('../models');

class AuthController {
    // Login
    static async login(req, res) {
        try {
            const { email, password } = req.body;

            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            const isMatch = await User.comparePassword(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            res.json({
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Register
    static async register(req, res) {
        try {
            const { username, email, password, role } = req.body;

            const existingEmail = await User.findByEmail(email);
            if (existingEmail) {
                return res.status(400).json({ message: 'Email already exists' });
            }

            const existingUsername = await User.findByUsername(username);
            if (existingUsername) {
                return res.status(400).json({ message: 'Username already exists' });
            }

            const userId = await User.create({ username, email, password, role });

            res.status(201).json({ 
                message: 'User created successfully',
                userId 
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get current user
    static async getCurrentUser(req, res) {
        try {
            const user = await User.findById(req.user.id);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json(user);
        } catch (error) {
            console.error('Get current user error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Change password
    static async changePassword(req, res) {
        try {
            const { currentPassword, newPassword } = req.body;

            const user = await User.findByEmail(req.user.email);
            
            const isMatch = await User.comparePassword(currentPassword, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Current password is incorrect' });
            }

            await User.changePassword(req.user.id, newPassword);

            res.json({ message: 'Password changed successfully' });
        } catch (error) {
            console.error('Change password error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Logout
    static logout(req, res) {
        res.json({ message: 'Logged out successfully' });
    }
}

module.exports = AuthController;