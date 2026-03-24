const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function createAdmin() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('📦 Connected to database');

        const password = 'admin123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Check if admin exists
        const [existing] = await connection.execute(
            'SELECT * FROM users WHERE email = ?',
            ['admin@redgotrip.com']
        );

        if (existing.length > 0) {
            console.log('✅ Admin user already exists');
            console.log('📧 Email: admin@redgotrip.com');
            console.log('🔑 Password: admin123');
            return;
        }

        // Create admin
        await connection.execute(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
            ['admin', 'admin@redgotrip.com', hashedPassword, 'admin']
        );
        
        console.log('✅ Admin user created successfully!');
        console.log('📧 Email: admin@redgotrip.com');
        console.log('🔑 Password: admin123');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

createAdmin();