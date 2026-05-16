#ifndef MESS_H
#define MESS_H

#include <mysql.h>
#include "models.h"

int mark_mess_attendance(MYSQL *conn, const MessAttendance *attendance);
int list_mess_attendance_by_date(MYSQL *conn, const char *attendance_date);

#endif
