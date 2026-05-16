#ifndef ROOM_H
#define ROOM_H

#include <mysql.h>

int list_available_rooms(MYSQL *conn);
int allocate_room(MYSQL *conn, int student_id, int room_id, const char *allocation_date);
int refresh_room_occupancy(MYSQL *conn);
long count_available_rooms(MYSQL *conn);
long count_occupied_rooms(MYSQL *conn);

#endif
