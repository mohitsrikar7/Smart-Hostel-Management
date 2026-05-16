USE smart_hostel_db;

-- CREATE: add a new student
INSERT INTO students (
    enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, gender,
    check_in_date, block_name, room_id, fee_status, account_status, password_hash
) VALUES (
    'SHM-2026-099',
    'Neha Tiwari',
    'neha.tiwari@example.com',
    '+91 9911011021',
    'BCA',
    'Madan Tiwari',
    '+91 9911011022',
    'Female',
    '2026-05-15',
    'West Block',
    NULL,
    'Pending',
    'pending',
    SHA2('Student@123', 256)
);

-- READ: get active students with room numbers
SELECT
    s.student_id,
    s.enrollment_no,
    s.full_name,
    s.block_name,
    IFNULL(r.room_number, 'Unassigned') AS room_number,
    s.fee_status
FROM students s
LEFT JOIN rooms r ON r.room_id = s.room_id
WHERE s.account_status = 'active'
ORDER BY s.full_name;

-- UPDATE: assign a room to a student
UPDATE students
SET room_id = 8,
    block_name = 'West Block',
    check_in_date = '2026-05-15',
    account_status = 'active'
WHERE student_id = 3;

UPDATE rooms
SET current_occupancy = current_occupancy + 1
WHERE room_id = 8
  AND current_occupancy < capacity;

-- DELETE: remove a pending student with no transaction history
DELETE FROM students
WHERE student_id = 99;

-- CREATE: submit complaint
INSERT INTO complaints (complaint_code, student_id, title, category, description, priority, status)
VALUES ('CMP-1099', 1, 'Fan not working', 'Electrical', 'Ceiling fan stopped working last night.', 'High', 'Open');

-- UPDATE: resolve complaint
UPDATE complaints
SET status = 'Resolved',
    resolution_notes = 'Electrician replaced the capacitor.',
    resolved_by_admin_id = 3,
    resolved_at = NOW()
WHERE complaint_id = 1;

-- CREATE OR UPDATE: record payment for a billing month
INSERT INTO payments (
    student_id, billing_month, amount_due, amount_paid, payment_method, payment_status, receipt_number, paid_on
) VALUES (
    1, '2026-06-01', 6500.00, 6500.00, 'UPI', 'Paid', 'RCPT-2026-0601', NOW()
)
ON DUPLICATE KEY UPDATE
    amount_paid = VALUES(amount_paid),
    payment_status = VALUES(payment_status),
    receipt_number = VALUES(receipt_number),
    paid_on = VALUES(paid_on);

-- REPORT: room utilization by block
SELECT
    block_name,
    SUM(current_occupancy) AS total_occupied_beds,
    SUM(capacity) AS total_capacity,
    ROUND((SUM(current_occupancy) / SUM(capacity)) * 100, 2) AS utilization_percent
FROM rooms
GROUP BY block_name;

-- REPORT: complaint counts by status
SELECT status, COUNT(*) AS total
FROM complaints
GROUP BY status;

-- REPORT: monthly fee collection summary
SELECT
    DATE_FORMAT(billing_month, '%b %Y') AS billing_cycle,
    SUM(amount_due) AS total_due,
    SUM(amount_paid) AS total_paid,
    SUM(balance_after_payment) AS total_balance
FROM payments
GROUP BY billing_month
ORDER BY billing_month DESC;
