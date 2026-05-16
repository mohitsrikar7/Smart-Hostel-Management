#ifndef PAYMENT_H
#define PAYMENT_H

#include <mysql.h>
#include "models.h"

int record_payment(MYSQL *conn, Payment *payment);
int list_fee_status(MYSQL *conn);
int export_payment_receipt(MYSQL *conn, int payment_id, const char *output_path);
long count_students_with_dues(MYSQL *conn);

#endif
