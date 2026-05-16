#include <stdio.h>
#include <string.h>
#include "config.h"
#include "warden.h"
#include "database.h"
#include "utils.h"

int create_warden(MYSQL *conn, const Warden *warden) {
    char full_name[220];
    char email[220];
    char phone[80];
    char assigned_block[80];
    char shift_timing[40];
    char employment_status[40];
    char query[SQL_BUFFER_SIZE];

    if (warden == NULL || !is_valid_email(warden->email) || !is_valid_phone(warden->phone)) {
        fprintf(stderr, "Warden validation failed.\n");
        return 0;
    }

    db_escape_string(conn, warden->full_name, full_name, sizeof(full_name));
    db_escape_string(conn, warden->email, email, sizeof(email));
    db_escape_string(conn, warden->phone, phone, sizeof(phone));
    db_escape_string(conn, warden->assigned_block, assigned_block, sizeof(assigned_block));
    db_escape_string(conn, warden->shift_timing, shift_timing, sizeof(shift_timing));
    db_escape_string(conn, warden->employment_status, employment_status, sizeof(employment_status));

    snprintf(
        query,
        sizeof(query),
        "INSERT INTO wardens (full_name, email, phone, assigned_block, shift_timing, employment_status) "
        "VALUES ('%s', '%s', '%s', '%s', '%s', '%s')",
        full_name,
        email,
        phone,
        assigned_block,
        shift_timing,
        employment_status
    );

    return db_execute(conn, query);
}

int list_wardens(MYSQL *conn) {
    MYSQL_RES *result = db_query(
        conn,
        "SELECT warden_id, full_name, assigned_block, shift_timing, phone, employment_status "
        "FROM wardens ORDER BY assigned_block, full_name"
    );
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-22s %-14s %-10s %-16s %-10s\n", "ID", "Warden", "Block", "Shift", "Phone", "Status");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-4s %-22s %-14s %-10s %-16s %-10s\n", row[0], row[1], row[2], row[3], row[4], row[5]);
    }

    mysql_free_result(result);
    return 1;
}

int deactivate_warden(MYSQL *conn, int warden_id) {
    char query[128];
    snprintf(query, sizeof(query), "UPDATE wardens SET employment_status = 'Inactive' WHERE warden_id = %d", warden_id);
    return db_execute(conn, query);
}
