#ifndef MODELS_H
#define MODELS_H

typedef struct {
    int admin_id;
    char full_name[100];
    char email[120];
    char role[50];
} Admin;

typedef struct {
    int student_id;
    char enrollment_no[32];
    char full_name[100];
    char email[120];
    char phone[20];
    char course[100];
    char guardian_name[100];
    char guardian_phone[20];
    char gender[16];
    char check_in_date[11];
    char block_name[32];
    int room_id;
    char fee_status[16];
    char account_status[16];
    char password[64];
} Student;

typedef struct {
    int room_id;
    char room_number[16];
    char block_name[32];
    char room_type[32];
    int floor_no;
    int capacity;
    int current_occupancy;
    double monthly_fee;
    int warden_id;
} Room;

typedef struct {
    int complaint_id;
    int student_id;
    int resolved_by_admin_id;
    char complaint_code[24];
    char title[120];
    char category[40];
    char description[512];
    char priority[16];
    char status[20];
    char resolution_notes[512];
} Complaint;

typedef struct {
    int payment_id;
    int student_id;
    char billing_month[11];
    double amount_due;
    double amount_paid;
    char payment_method[20];
    char payment_status[16];
    char receipt_number[32];
} Payment;

typedef struct {
    int warden_id;
    char full_name[100];
    char email[120];
    char phone[20];
    char assigned_block[32];
    char shift_timing[16];
    char employment_status[16];
} Warden;

typedef struct {
    int attendance_id;
    int student_id;
    char attendance_date[11];
    char meal_type[16];
    char attendance_status[16];
} MessAttendance;

#endif
