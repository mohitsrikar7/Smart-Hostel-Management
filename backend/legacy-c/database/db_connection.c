#include <stdio.h>
#include <string.h>
#include "config.h"
#include "database.h"

static int mysql_library_ready = 0;

MYSQL *db_connect(void) {
    MYSQL *conn;

    if (!mysql_library_ready) {
        if (mysql_library_init(0, NULL, NULL) != 0) {
            fprintf(stderr, "mysql_library_init() failed.\n");
            return NULL;
        }
        mysql_library_ready = 1;
    }

    conn = mysql_init(NULL);

    if (conn == NULL) {
        fprintf(stderr, "mysql_init() failed.\n");
        return NULL;
    }

    mysql_options(conn, MYSQL_SET_CHARSET_NAME, "utf8mb4");

    if (mysql_real_connect(conn, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT, NULL, 0) == NULL) {
        db_print_error(conn, "Unable to connect to MySQL");
        mysql_close(conn);
        return NULL;
    }

    return conn;
}

void db_disconnect(MYSQL *conn) {
    if (conn != NULL) {
        mysql_close(conn);
    }

    if (mysql_library_ready) {
        mysql_library_end();
        mysql_library_ready = 0;
    }
}

int db_execute(MYSQL *conn, const char *query) {
    if (conn == NULL) {
        fprintf(stderr, "[Database Error] Cannot execute query because the connection handle is NULL.\n");
        return 0;
    }

    if (query == NULL || *query == '\0') {
        fprintf(stderr, "[Database Error] Query string is empty.\n");
        return 0;
    }

    if (mysql_query(conn, query) != 0) {
        db_print_error(conn, query);
        return 0;
    }

    return 1;
}

MYSQL_RES *db_query(MYSQL *conn, const char *query) {
    if (conn == NULL) {
        fprintf(stderr, "[Database Error] Cannot run SELECT because the connection handle is NULL.\n");
        return NULL;
    }

    if (query == NULL || *query == '\0') {
        fprintf(stderr, "[Database Error] Query string is empty.\n");
        return NULL;
    }

    if (mysql_query(conn, query) != 0) {
        db_print_error(conn, query);
        return NULL;
    }

    return mysql_store_result(conn);
}

void db_print_error(MYSQL *conn, const char *context) {
    const char *scope = context != NULL ? context : "Unknown database operation";
    const char *message = conn != NULL ? mysql_error(conn) : "No active MySQL connection handle.";

    fprintf(stderr, "\n[Database Error] %s\nMySQL says: %s\n", scope, message);
}

void db_escape_string(MYSQL *conn, const char *input, char *output, size_t output_size) {
    if (output_size == 0) {
        return;
    }

    if (input == NULL) {
        output[0] = '\0';
        return;
    }

    if (conn == NULL) {
        snprintf(output, output_size, "%s", input);
        return;
    }

    mysql_real_escape_string(conn, output, input, (unsigned long) strlen(input));
    output[output_size - 1] = '\0';
}

int db_begin_transaction(MYSQL *conn) {
    return db_execute(conn, "START TRANSACTION");
}

int db_commit(MYSQL *conn) {
    return db_execute(conn, "COMMIT");
}

int db_rollback(MYSQL *conn) {
    return db_execute(conn, "ROLLBACK");
}
