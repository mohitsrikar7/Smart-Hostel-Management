#ifndef COMPLAINT_H
#define COMPLAINT_H

#include <mysql.h>
#include "models.h"

int submit_complaint(MYSQL *conn, Complaint *complaint);
int list_complaints(MYSQL *conn);
int update_complaint_status(MYSQL *conn, int complaint_id, const char *new_status, const char *resolution_notes, int admin_id);
long count_pending_complaints(MYSQL *conn);

#endif
