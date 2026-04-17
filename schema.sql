-- ConnectEase Korea Database Schema

-- Users table for admin authentication
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Pending',
    isp VARCHAR(100),
    plan_name VARCHAR(100),
    speed VARCHAR(50),
    tv_tier VARCHAR(50),
    monthly_fee VARCHAR(50),
    installation_fee VARCHAR(50),
    wifi_router VARCHAR(50),
    customer_name VARCHAR(100),
    nationality VARCHAR(100),
    arc_number VARCHAR(100),
    phone VARCHAR(50),
    address TEXT,
    install_date VARCHAR(50),
    bank_info TEXT, -- For legacy data if needed
    arc_filename TEXT,
    payment_method VARCHAR(50),
    bank_name VARCHAR(100),
    bank_account_number VARCHAR(100),
    card_last4 VARCHAR(10),
    bankbook_filename TEXT,
    card_filename TEXT,
    notes TEXT
);

-- Default admin user will be added via migrate.js
