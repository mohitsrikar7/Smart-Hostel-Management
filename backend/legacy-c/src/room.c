#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "config.h"
#include "room.h"
#include "database.h"
#include "utils.h"

static int fetch_room_details(MYSQL *conn, int room_id, int *capacity, int *occupancy, char *block_name, size_t block_size) {
    char query[256];
    MYSQL_RES *result;
    MYSQL_ROW row;

    snprintf(
        query,
        sizeof(query),
        "SELECT capacity, current_occupancy, block_name FROM rooms WHERE room_id = %d LIMIT 1",
        room_id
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

    *capacity = atoi(row[0]);
    *occupancy = atoi(row[1]);
    copy_text(block_name, block_size, row[2]);

    mysql_free_result(result);
    return 1;
}

static int fetch_student_room_id(MYSQL *conn, int student_id) {
    char query[256];
    MYSQL_RES *result;
    MYSQL_ROW row;
    int room_id = 0;

    snprintf(query, sizeof(query), "SELECT IFNULL(room_id, 0) FROM students WHERE student_id = %d LIMIT 1", student_id);
    result = db_query(conn, query);
    if (result == NULL) {
        return 0;
    }

    row = mysql_fetch_row(result);
    if (row != NULL) {
        room_id = atoi(row[0]);
    }

    mysql_free_result(result);
    return room_id;
}

int list_available_rooms(MYSQL *conn) {
    const char *query =
        "SELECT room_id, room_number, block_name, room_type, capacity, current_occupancy, monthly_fee "
        "FROM rooms "
        "WHERE current_occupancy < capacity "
        "ORDER BY block_name, room_number";

    MYSQL_RES *result = db_query(conn, query);
    MYSQL_ROW row;

    if (result == NULL) {
        return 0;
    }

    print_divider();
    printf("%-4s %-10s %-14s %-18s %-10s %-10s %-10s\n", "ID", "Room No", "Block", "Type", "Capacity", "Used", "Fee");
    print_divider();

    while ((row = mysql_fetch_row(result)) != NULL) {
        printf("%-4s %-10s %-14s %-18s %-10s %-10s %-10s\n", row[0], row[1], row[2], row[3], row[4], row[5], row[6]);
    }

    mysql_free_result(result);
    return 1;
}

int allocate_room(MYSQL *conn, int student_id, int room_id, const char *allocation_date) {
    int capacity = 0;
    int occupancy = 0;
    int current_room_id = 0;
    char block_name[32];
    char query[512];

    if (!fetch_room_details(conn, room_id, &capacity, &occupancy, block_name, sizeof(block_name))) {
        fprintf(stderr, "Room not found.\n");
        return 0;
    }

    if (occupancy >= capacity) {
        fprintf(stderr, "Room is already at full capacity.\n");
        return 0;
    }

    current_room_id = fetch_student_room_id(conn, student_id);

    if (!db_begin_transaction(conn)) {
        return 0;
    }

    if (current_room_id > 0 && current_room_id != room_id) {
        snprintf(
            query,
            sizeof(query),
            "UPDATE rooms SET current_occupancy = GREATEST(current_occupancy - 1, 0) WHERE room_id = %d",
            current_room_id
        );
        if (!db_execute(conn, query)) {
            db_rollback(conn);
            return 0;
        }
    }

    if (current_room_id != room_id) {
        snprintf(query, sizeof(query), "UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = %d", room_id);
        if (!db_execute(conn, query)) {
            db_rollback(conn);
            return 0;
        }
    }

    snprintf(
        query,
        sizeof(query),
        "UPDATE students SET room_id = %d, block_name = '%s', check_in_date = '%s', account_status = 'active' WHERE student_id = %d",
        room_id,
        block_name,
        allocation_date,
        student_id
    );

    if (!db_execute(conn, query)) {
        db_rollback(conn);
        return 0;
    }

    return db_commit(conn);
}

int refresh_room_occupancy(MYSQL *conn) {
    const char *query =
        "UPDATE rooms r "
        "SET r.current_occupancy = ("
        "   SELECT COUNT(*) "
        "   FROM students s "
        "   WHERE s.room_id = r.room_id AND s.account_status = 'active'"
        ")";

    return db_execute(conn, query);
}

long count_available_rooms(MYSQL *conn) {
    MYSQL_RES *result = db_query(conn, "SELECT COUNT(*) FROM rooms WHERE current_occupancy < capacity");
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

long count_occupied_rooms(MYSQL *conn) {
    MYSQL_RES *result = db_query(conn, "SELECT COUNT(*) FROM rooms WHERE current_occupancy > 0");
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
