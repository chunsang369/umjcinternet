const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;

async function test() {
    const pool = new Pool({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        console.log('Testing connection...');
        const res = await pool.query('SELECT NOW()');
        console.log('Connection successful! Current time in DB:', res.rows[0].now);
        
        const resUsers = await pool.query('SELECT count(*) FROM users');
        console.log('Number of users:', resUsers.rows[0].count);
        
    } catch (err) {
        console.error('Connection failed:', err);
    } finally {
        await pool.end();
    }
}

test();
