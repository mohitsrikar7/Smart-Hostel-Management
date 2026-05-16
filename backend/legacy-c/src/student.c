#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "config.h"
#include "student.h"
#include "database.h"
#include "utils.h"

int create_student(MYSQL *conn, const Student *student) {
    char enrollment_no[80];
    char full_name[220];
    char email[220];
    char phone[80];
    char course[220];
    char guardian_name[220];
    char guardian_phone[80];
    char gender[40];
    char check_in_date[32];
    char block_name[80];
    char fee_status[40];
    char account_status[40];
    char password[160];
    char query[SQL_BUFFER_SIZE];

    if (student == NULL || !is_valid_email(student->email) || !is_valid_phone(student->phone)) {
        fprintf(stderr, "Student validation failed. Check email and phone values.\n");
        return 0;
    }

    db_escape_string(conn, student->enrollment_no, enrollment_no, sizeof(enrollment_no));
    db_escape_string(conn, student->full_name, full_name, sizeof(full_name));
    db_escape_string(conn, student->email, email, sizeof(email));
    db_escape_string(conn, student->phone, phone, sizeof(phone));
    db_escape_string(conn, student->course, course, sizeof(course));
    db_escape_string(conn, student->guardian_name, guardian_name, sizeof(guardian_name));
    db_escape_string(conn, student->guardian_phone, guardian_phone, sizeof(guardian_phone));
    db_escape_string(conn, student->gender, gender, sizeof(gender));
    db_escape_string(conn, student->check_in_date, check_in_date, sizeof(check_in_date));
    db_escape_string(conn, student->block_name, block_name, sizeof(block_name));
    db_escape_string(conn, student->fee_status, fee_status, sizeof(fee_status));
    db_escape_string(conn, student->account_status, account_status, sizeof(account_status));
    db_escape_string(conn, student->password, password, sizeof(password));

    snprintf(
        query,
        sizeof(query),
        "INSERT INTO students "
        "(enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, gender, check_in_date, block_name, room_id, fee_status, account_status, password_hash) "
        "VALUES ('%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', %s, '%s', '%s', SHA2('%s', 256))",
        enrollment_no,
        full_name,
        email,
        phone,
        course,
        guardian_name,
        guardian_phone,
        gender,
        check_in_date,
        block_name,
        "NULL",
        fee_status,
        account_status,
        password
    );

    if (student->room_id > 0) {
        snprintf(
            query,
            sizeof(query),
            "INSERT INTO students "
            "(enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, gender, check_in_date, block_name, room_id, fee_status, account_status, password_hash) "
            "VALUES ('%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', '%s', %d, '%s', '%s', SHA2('%s', 256))",
            enrollment_no,
            full_name,
            email,
            phone,
            course,
            guardian_name,
            guardian_phone,
            gender,
            check_in_date,
            block_name,
            student->room_id,
            fee_status,
            account_status,
            password
        );
    }

    return db_execute(conn, query);
}

int list_students(MYSQL *conn) {
    const char *query =
        "SELECT s.student_id, s.enrollment_no, s.full_name, IFNULL(r.room_number, 'Unassigned'), "
        "s.block_name, s.fee_status, s.account_status "
        "FROM students s "
        "LEFT JOIN rooms r ON r.room_id = s.room_id "
        "ORDER BY s.student_id DESC";

    MYSQL_RES *result = db_query(conn, query);
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-14s %-24s %-12s %-14s %-10s %-10s\n", "ID", "Enroll No", "Student Name", "Room", "Block", "Fee", "Status");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf(
            "%-4s %-14s %-24s %-12s %-14s %-10s %-10s\n",
            row[0], row[1], row[2], row[3], row[4], row[5], row[6]
        );
    }

    mysql_free_result(result);
    return 1;
}

int update_student_status(MYSQL *conn, int student_id, const char *new_status) {
    char escaped_status[40];
    char query[256];

    db_escape_string(conn, new_status, escaped_status, sizeof(escaped_status));
    snprintf(query, sizeof(query), "UPDATE students SET account_status = '%s' WHERE student_id = %d", escaped_status, student_id);
    return db_execute(conn, query);
}

int delete_student(MYSQL *conn, int student_id) {
    char query[128];
    snprintf(query, sizeof(query), "DELETE FROM students WHERE student_id = %d", student_id);
    return db_execute(conn, query);
}

int fetch_student_by_id(MYSQL *conn, int student_id, Student *student_out) {
    char query[256];
    MYSQL_RES *result;
    MYSQL_ROW row;

    if (student_out == NULL) {
        return 0;
    }

    snprintf(
        query,
        sizeof(query),
        "SELECT student_id, enrollment_no, full_name, email, phone, course, guardian_name, guardian_phone, "
        "gender, DATE_FORMAT(check_in_date, '%%Y-%%m-%%d'), block_name, IFNULL(room_id, 0), fee_status, account_status "
        "FROM students WHERE student_id = %d LIMIT 1",
        student_id
    );

    result = db_query(conn, query);
    if (result == NULL) {
        return 0;
    }

    row = mysql_fetch_row(result);
    if (row == NULL) {
        mysql_free_result(result);
        return 0;
    }

    student_out->student_id = atoi(row[0]);
    student_out->room_id = atoi(row[11]);
    copy_text(student_out->enrollment_no, sizeof(student_out->enrollment_no), row[1]);
    copy_text(student_out->full_name, sizeof(student_out->full_name), row[2]);
    copy_text(student_out->email, sizeof(student_out->email), row[3]);
    copy_text(student_out->phone, sizeof(student_out->phone), row[4]);
    copy_text(student_out->course, sizeof(student_out->course), row[5]);
    copy_text(student_out->guardian_name, sizeof(student_out->guardian_name), row[6]);
    copy_text(student_out->guardian_phone, sizeof(student_out->guardian_phone), row[7]);
    copy_text(student_out->gender, sizeof(student_out->gender), row[8]);
    copy_text(student_out->check_in_date, sizeof(student_out->check_in_date), row[9]);
    copy_text(student_out->block_name, sizeof(student_out->block_name), row[10]);
    copy_text(student_out->fee_status, sizeof(student_out->fee_status), row[12]);
    copy_text(student_out->account_status, sizeof(student_out->account_status), row[13]);

    mysql_free_result(result);
    return 1;
}

long count_total_students(MYSQL *conn) {
    MYSQL_RES *result = db_query(conn, "SELECT COUNT(*) FROM students WHERE account_status IN ('active', 'pending')");
    MYSQL_ROW row;
    long count = 0;

    if (result == NULL) {
        return 0;
    }

    row = mysql_fetch_row(result);
    if (row != NULL) {
        count = atol(row[0]);
    }

    mysql_free_result(result);
    return count;
}
