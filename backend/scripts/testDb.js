const db = require('../config/db');

async function testConnection() {
    try {
        const [result] = await db.query('SELECT 1 + 1 as solution');
        console.log('✅ Database connected successfully!');
        console.log('Test query result:', result[0].solution);
        
        const [tables] = await db.query('SHOW TABLES');
        console.log('\n📊 Tables in database:');
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
    } finally {
        process.exit();
    }
}

testConnection();