// Quick database diagnostics
const mysql = require('mysql2/promise');

async function diagnose() {
    console.log('🔍 SwiftWheels Database Diagnostics\n');
    
    try {
        // Test 1: Connect to MySQL
        console.log('Test 1: Connecting to MySQL...');
        const conn = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: ''
        });
        console.log('✅ MySQL connection successful\n');

        // Test 2: Check if database exists
        console.log('Test 2: Checking if swiftwheels database exists...');
        const [dbs] = await conn.query("SHOW DATABASES LIKE 'swiftwheels'");
        if (dbs.length === 0) {
            console.log('❌ Database "swiftwheels" does NOT exist');
            console.log('   Solution: Run "node setup.js" to create it\n');
            await conn.end();
            return;
        }
        console.log('✅ Database "swiftwheels" exists\n');

        // Test 3: Use the database
        await conn.query('USE swiftwheels');

        // Test 4: Check tables
        console.log('Test 3: Checking tables...');
        const [tables] = await conn.query('SHOW TABLES');
        if (tables.length === 0) {
            console.log('❌ No tables found in swiftwheels database');
            console.log('   Solution: Run "node setup.js" to create tables\n');
            await conn.end();
            return;
        }
        console.log(`✅ Found ${tables.length} tables:`);
        tables.forEach(t => console.log(`   - ${Object.values(t)[0]}`));
        console.log();

        // Test 5: Check users table
        console.log('Test 4: Checking users table...');
        const [users] = await conn.query('SELECT COUNT(*) as count FROM users');
        console.log(`✅ Users table has ${users[0].count} user(s)\n`);

        await conn.end();
        
        console.log('═══════════════════════════════════════');
        console.log('✅ ALL TESTS PASSED!');
        console.log('   Your database is ready to use.');
        console.log('   You can now start the server with: npm run dev');
        console.log('═══════════════════════════════════════\n');

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.log('\nPossible solutions:');
        console.log('1. Make sure MySQL server is running');
        console.log('2. Check your .env file has correct credentials');
        console.log('3. Run "node setup.js" to initialize the database\n');
    }
}

diagnose();
