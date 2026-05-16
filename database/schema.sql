CREATE DATABASE IF NOT EXISTS smart_hostel_db;
USE smart_hostel_db;

CREATE TABLE IF NOT EXISTS admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash CHAR(64) NOT NULL,
    role ENUM('Super Admin', 'Finance Admin', 'Operations Admin') NOT NULL DEFAULT 'Operations Admin',
    phone VARCHAR(20) UNIQUE,
    last_login DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wardens (
    warden_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    assigned_block ENUM('Block A', 'Block B', 'Block C', 'Block D', 'Block E') NOT NULL,
    shift_timing ENUM('Morning', 'Evening', 'Night') NOT NULL DEFAULT 'Morning',
    employment_status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_wardens_block (assigned_block),
    INDEX idx_wardens_status (employment_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(15) NOT NULL UNIQUE,
    block_name ENUM('Block A', 'Block B', 'Block C', 'Block D', 'Block E') NOT NULL,
    room_type ENUM('Single Sharing', 'Double Sharing', 'Triple Sharing', 'Quad Sharing') NOT NULL DEFAULT 'Double Sharing',
    floor_no INT NOT NULL,
    capacity INT NOT NULL,
    current_occupancy INT NOT NULL DEFAULT 0,
    monthly_fee DECIMAL(10, 2) NOT NULL,
    warden_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_rooms_floor CHECK (floor_no >= 0 AND floor_no <= 20),
    CONSTRAINT chk_rooms_capacity CHECK (capacity > 0),
    CONSTRAINT chk_rooms_occupancy CHECK (current_occupancy >= 0 AND current_occupancy <= capacity),
    CONSTRAINT fk_rooms_warden FOREIGN KEY (warden_id) REFERENCES wardens(warden_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_rooms_block (block_name),
    INDEX idx_rooms_capacity (capacity, current_occupancy)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_no VARCHAR(32) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    course VARCHAR(100) NOT NULL,
    guardian_name VARCHAR(100) NOT NULL,
    guardian_phone VARCHAR(20) NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL DEFAULT 'Other',
    check_in_date DATE NOT NULL,
    block_name ENUM('Block A', 'Block B', 'Block C', 'Block D', 'Block E') NOT NULL,
    room_id INT NULL,
    fee_status ENUM('Paid', 'Pending', 'Partial') NOT NULL DEFAULT 'Pending',
    account_status ENUM('active', 'pending', 'graduated', 'inactive') NOT NULL DEFAULT 'pending',
    password_hash CHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_room FOREIGN KEY (room_id) REFERENCES rooms(room_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_students_room (room_id),
    INDEX idx_students_block (block_name),
    INDEX idx_students_fee_status (fee_status),
    INDEX idx_students_account_status (account_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_code VARCHAR(24) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    title VARCHAR(120) NOT NULL,
    category ENUM('Electrical', 'Plumbing', 'Internet', 'Mess', 'Cleanliness', 'Water Purifier', 'Other') NOT NULL DEFAULT 'Other',
    description TEXT NOT NULL,
    priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
    status ENUM('Open', 'In Progress', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
    resolution_notes TEXT NULL,
    resolved_by_admin_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL,
    CONSTRAINT fk_complaints_student FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_complaints_admin FOREIGN KEY (resolved_by_admin_id) REFERENCES admins(admin_id)
        ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_complaints_student (student_id),
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_priority (priority),
    INDEX idx_complaints_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    billing_month DATE NOT NULL,
    amount_due DECIMAL(10, 2) NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL DEFAULT 0,
    balance_after_payment DECIMAL(10, 2) GENERATED ALWAYS AS (amount_due - amount_paid) STORED,
    payment_method ENUM('Cash', 'Card', 'UPI', 'Bank Transfer') NOT NULL DEFAULT 'UPI',
    payment_status ENUM('Pending', 'Partial', 'Paid') NOT NULL DEFAULT 'Pending',
    receipt_number VARCHAR(32) NULL UNIQUE,
    paid_on DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_student FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_payments_due CHECK (amount_due >= 0),
    CONSTRAINT chk_payments_paid CHECK (amount_paid >= 0 AND amount_paid <= amount_due),
    CONSTRAINT uq_payments_cycle UNIQUE (student_id, billing_month),
    INDEX idx_payments_status (payment_status),
    INDEX idx_payments_month (billing_month)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mess_attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    meal_type ENUM('Breakfast', 'Lunch', 'Dinner') NOT NULL,
    attendance_status ENUM('Present', 'Absent') NOT NULL DEFAULT 'Present',
    marked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mess_student FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT uq_mess_slot UNIQUE (student_id, attendance_date, meal_type),
    INDEX idx_mess_date (attendance_date),
    INDEX idx_mess_meal (meal_type)
) ENGINE=InnoDB;
