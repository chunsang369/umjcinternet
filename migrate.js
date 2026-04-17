const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATABASE_URL = "postgresql://neondb_owner:npg_ZXo0MyO6zWhp@ep-dawn-violet-a128a5bu-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function migrate() {
    const client = new Client({
        connectionString: DATABASE_URL,
    });

    try {
        console.log('Connecting to database...');
        await client.connect();
        
        console.log('Reading schema.sql...');
        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        
        console.log('Executing schema...');
        await client.query(schema);
        
        console.log('Checking for admin user...');
        const res = await client.query('SELECT * FROM users WHERE username = $1', ['admin']);
        
        if (res.rows.length === 0) {
            console.log('Creating default admin user...');
            const passwordHash = bcrypt.hashSync('admin123!@#', 10);
            await client.query(
                'INSERT INTO users (username, password_hash) VALUES ($1, $2)',
                ['admin', passwordHash]
            );
            console.log('Default admin user created: admin / admin123!@#');
        } else {
            console.log('Admin user already exists.');
        }
        
        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
