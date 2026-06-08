// ============================================================
// SwiftWheels Enterprise - Backend Server
// All API logic lives here in server.js
// ============================================================

require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173', // Vite dev server
    credentials: true               // allow cookies/session
}));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// ── Database Connection Pool ──────────────────────────────────
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true
});

// ── Auth Middleware: protect routes that need a logged-in user ─
function requireAuth(req, res, next) {
    if (req.session && req.session.user) return next();
    return res.status(401).json({ message: 'Unauthorized. Please login.' });
}

// ============================================================
// AUTH ROUTES
// ============================================================

// Register a new user account
app.post('/api/auth/register', async (req, res) => {
    const { full_name, email, password, role } = req.body;
    if (!full_name || !email || !password)
        return res.status(400).json({ message: 'All fields are required' });
    try {
        const hashed = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (full_name, email, password, role) VALUES (?,?,?,?)',
            [full_name, email, hashed, role || 'staff']
        );
        res.status(201).json({ message: 'Account created successfully' });
    } catch (err) {
        console.error('Registration error:', err);
        if (err.code === 'ER_DUP_ENTRY')
            return res.status(409).json({ message: 'Email already registered' });
        if (err.code === 'ER_NO_SUCH_TABLE')
            return res.status(500).json({ message: 'Database not setup. Please run: node backend-project/setup.js' });
        res.status(500).json({ message: 'Server error', error: err.message, code: err.code });
    }
});

// Login: create session + return JWT token
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ message: 'Email and password required' });
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

        const user = rows[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });

        // Store user info in session
        req.session.user = { id: user.id, email: user.email, role: user.role, full_name: user.full_name };

        // Also issue JWT for stateless checks
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );
        res.json({ message: 'Login successful', token, user: req.session.user });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Logout: destroy session
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => res.json({ message: 'Logged out successfully' }));
});

// Get current logged-in user from session
app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.session.user });
});

// Forgot password: generate reset JWT token
app.post('/api/auth/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (!rows.length) return res.status(404).json({ message: 'Email not found' });

        // Create short-lived reset token (15 minutes)
        const resetToken = jwt.sign({ id: rows[0].id }, process.env.JWT_SECRET, { expiresIn: '15m' });
        const expires = new Date(Date.now() + 15 * 60 * 1000);

        await db.query('UPDATE users SET reset_token=?, reset_expires=? WHERE id=?',
            [resetToken, expires, rows[0].id]);

        // In production send via email; here we return it directly for testing
        res.json({ message: 'Reset token generated', resetToken });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Reset password using the JWT reset token
app.post('/api/auth/reset-password', async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword)
        return res.status(400).json({ message: 'Token and new password required' });
    try {
        // Verify the token is valid and not expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await db.query(
            'SELECT * FROM users WHERE id=? AND reset_token=? AND reset_expires > NOW()',
            [decoded.id, token]
        );
        if (!rows.length) return res.status(400).json({ message: 'Invalid or expired token' });

        const hashed = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password=?, reset_token=NULL, reset_expires=NULL WHERE id=?',
            [hashed, decoded.id]);
        res.json({ message: 'Password reset successfully' });
    } catch (err) {
        res.status(400).json({ message: 'Invalid or expired token' });
    }
});

// ============================================================
// CUSTOMERS ROUTES (CRUD + Search)
// ============================================================

app.get('/api/customers', requireAuth, async (req, res) => {
    const { search } = req.query;
    let sql = 'SELECT * FROM customers';
    let params = [];
    // Search by name, email or phone
    if (search) {
        sql += ' WHERE full_name LIKE ? OR email LIKE ? OR phone LIKE ?';
        const s = `%${search}%`;
        params = [s, s, s];
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
});

app.get('/api/customers/:id', requireAuth, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM customers WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Customer not found' });
    res.json(rows[0]);
});

