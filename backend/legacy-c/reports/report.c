#include <stdio.h>
#include <stdlib.h>
#include "report.h"
#include "student.h"
#include "room.h"
#include "complaint.h"
#include "payment.h"
#include "database.h"
#include "utils.h"

static void print_key_value(const char *label, long value) {
    printf("%-24s : %ld\n", label, value);
}

static int print_query_results(MYSQL *conn, const char *query, const char *header) {
    MYSQL_RES *result = db_query(conn, query);
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    printf("%s\n", header);
    print_divider();
    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-18s %s\n", row[0], row[1]);
    }
    mysql_free_result(result);
    return 1;
}

int print_dashboard_summary(MYSQL *conn) {
    print_divider();
    printf("HOSTEL DASHBOARD SUMMARY\n");
    print_divider();
    print_key_value("Total Students", count_total_students(conn));
    print_key_value("Available Rooms", count_available_rooms(conn));
    print_key_value("Occupied Rooms", count_occupied_rooms(conn));
    print_key_value("Pending Complaints", count_pending_complaints(conn));
    print_key_value("Students With Dues", count_students_with_dues(conn));
    return 1;
}

int print_room_utilization_summary(MYSQL *conn) {
    return print_query_results(
        conn,
        "SELECT block_name, CONCAT(SUM(current_occupancy), '/', SUM(capacity)) FROM rooms GROUP BY block_name ORDER BY block_name",
        "ROOM UTILIZATION BY BLOCK"
    );
}

int print_fee_collection_summary(MYSQL *conn) {
    return print_query_results(
        conn,
        "SELECT DATE_FORMAT(billing_month, '%b %Y') AS billing_cycle, CONCAT('Due: ', ROUND(SUM(amount_due), 2), ' | Paid: ', ROUND(SUM(amount_paid), 2)) "
        "FROM payments GROUP BY billing_month ORDER BY billing_month DESC",
        "FEE COLLECTION SUMMARY"
    );
}

int print_complaint_statistics(MYSQL *conn) {
    return print_query_results(
        conn,
        "SELECT status, COUNT(*) FROM complaints GROUP BY status ORDER BY FIELD(status, 'Open', 'In Progress', 'Resolved', 'Closed')",
        "COMPLAINT STATISTICS"
    );
}
