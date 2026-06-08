// Run this script once to setup the database
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        // Step 1: Create database
        console.log('Step 1: Creating database...');
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });
        await conn.query('CREATE DATABASE IF NOT EXISTS swiftwheels');
        console.log('✓ Database created');
        await conn.end();

        // Step 2: Create tables
        console.log('\nStep 2: Creating tables...');
        const conn2 = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'swiftwheels',
            multipleStatements: true
        });
        
        const schemaPath = path.join(__dirname, '..', 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');
        await conn2.query(sql);
        console.log('✓ All tables created successfully');
        await conn2.end();

        console.log('\n✅ Database setup complete!');
        console.log('\nYou can now start the server with: npm run dev');
    } catch (error) {
        console.error('❌ Setup failed:', error.message);
        process.exit(1);
    }
}

setupDatabase();
