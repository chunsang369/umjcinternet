const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const DATABASE_URL = "postgresql://neondb_owner:npg_ZXo0MyO6zWhp@ep-dawn-violet-a128a5bu-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function fixUsers() {
    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        
        console.log('--- Current Users List ---');
        const res = await client.query('SELECT username FROM users');
        res.rows.forEach(row => console.log(`User: [${row.username}]`));
        
        const username = 'umjc25';
        const password = 'kl33550!';
        const passwordHash = bcrypt.hashSync(password, 10);
        
        console.log(`\nRe-adding/Updating user: ${username}...`);
        await client.query(`
            INSERT INTO users (username, password_hash) 
            VALUES ($1, $2)
            ON CONFLICT (username) 
            DO UPDATE SET password_hash = $2
        `, [username, passwordHash]);
        
        console.log('Success! verifying again...');
        const verify = await client.query('SELECT username FROM users WHERE username = $1', [username]);
        console.log('Verified users count for umjc25:', verify.rows.length);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

fixUsers();
