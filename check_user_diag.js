const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const DATABASE_URL = "postgresql://neondb_owner:npg_ZXo0MyO6zWhp@ep-dawn-violet-a128a5bu-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function checkUser() {
    const client = new Client({
        connectionString: DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        const username = 'umjc25';
        const result = await client.query('SELECT * FROM users WHERE username = $1', [username]);
        
        if (result.rows.length === 0) {
            console.log(`User ${username} NOT FOUND in database.`);
        } else {
            const user = result.rows[0];
            console.log(`User ${username} found.`);
            console.log(`Stored Hash: ${user.password_hash}`);
            
            const password = 'kl33550!';
            const match = bcrypt.compareSync(password, user.password_hash);
            console.log(`Password match test (kl33550!): ${match}`);
        }
    } catch (err) {
        console.error('Error checking user:', err);
    } finally {
        await client.end();
    }
}

checkUser();
