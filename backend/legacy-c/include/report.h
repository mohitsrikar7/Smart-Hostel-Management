#ifndef REPORT_H
#define REPORT_H

#include <mysql.h>

int print_dashboard_summary(MYSQL *conn);
int print_room_utilization_summary(MYSQL *conn);
int print_fee_collection_summary(MYSQL *conn);
int print_complaint_statistics(MYSQL *conn);

#endif
