#include <stdio.h>
#include <string.h>
#include <time.h>
#include <stdlib.h>
#include "config.h"
#include "complaint.h"
#include "database.h"
#include "utils.h"

int submit_complaint(MYSQL *conn, Complaint *complaint) {
    char complaint_code[24];
    char title[240];
    char category[80];
    char description[1024];
    char priority[40];
    char query[SQL_BUFFER_SIZE];

    if (complaint == NULL || complaint->student_id <= 0 || is_blank(complaint->title)) {
        fprintf(stderr, "Complaint validation failed.\n");
        return 0;
    }

    if (is_blank(complaint->complaint_code)) {
        snprintf(complaint_code, sizeof(complaint_code), "CMP-%05ld", (long) (time(NULL) % 100000));
    } else {
        copy_text(complaint_code, sizeof(complaint_code), complaint->complaint_code);
    }

    db_escape_string(conn, complaint->title, title, sizeof(title));
    db_escape_string(conn, complaint->category, category, sizeof(category));
    db_escape_string(conn, complaint->description, description, sizeof(description));
    db_escape_string(conn, complaint->priority, priority, sizeof(priority));

    snprintf(
        query,
        sizeof(query),
        "INSERT INTO complaints (complaint_code, student_id, title, category, description, priority, status) "
        "VALUES ('%s', %d, '%s', '%s', '%s', '%s', 'Open')",
        complaint_code,
        complaint->student_id,
        title,
        category,
        description,
        priority
    );

    return db_execute(conn, query);
}

int list_complaints(MYSQL *conn) {
    const char *query =
        "SELECT c.complaint_id, c.complaint_code, s.full_name, c.category, c.priority, c.status, c.title "
        "FROM complaints c "
        "INNER JOIN students s ON s.student_id = c.student_id "
        "ORDER BY c.created_at DESC";

    MYSQL_RES *result = db_query(conn, query);
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-12s %-22s %-16s %-10s %-14s %-24s\n", "ID", "Code", "Student", "Category", "Priority", "Status", "Title");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-4s %-12s %-22s %-16s %-10s %-14s %-24s\n", row[0], row[1], row[2], row[3], row[4], row[5], row[6]);
    }

    mysql_free_result(result);
    return 1;
}

int update_complaint_status(MYSQL *conn, int complaint_id, const char *new_status, const char *resolution_notes, int admin_id) {
    char status[64];
    char notes[1024];
    char query[SQL_BUFFER_SIZE];

    db_escape_string(conn, new_status, status, sizeof(status));
    db_escape_string(conn, resolution_notes, notes, sizeof(notes));

    snprintf(
        query,
        sizeof(query),
        "UPDATE complaints "
        "SET status = '%s', resolution_notes = '%s', resolved_by_admin_id = %d, "
        "resolved_at = CASE WHEN '%s' = 'Resolved' THEN NOW() ELSE resolved_at END "
        "WHERE complaint_id = %d",
        status,
        notes,
        admin_id,
        status,
        complaint_id
    );

    return db_execute(conn, query);
}

long count_pending_complaints(MYSQL *conn) {
    MYSQL_RES *result = db_query(conn, "SELECT COUNT(*) FROM complaints WHERE status IN ('Open', 'In Progress')");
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
