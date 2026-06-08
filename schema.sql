-- ============================================================
-- SwiftWheels Enterprise - MySQL Database Schema
-- Location: Huye City, Rwanda
-- ============================================================

CREATE DATABASE IF NOT EXISTS swiftwheels;
USE swiftwheels;

-- ============================================================
-- USERS TABLE: Stores employees/admins who log into the system
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,         -- bcrypt hashed
    role ENUM('admin','staff') DEFAULT 'staff',
    reset_token VARCHAR(255) DEFAULT NULL,  -- JWT token for password reset
    reset_expires DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- CUSTOMERS TABLE: People who rent or buy vehicles
-- ============================================================
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    national_id VARCHAR(20),
    address VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- VEHICLES TABLE: All vehicles available for rent or sale
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    brand VARCHAR(50) NOT NULL,             -- e.g. Toyota, BMW
    model VARCHAR(50) NOT NULL,             -- e.g. Corolla, X5
    year INT,
    plate_number VARCHAR(20) UNIQUE NOT NULL,
    category ENUM('economy','luxury','SUV','truck','van') DEFAULT 'economy',
    type ENUM('rent','sale','both') DEFAULT 'both',
    daily_rate DECIMAL(10,2) DEFAULT 0,     -- daily rental price
    sale_price DECIMAL(10,2) DEFAULT 0,     -- sale price
    status ENUM('available','rented','sold','maintenance') DEFAULT 'available',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PROMOTIONS TABLE: Discounts applied to vehicles
-- ============================================================
CREATE TABLE IF NOT EXISTS promotions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    discount_value DECIMAL(5,2) NOT NULL,   -- percentage discount e.g. 15.00 = 15%
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    vehicle_id INT,                          -- NULL means applies to all vehicles
    status ENUM('active','inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
);

-- ============================================================
-- RENTALS TABLE: Rental reservations / bookings
-- ============================================================
CREATE TABLE IF NOT EXISTS rentals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    daily_rate DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2),             -- calculated on save
    status ENUM('reserved','active','completed','cancelled') DEFAULT 'reserved',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ============================================================
-- SALES TABLE: Vehicle sale transactions
-- ============================================================
CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    sale_price DECIMAL(10,2) NOT NULL,
    sale_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

-- ============================================================
-- FEEDBACK TABLE: Customer feedback and reviews
-- ============================================================
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    message TEXT NOT NULL,
    rating TINYINT CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- ============================================================
-- EMPLOYEES TABLE: Staff coordination and task tracking
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50),
    department VARCHAR(50),
    status ENUM('active','inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- SAMPLE DATA: Default admin user (password: Admin@123)
-- ============================================================
INSERT INTO users (full_name, email, password, role) VALUES
('Admin User', 'admin@swiftwheels.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
-- NOTE: Replace the hashed password above by registering through the app
