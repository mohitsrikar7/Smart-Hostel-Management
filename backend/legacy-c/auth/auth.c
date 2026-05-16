#include <stdio.h>
#include <string.h>
#include "auth.h"
#include "database.h"
#include "utils.h"

static int update_admin_last_login(MYSQL *conn, int admin_id) {
    char query[128];
    snprintf(query, sizeof(query), "UPDATE admins SET last_login = NOW() WHERE admin_id = %d", admin_id);
    return db_execute(conn, query);
}

int admin_login(MYSQL *conn, const char *email, const char *password, Admin *admin_out) {
    const char *sql =
        "SELECT admin_id, full_name, email, role "
        "FROM admins "
        "WHERE email = ? AND password_hash = SHA2(?, 256) "
        "LIMIT 1";

    MYSQL_STMT *stmt = NULL;
    MYSQL_BIND params[2];
    MYSQL_BIND results[4];
    unsigned long email_length = (unsigned long) strlen(email);
    unsigned long password_length = (unsigned long) strlen(password);
    unsigned long full_name_length = 0;
    unsigned long db_email_length = 0;
    unsigned long role_length = 0;
    int admin_id = 0;
    char full_name[100];
    char db_email[120];
    char role[50];
    int fetch_status;

    stmt = mysql_stmt_init(conn);
    if (stmt == NULL) {
        fprintf(stderr, "Failed to initialize statement for admin login.\n");
        return 0;
    }

    if (mysql_stmt_prepare(stmt, sql, (unsigned long) strlen(sql)) != 0) {
        fprintf(stderr, "Admin login prepare failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    memset(params, 0, sizeof(params));
    params[0].buffer_type = MYSQL_TYPE_STRING;
    params[0].buffer = (char *) email;
    params[0].buffer_length = email_length;
    params[0].length = &email_length;

    params[1].buffer_type = MYSQL_TYPE_STRING;
    params[1].buffer = (char *) password;
    params[1].buffer_length = password_length;
    params[1].length = &password_length;

    if (mysql_stmt_bind_param(stmt, params) != 0 || mysql_stmt_execute(stmt) != 0) {
        fprintf(stderr, "Admin login execution failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    memset(results, 0, sizeof(results));
    memset(full_name, 0, sizeof(full_name));
    memset(db_email, 0, sizeof(db_email));
    memset(role, 0, sizeof(role));

    results[0].buffer_type = MYSQL_TYPE_LONG;
    results[0].buffer = &admin_id;
    results[1].buffer_type = MYSQL_TYPE_STRING;
    results[1].buffer = full_name;
    results[1].buffer_length = sizeof(full_name);
    results[1].length = &full_name_length;
    results[2].buffer_type = MYSQL_TYPE_STRING;
    results[2].buffer = db_email;
    results[2].buffer_length = sizeof(db_email);
    results[2].length = &db_email_length;
    results[3].buffer_type = MYSQL_TYPE_STRING;
    results[3].buffer = role;
    results[3].buffer_length = sizeof(role);
    results[3].length = &role_length;

    if (mysql_stmt_bind_result(stmt, results) != 0 || mysql_stmt_store_result(stmt) != 0) {
        fprintf(stderr, "Admin login fetch binding failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    fetch_status = mysql_stmt_fetch(stmt);
    if (fetch_status != 0 && fetch_status != MYSQL_DATA_TRUNCATED) {
        mysql_stmt_close(stmt);
        return 0;
    }

    if (admin_out != NULL) {
        admin_out->admin_id = admin_id;
        copy_text(admin_out->full_name, sizeof(admin_out->full_name), full_name);
        copy_text(admin_out->email, sizeof(admin_out->email), db_email);
        copy_text(admin_out->role, sizeof(admin_out->role), role);
    }

    mysql_stmt_close(stmt);
    update_admin_last_login(conn, admin_id);
    return 1;
}

int student_login(MYSQL *conn, const char *enrollment_no, const char *password, Student *student_out) {
    const char *sql =
        "SELECT student_id, enrollment_no, full_name, email, block_name, fee_status, account_status, IFNULL(room_id, 0) "
        "FROM students "
        "WHERE enrollment_no = ? AND password_hash = SHA2(?, 256) "
        "LIMIT 1";

    MYSQL_STMT *stmt = NULL;
    MYSQL_BIND params[2];
    MYSQL_BIND results[8];
    unsigned long enrollment_length = (unsigned long) strlen(enrollment_no);
    unsigned long password_length = (unsigned long) strlen(password);
    unsigned long enrollment_out_length = 0;
    unsigned long full_name_length = 0;
    unsigned long email_length = 0;
    unsigned long block_length = 0;
    unsigned long fee_length = 0;
    unsigned long status_length = 0;
    int student_id = 0;
    int room_id = 0;
    char enrollment_value[32];
    char full_name[100];
    char email[120];
    char block_name[32];
    char fee_status[16];
    char account_status[16];
    int fetch_status;

    stmt = mysql_stmt_init(conn);
    if (stmt == NULL) {
        fprintf(stderr, "Failed to initialize statement for student login.\n");
        return 0;
    }

    if (mysql_stmt_prepare(stmt, sql, (unsigned long) strlen(sql)) != 0) {
        fprintf(stderr, "Student login prepare failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    memset(params, 0, sizeof(params));
    params[0].buffer_type = MYSQL_TYPE_STRING;
    params[0].buffer = (char *) enrollment_no;
    params[0].buffer_length = enrollment_length;
    params[0].length = &enrollment_length;

    params[1].buffer_type = MYSQL_TYPE_STRING;
    params[1].buffer = (char *) password;
    params[1].buffer_length = password_length;
    params[1].length = &password_length;

    if (mysql_stmt_bind_param(stmt, params) != 0 || mysql_stmt_execute(stmt) != 0) {
        fprintf(stderr, "Student login execution failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    memset(results, 0, sizeof(results));
    memset(enrollment_value, 0, sizeof(enrollment_value));
    memset(full_name, 0, sizeof(full_name));
    memset(email, 0, sizeof(email));
    memset(block_name, 0, sizeof(block_name));
    memset(fee_status, 0, sizeof(fee_status));
    memset(account_status, 0, sizeof(account_status));

    results[0].buffer_type = MYSQL_TYPE_LONG;
    results[0].buffer = &student_id;
    results[1].buffer_type = MYSQL_TYPE_STRING;
    results[1].buffer = enrollment_value;
    results[1].buffer_length = sizeof(enrollment_value);
    results[1].length = &enrollment_out_length;
    results[2].buffer_type = MYSQL_TYPE_STRING;
    results[2].buffer = full_name;
    results[2].buffer_length = sizeof(full_name);
    results[2].length = &full_name_length;
    results[3].buffer_type = MYSQL_TYPE_STRING;
    results[3].buffer = email;
    results[3].buffer_length = sizeof(email);
    results[3].length = &email_length;
    results[4].buffer_type = MYSQL_TYPE_STRING;
    results[4].buffer = block_name;
    results[4].buffer_length = sizeof(block_name);
    results[4].length = &block_length;
    results[5].buffer_type = MYSQL_TYPE_STRING;
    results[5].buffer = fee_status;
    results[5].buffer_length = sizeof(fee_status);
    results[5].length = &fee_length;
    results[6].buffer_type = MYSQL_TYPE_STRING;
    results[6].buffer = account_status;
    results[6].buffer_length = sizeof(account_status);
    results[6].length = &status_length;
    results[7].buffer_type = MYSQL_TYPE_LONG;
    results[7].buffer = &room_id;

    if (mysql_stmt_bind_result(stmt, results) != 0 || mysql_stmt_store_result(stmt) != 0) {
        fprintf(stderr, "Student login fetch binding failed: %s\n", mysql_stmt_error(stmt));
        mysql_stmt_close(stmt);
        return 0;
    }

    fetch_status = mysql_stmt_fetch(stmt);
    if (fetch_status != 0 && fetch_status != MYSQL_DATA_TRUNCATED) {
        mysql_stmt_close(stmt);
        return 0;
    }

    if (student_out != NULL) {
        student_out->student_id = student_id;
        student_out->room_id = room_id;
        copy_text(student_out->enrollment_no, sizeof(student_out->enrollment_no), enrollment_value);
        copy_text(student_out->full_name, sizeof(student_out->full_name), full_name);
        copy_text(student_out->email, sizeof(student_out->email), email);
        copy_text(student_out->block_name, sizeof(student_out->block_name), block_name);
        copy_text(student_out->fee_status, sizeof(student_out->fee_status), fee_status);
        copy_text(student_out->account_status, sizeof(student_out->account_status), account_status);
    }

    mysql_stmt_close(stmt);
    return 1;
}