app.post('/api/customers', requireAuth, async (req, res) => {
    const { full_name, email, phone, national_id, address } = req.body;
    if (!full_name || !email) return res.status(400).json({ message: 'Name and email required' });
    try {
        const [result] = await db.query(
            'INSERT INTO customers (full_name,email,phone,national_id,address) VALUES (?,?,?,?,?)',
            [full_name, email, phone, national_id, address]
        );
        res.status(201).json({ message: 'Customer added', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already exists' });
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/customers/:id', requireAuth, async (req, res) => {
    const { full_name, email, phone, national_id, address } = req.body;
    await db.query(
        'UPDATE customers SET full_name=?,email=?,phone=?,national_id=?,address=? WHERE id=?',
        [full_name, email, phone, national_id, address, req.params.id]
    );
    res.json({ message: 'Customer updated' });
});

app.delete('/api/customers/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM customers WHERE id=?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
});

// ============================================================
// VEHICLES ROUTES (CRUD + Search)
// ============================================================

app.get('/api/vehicles', requireAuth, async (req, res) => {
    const { search, status, type } = req.query;
    let sql = 'SELECT * FROM vehicles WHERE 1=1';
    let params = [];
    if (search) {
        sql += ' AND (brand LIKE ? OR model LIKE ? OR plate_number LIKE ?)';
        const s = `%${search}%`;
        params.push(s, s, s);
    }
    if (status) { sql += ' AND status=?'; params.push(status); }
    if (type)   { sql += ' AND type=?';   params.push(type); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
});

app.get('/api/vehicles/:id', requireAuth, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM vehicles WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(rows[0]);
});

app.post('/api/vehicles', requireAuth, async (req, res) => {
    const { brand, model, year, plate_number, category, type, daily_rate, sale_price, status, description } = req.body;
    if (!brand || !model || !plate_number) return res.status(400).json({ message: 'Brand, model and plate required' });
    try {
        const [result] = await db.query(
            'INSERT INTO vehicles (brand,model,year,plate_number,category,type,daily_rate,sale_price,status,description) VALUES (?,?,?,?,?,?,?,?,?,?)',
            [brand, model, year, plate_number, category, type, daily_rate, sale_price, status, description]
        );
        res.status(201).json({ message: 'Vehicle added', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Plate number already exists' });
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/vehicles/:id', requireAuth, async (req, res) => {
    const { brand, model, year, plate_number, category, type, daily_rate, sale_price, status, description } = req.body;
    await db.query(
        'UPDATE vehicles SET brand=?,model=?,year=?,plate_number=?,category=?,type=?,daily_rate=?,sale_price=?,status=?,description=? WHERE id=?',
        [brand, model, year, plate_number, category, type, daily_rate, sale_price, status, description, req.params.id]
    );
    res.json({ message: 'Vehicle updated' });
});

app.delete('/api/vehicles/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM vehicles WHERE id=?', [req.params.id]);
    res.json({ message: 'Vehicle deleted' });
});

// ============================================================
// PROMOTIONS ROUTES (CRUD + Search)
// ============================================================

app.get('/api/promotions', requireAuth, async (req, res) => {
    const { search } = req.query;
    let sql = `SELECT p.*, v.brand, v.model FROM promotions p
               LEFT JOIN vehicles v ON p.vehicle_id = v.id WHERE 1=1`;
    let params = [];
    if (search) {
        sql += ' AND (p.title LIKE ? OR p.description LIKE ?)';
        const s = `%${search}%`;
        params.push(s, s);
    }
    sql += ' ORDER BY p.created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
});

app.get('/api/promotions/:id', requireAuth, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM promotions WHERE id=?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Promotion not found' });
    res.json(rows[0]);
});

app.post('/api/promotions', requireAuth, async (req, res) => {
    const { title, description, discount_value, start_date, end_date, vehicle_id, status } = req.body;
    if (!title || !discount_value || !start_date || !end_date)
        return res.status(400).json({ message: 'Title, discount, start and end date required' });
    const [result] = await db.query(
        'INSERT INTO promotions (title,description,discount_value,start_date,end_date,vehicle_id,status) VALUES (?,?,?,?,?,?,?)',
        [title, description, discount_value, start_date, end_date, vehicle_id || null, status || 'active']
    );
    res.status(201).json({ message: 'Promotion created', id: result.insertId });
});

app.put('/api/promotions/:id', requireAuth, async (req, res) => {
    const { title, description, discount_value, start_date, end_date, vehicle_id, status } = req.body;
    await db.query(
        'UPDATE promotions SET title=?,description=?,discount_value=?,start_date=?,end_date=?,vehicle_id=?,status=? WHERE id=?',
        [title, description, discount_value, start_date, end_date, vehicle_id || null, status, req.params.id]
    );
    res.json({ message: 'Promotion updated' });
});

app.delete('/api/promotions/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM promotions WHERE id=?', [req.params.id]);
    res.json({ message: 'Promotion deleted' });
});

// ============================================================
// RENTALS ROUTES (CRUD)
// ============================================================

app.get('/api/rentals', requireAuth, async (req, res) => {
    const { search } = req.query;
    let sql = `SELECT r.*, c.full_name AS customer_name, v.brand, v.model, v.plate_number
               FROM rentals r
               JOIN customers c ON r.customer_id = c.id
               JOIN vehicles v ON r.vehicle_id = v.id WHERE 1=1`;
    let params = [];
    if (search) {
        sql += ' AND (c.full_name LIKE ? OR v.brand LIKE ? OR v.plate_number LIKE ?)';
        const s = `%${search}%`;
        params.push(s, s, s);
    }
    sql += ' ORDER BY r.created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
});

