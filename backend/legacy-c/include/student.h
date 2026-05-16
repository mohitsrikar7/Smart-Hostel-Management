#ifndef STUDENT_H
#define STUDENT_H

#include <mysql.h>
#include "models.h"

int create_student(MYSQL *conn, const Student *student);
int list_students(MYSQL *conn);
int update_student_status(MYSQL *conn, int student_id, const char *new_status);
int delete_student(MYSQL *conn, int student_id);
int fetch_student_by_id(MYSQL *conn, int student_id, Student *student_out);
long count_total_students(MYSQL *conn);

#endif
