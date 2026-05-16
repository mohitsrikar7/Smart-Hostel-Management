#ifndef DATABASE_H
#define DATABASE_H

#include <mysql.h>
#include <stddef.h>

MYSQL *db_connect(void);
void db_disconnect(MYSQL *conn);
int db_execute(MYSQL *conn, const char *query);
MYSQL_RES *db_query(MYSQL *conn, const char *query);
void db_print_error(MYSQL *conn, const char *context);
void db_escape_string(MYSQL *conn, const char *input, char *output, size_t output_size);
int db_begin_transaction(MYSQL *conn);
int db_commit(MYSQL *conn);
int db_rollback(MYSQL *conn);

#endif