app.post('/api/rentals', requireAuth, async (req, res) => {
    const { customer_id, vehicle_id, start_date, end_date, daily_rate, status, notes } = req.body;
    if (!customer_id || !vehicle_id || !start_date || !end_date)
        return res.status(400).json({ message: 'Customer, vehicle, start and end date required' });

    // Calculate total days * daily_rate
    const days = Math.max(1, Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)));
    const total_amount = days * daily_rate;

    const [result] = await db.query(
        'INSERT INTO rentals (customer_id,vehicle_id,start_date,end_date,daily_rate,total_amount,status,notes) VALUES (?,?,?,?,?,?,?,?)',
        [customer_id, vehicle_id, start_date, end_date, daily_rate, total_amount, status || 'reserved', notes]
    );
    // Mark vehicle as rented when status is active
    if (status === 'active') {
        await db.query('UPDATE vehicles SET status=? WHERE id=?', ['rented', vehicle_id]);
    }
    res.status(201).json({ message: 'Rental created', id: result.insertId, total_amount });
});

app.put('/api/rentals/:id', requireAuth, async (req, res) => {
    const { customer_id, vehicle_id, start_date, end_date, daily_rate, status, notes } = req.body;
    const days = Math.max(1, Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)));
    const total_amount = days * daily_rate;
    await db.query(
        'UPDATE rentals SET customer_id=?,vehicle_id=?,start_date=?,end_date=?,daily_rate=?,total_amount=?,status=?,notes=? WHERE id=?',
        [customer_id, vehicle_id, start_date, end_date, daily_rate, total_amount, status, notes, req.params.id]
    );
    // When completed/cancelled, free the vehicle
    if (status === 'completed' || status === 'cancelled') {
        await db.query('UPDATE vehicles SET status=? WHERE id=?', ['available', vehicle_id]);
    }
    res.json({ message: 'Rental updated', total_amount });
});

app.delete('/api/rentals/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM rentals WHERE id=?', [req.params.id]);
    res.json({ message: 'Rental deleted' });
});

// ============================================================
// SALES ROUTES (CRUD)
// ============================================================

app.get('/api/sales', requireAuth, async (req, res) => {
    const [rows] = await db.query(`
        SELECT s.*, c.full_name AS customer_name, v.brand, v.model, v.plate_number
        FROM sales s
        JOIN customers c ON s.customer_id = c.id
        JOIN vehicles v ON s.vehicle_id = v.id
        ORDER BY s.created_at DESC
    `);
    res.json(rows);
});

app.post('/api/sales', requireAuth, async (req, res) => {
    const { customer_id, vehicle_id, sale_price, sale_date, notes } = req.body;
    if (!customer_id || !vehicle_id || !sale_price || !sale_date)
        return res.status(400).json({ message: 'All fields required' });
    const [result] = await db.query(
        'INSERT INTO sales (customer_id,vehicle_id,sale_price,sale_date,notes) VALUES (?,?,?,?,?)',
        [customer_id, vehicle_id, sale_price, sale_date, notes]
    );
    // Mark vehicle as sold
    await db.query('UPDATE vehicles SET status=? WHERE id=?', ['sold', vehicle_id]);
    res.status(201).json({ message: 'Sale recorded', id: result.insertId });
});

app.delete('/api/sales/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM sales WHERE id=?', [req.params.id]);
    res.json({ message: 'Sale deleted' });
});

// ============================================================
// FEEDBACK ROUTES (CRUD)
// ============================================================

app.get('/api/feedback', requireAuth, async (req, res) => {
    const [rows] = await db.query(`
        SELECT f.*, c.full_name AS customer_name
        FROM feedback f
        JOIN customers c ON f.customer_id = c.id
        ORDER BY f.created_at DESC
    `);
    res.json(rows);
});

app.post('/api/feedback', requireAuth, async (req, res) => {
    const { customer_id, message, rating } = req.body;
    if (!customer_id || !message) return res.status(400).json({ message: 'Customer and message required' });
    const [result] = await db.query(
        'INSERT INTO feedback (customer_id,message,rating) VALUES (?,?,?)',
        [customer_id, message, rating]
    );
    res.status(201).json({ message: 'Feedback saved', id: result.insertId });
});

app.delete('/api/feedback/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM feedback WHERE id=?', [req.params.id]);
    res.json({ message: 'Feedback deleted' });
});

// ============================================================
// EMPLOYEES ROUTES (CRUD + Search)
// ============================================================

app.get('/api/employees', requireAuth, async (req, res) => {
    const { search } = req.query;
    let sql = 'SELECT * FROM employees WHERE 1=1';
    let params = [];
    if (search) {
        sql += ' AND (full_name LIKE ? OR email LIKE ? OR department LIKE ?)';
        const s = `%${search}%`;
        params.push(s, s, s);
    }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
});

