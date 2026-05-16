#ifndef AUTH_H
#define AUTH_H

#include <mysql.h>
#include "models.h"

int admin_login(MYSQL *conn, const char *email, const char *password, Admin *admin_out);
int student_login(MYSQL *conn, const char *enrollment_no, const char *password, Student *student_out);

#endif
