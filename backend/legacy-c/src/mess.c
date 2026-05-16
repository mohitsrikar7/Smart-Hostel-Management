#include <stdio.h>
#include <string.h>
#include "config.h"
#include "mess.h"
#include "database.h"
#include "utils.h"

int mark_mess_attendance(MYSQL *conn, const MessAttendance *attendance) {
    char meal_type[40];
    char attendance_status[40];
    char query[SQL_BUFFER_SIZE];

    if (attendance == NULL || attendance->student_id <= 0) {
        fprintf(stderr, "Mess attendance validation failed.\n");
        return 0;
    }

    db_escape_string(conn, attendance->meal_type, meal_type, sizeof(meal_type));
    db_escape_string(conn, attendance->attendance_status, attendance_status, sizeof(attendance_status));

    snprintf(
        query,
        sizeof(query),
        "INSERT INTO mess_attendance (student_id, attendance_date, meal_type, attendance_status) "
        "VALUES (%d, '%s', '%s', '%s') "
        "ON DUPLICATE KEY UPDATE attendance_status = VALUES(attendance_status), marked_at = NOW()",
        attendance->student_id,
        attendance->attendance_date,
        meal_type,
        attendance_status
    );

    return db_execute(conn, query);
}

int list_mess_attendance_by_date(MYSQL *conn, const char *attendance_date) {
    char query[256];
    MYSQL_RES *result;
    MYSQL_ROW row;

    snprintf(
        query,
        sizeof(query),
        "SELECT m.attendance_id, s.full_name, m.meal_type, m.attendance_status "
        "FROM mess_attendance m "
        "INNER JOIN students s ON s.student_id = m.student_id "
        "WHERE m.attendance_date = '%s' "
        "ORDER BY m.meal_type, s.full_name",
        attendance_date
    );

    result = db_query(conn, query);
    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-22s %-12s %-10s\n", "ID", "Student", "Meal", "Status");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-4s %-22s %-12s %-10s\n", row[0], row[1], row[2], row[3]);
    }

    mysql_free_result(result);
    return 1;
}