app.post('/api/employees', requireAuth, async (req, res) => {
    const { full_name, email, phone, role, department, status } = req.body;
    if (!full_name || !email) return res.status(400).json({ message: 'Name and email required' });
    try {
        const [result] = await db.query(
            'INSERT INTO employees (full_name,email,phone,role,department,status) VALUES (?,?,?,?,?,?)',
            [full_name, email, phone, role, department, status || 'active']
        );
        res.status(201).json({ message: 'Employee added', id: result.insertId });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already exists' });
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/employees/:id', requireAuth, async (req, res) => {
    const { full_name, email, phone, role, department, status } = req.body;
    await db.query(
        'UPDATE employees SET full_name=?,email=?,phone=?,role=?,department=?,status=? WHERE id=?',
        [full_name, email, phone, role, department, status, req.params.id]
    );
    res.json({ message: 'Employee updated' });
});

app.delete('/api/employees/:id', requireAuth, async (req, res) => {
    await db.query('DELETE FROM employees WHERE id=?', [req.params.id]);
    res.json({ message: 'Employee deleted' });
});

// ============================================================
// REPORTS ROUTE
// Report: All customers with vehicles they interacted with
// and any promotions that apply to those vehicles
// Includes: customer_name, vehicle_brand, vehicle_model,
//           promotion_title, discount_value, performance(revenue)
// ============================================================
app.get('/api/reports/customer-promotions', requireAuth, async (req, res) => {
    const sql = `
        SELECT
            c.full_name        AS customer_name,
            v.brand            AS vehicle_brand,
            v.model            AS vehicle_model,
            COALESCE(p.title, 'No Promotion') AS promotion_title,
            COALESCE(p.discount_value, 0)      AS discount_value,
            -- Performance: total revenue from rentals + sales for this customer+vehicle
            COALESCE(
                (SELECT SUM(r2.total_amount) FROM rentals r2
                 WHERE r2.customer_id = c.id AND r2.vehicle_id = v.id), 0
            ) +
            COALESCE(
                (SELECT SUM(s2.sale_price) FROM sales s2
                 WHERE s2.customer_id = c.id AND s2.vehicle_id = v.id), 0
            ) AS performance
        FROM customers c
        -- Get vehicles the customer has rented or purchased
        LEFT JOIN rentals r ON r.customer_id = c.id
        LEFT JOIN sales   s ON s.customer_id = c.id
        LEFT JOIN vehicles v ON v.id = COALESCE(r.vehicle_id, s.vehicle_id)
        -- Match promotions that apply to the vehicle or are global
        LEFT JOIN promotions p ON (p.vehicle_id = v.id OR p.vehicle_id IS NULL)
                               AND p.status = 'active'
        WHERE v.id IS NOT NULL
        GROUP BY c.id, v.id, p.id
        ORDER BY c.full_name, v.brand
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
});

// Dashboard summary stats
app.get('/api/reports/summary', requireAuth, async (req, res) => {
    const [[{ total_customers }]] = await db.query('SELECT COUNT(*) AS total_customers FROM customers');
    const [[{ total_vehicles }]] = await db.query('SELECT COUNT(*) AS total_vehicles FROM vehicles');
    const [[{ available_vehicles }]] = await db.query("SELECT COUNT(*) AS available_vehicles FROM vehicles WHERE status='available'");
    const [[{ active_rentals }]] = await db.query("SELECT COUNT(*) AS active_rentals FROM rentals WHERE status='active'");
    const [[{ total_revenue }]] = await db.query("SELECT COALESCE(SUM(total_amount),0) AS total_revenue FROM rentals WHERE status='completed'");
    const [[{ total_sales }]] = await db.query("SELECT COALESCE(SUM(sale_price),0) AS total_sales FROM sales");
    res.json({ total_customers, total_vehicles, available_vehicles, active_rentals, total_revenue, total_sales });
});

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => console.log(`SwiftWheels server running on http://localhost:${PORT}`));

// Test database connection on startup
db.query('SELECT 1')
    .then(() => console.log('✅ Database connected successfully'))
    .catch(err => {
        console.error('\n❌ DATABASE CONNECTION FAILED!');
        console.error('Error:', err.message);
        console.error('\n🔧 HOW TO FIX:');
        if (err.code === 'ECONNREFUSED') {
            console.error('   MySQL server is NOT RUNNING!');
            console.error('   1. Start MySQL service (services.msc)');
            console.error('   2. Or start XAMPP/WAMP MySQL');
            console.error('   3. Then restart this server\n');
        } else if (err.code === 'ER_BAD_DB_ERROR') {
            console.error('   Database does not exist!');
            console.error('   Run: node setup.js\n');
        } else {
            console.error('   Check your .env file settings\n');
        }
    });
