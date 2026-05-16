USE smart_hostel_db;

INSERT INTO admins (full_name, email, password_hash, role, phone) VALUES
('Ishita Rao', 'admin@smarthostel.com', SHA2('Admin@123', 256), 'Super Admin', '+91 9876500011'),
('Nikhil Menon', 'finance@smarthostel.com', SHA2('Finance@123', 256), 'Finance Admin', '+91 9876500012'),
('Pooja Kulkarni', 'ops@smarthostel.com', SHA2('Ops@123', 256), 'Operations Admin', '+91 9876500013');

INSERT INTO wardens (full_name, email, phone, assigned_block, shift_timing, employment_status) VALUES
('Anita Sharma', 'anita.sharma@smarthostel.com', '+91 9988778811', 'Block A', 'Morning', 'Active'),
('Rahul Verma', 'rahul.verma@smarthostel.com', '+91 9988778812', 'Block B', 'Evening', 'Active'),
('Mina Joseph', 'mina.joseph@smarthostel.com', '+91 9988778813', 'Block C', 'Morning', 'Active'),
('Karan Sethi', 'karan.sethi@smarthostel.com', '+91 9988778814', 'Block D', 'Night', 'Active');

INSERT INTO rooms (room_number, block_name, room_type, floor_no, capacity, current_occupancy, monthly_fee, warden_id) VALUES
('A-109', 'Block A', 'Double Sharing', 1, 2, 1, 6500.00, 1),
('A-204', 'Block A', 'Triple Sharing', 2, 3, 1, 6200.00, 1),
('B-118', 'Block B', 'Double Sharing', 1, 2, 1, 6400.00, 2),
('B-212', 'Block B', 'Triple Sharing', 2, 3, 0, 6100.00, 2),
('C-302', 'Block C', 'Quad Sharing', 3, 4, 1, 5800.00, 3),
('C-115', 'Block C', 'Double Sharing', 1, 2, 0, 6300.00, 3),
('D-210', 'Block D', 'Double Sharing', 2, 2, 1, 6500.00, 4),
('D-304', 'Block D', 'Triple Sharing', 3, 3, 0, 6000.00, 4);

INSERT INTO students (
    enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, gender,
    check_in_date, block_name, room_id, fee_status, account_status, password_hash
) VALUES
('SHM-2026-041', 'Aarav Mehta', 'aarav.mehta@example.com', '+91 9911011011', 'B.Tech Computer Science', 'Rajesh Mehta', '+91 9911011012', 'Male', '2025-07-10', 'Block A', 2, 'Pending', 'active', SHA2('Student@123', 256)),
('SHM-2026-052', 'Diya Sharma', 'diya.sharma@example.com', '+91 9911011013', 'BBA', 'Vandana Sharma', '+91 9911011014', 'Female', '2025-07-12', 'Block B', 3, 'Paid', 'active', SHA2('Student@123', 256)),
('SHM-2026-063', 'Kabir Singh', 'kabir.singh@example.com', '+91 9911011015', 'B.Com', 'Devendra Singh', '+91 9911011016', 'Male', '2025-07-13', 'Block C', 5, 'Partial', 'active', SHA2('Student@123', 256)),
('SHM-2026-077', 'Anaya Kapoor', 'anaya.kapoor@example.com', '+91 9911011017', 'MBA', 'Sunita Kapoor', '+91 9911011018', 'Female', '2025-07-14', 'Block D', 7, 'Paid', 'active', SHA2('Student@123', 256)),
('SHM-2026-088', 'Rohan Das', 'rohan.das@example.com', '+91 9911011019', 'B.Sc IT', 'Prakash Das', '+91 9911011020', 'Male', '2025-07-16', 'Block A', 1, 'Pending', 'active', SHA2('Student@123', 256));

INSERT INTO complaints (
    complaint_code, student_id, title, category, description, priority, status, resolution_notes, resolved_by_admin_id, resolved_at
) VALUES
('CMP-1001', 1, 'Purifier not cooling', 'Water Purifier', 'The water purifier on the second floor is not cooling water.', 'High', 'In Progress', 'Technician visit scheduled for evening maintenance.', 3, NULL),
('CMP-1002', 2, 'Wi-Fi speed issue', 'Internet', 'Internet speed has dropped significantly since yesterday.', 'Medium', 'Resolved', 'Router reboot and access point tuning completed.', 3, '2026-05-13 18:10:00'),
('CMP-1003', 3, 'Mess food quality', 'Mess', 'Food quality during dinner needs improvement.', 'Low', 'Open', NULL, NULL, NULL),
('CMP-1004', 5, 'Tube light replacement', 'Electrical', 'Tube light is flickering in room A-109.', 'High', 'Open', NULL, NULL, NULL);

INSERT INTO payments (
    student_id, billing_month, amount_due, amount_paid, payment_method, payment_status, receipt_number, paid_on
) VALUES
(1, '2026-05-01', 6500.00, 1500.00, 'UPI', 'Partial', 'RCPT-2026-0515', '2026-05-15 10:00:00'),
(2, '2026-05-01', 6400.00, 6400.00, 'Card', 'Paid', 'RCPT-2026-0511', '2026-05-11 13:20:00'),
(3, '2026-05-01', 5800.00, 3200.00, 'UPI', 'Partial', 'RCPT-2026-0507', '2026-05-07 11:40:00'),
(4, '2026-04-01', 6500.00, 6500.00, 'Bank Transfer', 'Paid', 'RCPT-2026-0414', '2026-04-14 16:05:00'),
(5, '2026-05-01', 6500.00, 0.00, 'Cash', 'Pending', NULL, NULL);

INSERT INTO mess_attendance (student_id, attendance_date, meal_type, attendance_status) VALUES
(1, '2026-05-15', 'Breakfast', 'Present'),
(1, '2026-05-15', 'Lunch', 'Present'),
(1, '2026-05-15', 'Dinner', 'Present'),
(2, '2026-05-15', 'Breakfast', 'Present'),
(2, '2026-05-15', 'Lunch', 'Present'),
(3, '2026-05-15', 'Breakfast', 'Absent'),
(4, '2026-05-15', 'Dinner', 'Present'),
(5, '2026-05-15', 'Lunch', 'Present');
