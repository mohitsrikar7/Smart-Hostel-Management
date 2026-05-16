#ifndef WARDEN_H
#define WARDEN_H

#include <mysql.h>
#include "models.h"

int create_warden(MYSQL *conn, const Warden *warden);
int list_wardens(MYSQL *conn);
int deactivate_warden(MYSQL *conn, int warden_id);

#endif
