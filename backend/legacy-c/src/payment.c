#include <stdio.h>
#include <string.h>
#include <time.h>
#include <stdlib.h>
#include "config.h"
#include "payment.h"
#include "database.h"
#include "utils.h"

int record_payment(MYSQL *conn, Payment *payment) {
    char payment_method[60];
    char payment_status[40];
    char receipt_number[64];
    char query[SQL_BUFFER_SIZE];

    if (payment == NULL || payment->student_id <= 0 || payment->amount_due < 0 || payment->amount_paid < 0) {
        fprintf(stderr, "Payment validation failed.\n");
        return 0;
    }

    if (payment->amount_paid >= payment->amount_due) {
        copy_text(payment_status, sizeof(payment_status), "Paid");
    } else if (payment->amount_paid == 0) {
        copy_text(payment_status, sizeof(payment_status), "Pending");
    } else {
        copy_text(payment_status, sizeof(payment_status), "Partial");
    }

    if (is_blank(payment->receipt_number)) {
        snprintf(receipt_number, sizeof(receipt_number), "RCPT-%d-%05ld", payment->student_id, (long) (time(NULL) % 100000));
    } else {
        copy_text(receipt_number, sizeof(receipt_number), payment->receipt_number);
    }

    db_escape_string(conn, payment->payment_method, payment_method, sizeof(payment_method));

    snprintf(
        query,
        sizeof(query),
        "INSERT INTO payments "
        "(student_id, billing_month, amount_due, amount_paid, payment_method, payment_status, receipt_number, paid_on) "
        "VALUES (%d, '%s', %.2f, %.2f, '%s', '%s', '%s', NOW()) "
        "ON DUPLICATE KEY UPDATE "
        "amount_due = VALUES(amount_due), "
        "amount_paid = VALUES(amount_paid), "
        "payment_method = VALUES(payment_method), "
        "payment_status = VALUES(payment_status), "
        "receipt_number = VALUES(receipt_number), "
        "paid_on = VALUES(paid_on)",
        payment->student_id,
        payment->billing_month,
        payment->amount_due,
        payment->amount_paid,
        payment_method,
        payment_status,
        receipt_number
    );

    return db_execute(conn, query);
}

int list_fee_status(MYSQL *conn) {
    const char *query =
        "SELECT p.payment_id, s.full_name, DATE_FORMAT(p.billing_month, '%b %Y'), p.amount_due, p.amount_paid, p.payment_status, IFNULL(p.receipt_number, 'Pending') "
        "FROM payments p "
        "INNER JOIN students s ON s.student_id = p.student_id "
        "ORDER BY p.billing_month DESC, s.full_name";

    MYSQL_RES *result = db_query(conn, query);
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-22s %-12s %-12s %-12s %-10s %-18s\n", "ID", "Student", "Month", "Due", "Paid", "Status", "Receipt");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-4s %-22s %-12s %-12s %-12s %-10s %-18s\n", row[0], row[1], row[2], row[3], row[4], row[5], row[6]);
    }

    mysql_free_result(result);
    return 1;
}

int export_payment_receipt(MYSQL *conn, int payment_id, const char *output_path) {
    char query[256];
    MYSQL_RES *result;
    MYSQL_ROW row;
    FILE *file;

    snprintf(
        query,
        sizeof(query),
        "SELECT p.receipt_number, s.full_name, s.enrollment_no, DATE_FORMAT(p.billing_month, '%%M %%Y'), "
        "p.amount_due, p.amount_paid, (p.amount_due - p.amount_paid), p.payment_method, DATE_FORMAT(p.paid_on, '%%d %%b %%Y %%H:%%i') "
        "FROM payments p "
        "INNER JOIN students s ON s.student_id = p.student_id "
        "WHERE p.payment_id = %d LIMIT 1",
        payment_id
    );

    result = db_query(conn, query);
    if (result == NULL) {
        return 0;
    }

    row = mysql_fetch_row(result);
    if (row == NULL) {
        fprintf(stderr, "Payment receipt source record not found.\n");
        mysql_free_result(result);
        return 0;
    }

    file = fopen(output_path, "w");
    if (file == NULL) {
        fprintf(stderr, "Unable to create receipt file at %s\n", output_path);
        mysql_free_result(result);
        return 0;
    }

    fprintf(file, "SMART HOSTEL MANAGEMENT SYSTEM\n");
    fprintf(file, "----------------------------------------\n");
    fprintf(file, "Receipt No   : %s\n", row[0]);
    fprintf(file, "Student Name : %s\n", row[1]);
    fprintf(file, "Enrollment   : %s\n", row[2]);
    fprintf(file, "Billing Month: %s\n", row[3]);
    fprintf(file, "Amount Due   : %s\n", row[4]);
    fprintf(file, "Amount Paid  : %s\n", row[5]);
    fprintf(file, "Balance      : %s\n", row[6]);
    fprintf(file, "Method       : %s\n", row[7]);
    fprintf(file, "Paid On      : %s\n", row[8] ? row[8] : "Pending");
    fprintf(file, "----------------------------------------\n");

    fclose(file);
    mysql_free_result(result);
    return 1;
}

long count_students_with_dues(MYSQL *conn) {
    MYSQL_RES *result = db_query(
        conn,
        "SELECT COUNT(*) FROM payments WHERE payment_status IN ('Pending', 'Partial')"
    );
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
