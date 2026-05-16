#include <stdio.h>
#include <string.h>
#include "database.h"
#include "auth.h"
#include "student.h"
#include "room.h"
#include "complaint.h"
#include "payment.h"
#include "warden.h"
#include "mess.h"
#include "report.h"
#include "utils.h"

static void run_admin_menu(MYSQL *conn, const Admin *admin);
static void run_student_menu(MYSQL *conn, const Student *student);
static void handle_add_student(MYSQL *conn);
static void handle_submit_complaint(MYSQL *conn, int student_id);
static void handle_update_complaint(MYSQL *conn, int admin_id);
static void handle_record_payment(MYSQL *conn);
static void handle_export_receipt(MYSQL *conn);
static void handle_allocate_room(MYSQL *conn);
static void handle_mark_mess_attendance(MYSQL *conn);
static void handle_add_warden(MYSQL *conn);

int main(void) {
    MYSQL *conn;
    int choice;

    print_banner();
    conn = db_connect();

    if (conn == NULL) {
        fprintf(stderr, "Cannot continue without a database connection.\n");
        return 1;
    }

    printf("Connected to MySQL successfully.\n");

    do {
        char email[120];
        char password[64];
        char enrollment_no[32];
        Admin admin_session;
        Student student_session;

        print_divider();
        printf("1. Admin Login\n");
        printf("2. Student Login\n");
        printf("0. Exit\n");
        choice = prompt_int("Choose an option: ");

        switch (choice) {
            case 1:
                prompt_string("Admin Email: ", email, sizeof(email));
                prompt_string("Password: ", password, sizeof(password));

                if (admin_login(conn, email, password, &admin_session)) {
                    printf("Welcome, %s (%s)\n", admin_session.full_name, admin_session.role);
                    run_admin_menu(conn, &admin_session);
                } else {
                    printf("Invalid admin credentials.\n");
                }
                break;

            case 2:
                prompt_string("Enrollment No: ", enrollment_no, sizeof(enrollment_no));
                prompt_string("Password: ", password, sizeof(password));

                if (student_login(conn, enrollment_no, password, &student_session)) {
                    printf("Welcome, %s\n", student_session.full_name);
                    run_student_menu(conn, &student_session);
                } else {
                    printf("Invalid student credentials.\n");
                }
                break;

            case 0:
                printf("Exiting Smart Hostel backend.\n");
                break;

            default:
                printf("Please choose a valid option.\n");
                break;
        }
    } while (choice != 0);

    db_disconnect(conn);
    return 0;
}

static void run_admin_menu(MYSQL *conn, const Admin *admin) {
    int choice;

    (void) admin;

    do {
        print_divider();
        printf("ADMIN MENU\n");
        print_divider();
        printf("1. Dashboard Summary\n");
        printf("2. Add Student\n");
        printf("3. List Students\n");
        printf("4. Allocate Room\n");
        printf("5. List Available Rooms\n");
        printf("6. List Complaints\n");
        printf("7. Update Complaint Status\n");
        printf("8. Record Payment\n");
        printf("9. Export Receipt\n");
        printf("10. Mark Mess Attendance\n");
        printf("11. Add Warden\n");
        printf("12. List Wardens\n");
        printf("13. Reports & Analytics\n");
        printf("0. Logout\n");

        choice = prompt_int("Choose an admin option: ");

        switch (choice) {
            case 1:
                print_dashboard_summary(conn);
                break;
            case 2:
                handle_add_student(conn);
                break;
            case 3:
                list_students(conn);
                break;
            case 4:
                handle_allocate_room(conn);
                break;
            case 5:
                list_available_rooms(conn);
                break;
            case 6:
                list_complaints(conn);
                break;
            case 7:
                handle_update_complaint(conn, admin->admin_id);
                break;
            case 8:
                handle_record_payment(conn);
                break;
            case 9:
                handle_export_receipt(conn);
                break;
            case 10:
                handle_mark_mess_attendance(conn);
                break;
            case 11:
                handle_add_warden(conn);
                break;
            case 12:
                list_wardens(conn);
                break;
            case 13:
                print_room_utilization_summary(conn);
                print_fee_collection_summary(conn);
                print_complaint_statistics(conn);
                break;
            case 0:
                printf("Admin logged out.\n");
                break;
            default:
                printf("Choose a valid admin option.\n");
                break;
        }
    } while (choice != 0);
}

static void run_student_menu(MYSQL *conn, const Student *student) {
    int choice;

    do {
        print_divider();
        printf("STUDENT MENU\n");
        print_divider();
        printf("1. Submit Complaint\n");
        printf("2. View Complaints\n");
        printf("3. View Fee Status\n");
        printf("4. Mark Mess Attendance\n");
        printf("0. Logout\n");

        choice = prompt_int("Choose a student option: ");

        switch (choice) {
            case 1:
                handle_submit_complaint(conn, student->student_id);
                break;
            case 2:
                list_complaints(conn);
                break;
            case 3:
                list_fee_status(conn);
                break;
            case 4:
                handle_mark_mess_attendance(conn);
                break;
            case 0:
                printf("Student logged out.\n");
                break;
            default:
                printf("Choose a valid student option.\n");
                break;
        }
    } while (choice != 0);
}

static void handle_add_student(MYSQL *conn) {
    Student student;
    memset(&student, 0, sizeof(student));

    prompt_string("Enrollment No: ", student.enrollment_no, sizeof(student.enrollment_no));
    prompt_string("Full Name: ", student.full_name, sizeof(student.full_name));
    prompt_string("Email: ", student.email, sizeof(student.email));
    prompt_string("Phone: ", student.phone, sizeof(student.phone));
    prompt_string("Course: ", student.course, sizeof(student.course));
    prompt_string("Guardian Name: ", student.guardian_name, sizeof(student.guardian_name));
    prompt_string("Guardian Phone: ", student.guardian_phone, sizeof(student.guardian_phone));
    prompt_string("Gender (Male/Female/Other): ", student.gender, sizeof(student.gender));
    prompt_string("Check-in Date (YYYY-MM-DD): ", student.check_in_date, sizeof(student.check_in_date));
    prompt_string("Block Name: ", student.block_name, sizeof(student.block_name));
    prompt_string("Fee Status (Paid/Pending/Partial): ", student.fee_status, sizeof(student.fee_status));
    prompt_string("Account Status (active/pending/graduated/inactive): ", student.account_status, sizeof(student.account_status));
    prompt_string("Initial Password: ", student.password, sizeof(student.password));
    student.room_id = 0;

    if (create_student(conn, &student)) {
        printf("Student created successfully.\n");
    }
}

static void handle_submit_complaint(MYSQL *conn, int student_id) {
    Complaint complaint;
    memset(&complaint, 0, sizeof(complaint));

    complaint.student_id = student_id;
    prompt_string("Complaint Title: ", complaint.title, sizeof(complaint.title));
    prompt_string("Category: ", complaint.category, sizeof(complaint.category));
    prompt_string("Description: ", complaint.description, sizeof(complaint.description));
    prompt_string("Priority (Low/Medium/High): ", complaint.priority, sizeof(complaint.priority));

    if (submit_complaint(conn, &complaint)) {
        printf("Complaint submitted successfully.\n");
    }
}

static void handle_update_complaint(MYSQL *conn, int admin_id) {
    int complaint_id = prompt_int("Complaint ID: ");
    char status[20];
    char notes[512];

    prompt_string("New Status: ", status, sizeof(status));
    prompt_string("Resolution Notes: ", notes, sizeof(notes));

    if (update_complaint_status(conn, complaint_id, status, notes, admin_id)) {
        printf("Complaint updated successfully.\n");
    }
}

static void handle_record_payment(MYSQL *conn) {
    Payment payment;
    memset(&payment, 0, sizeof(payment));

    payment.student_id = prompt_int("Student ID: ");
    prompt_string("Billing Month (YYYY-MM-01): ", payment.billing_month, sizeof(payment.billing_month));
    payment.amount_due = prompt_double("Amount Due: ");
    payment.amount_paid = prompt_double("Amount Paid: ");
    prompt_string("Payment Method (Cash/Card/UPI/Bank Transfer): ", payment.payment_method, sizeof(payment.payment_method));

    if (record_payment(conn, &payment)) {
        printf("Payment recorded successfully.\n");
    }
}

static void handle_export_receipt(MYSQL *conn) {
    int payment_id = prompt_int("Payment ID: ");
    char path[255];

    prompt_string("Output receipt path (example: ./receipt_1001.txt): ", path, sizeof(path));

    if (export_payment_receipt(conn, payment_id, path)) {
        printf("Receipt exported successfully.\n");
    }
}

static void handle_allocate_room(MYSQL *conn) {
    int student_id = prompt_int("Student ID: ");
    int room_id = prompt_int("Room ID: ");
    char allocation_date[11];

    prompt_string("Allocation Date (YYYY-MM-DD): ", allocation_date, sizeof(allocation_date));

    if (allocate_room(conn, student_id, room_id, allocation_date)) {
        refresh_room_occupancy(conn);
        printf("Room allocation completed.\n");
    }
}

static void handle_mark_mess_attendance(MYSQL *conn) {
    MessAttendance attendance;
    memset(&attendance, 0, sizeof(attendance));

    attendance.student_id = prompt_int("Student ID: ");
    prompt_string("Attendance Date (YYYY-MM-DD): ", attendance.attendance_date, sizeof(attendance.attendance_date));
    prompt_string("Meal Type (Breakfast/Lunch/Dinner): ", attendance.meal_type, sizeof(attendance.meal_type));
    prompt_string("Status (Present/Absent): ", attendance.attendance_status, sizeof(attendance.attendance_status));

    if (mark_mess_attendance(conn, &attendance)) {
        printf("Mess attendance saved successfully.\n");
    }
}

static void handle_add_warden(MYSQL *conn) {
    Warden warden;
    memset(&warden, 0, sizeof(warden));

    prompt_string("Warden Name: ", warden.full_name, sizeof(warden.full_name));
    prompt_string("Email: ", warden.email, sizeof(warden.email));
    prompt_string("Phone: ", warden.phone, sizeof(warden.phone));
    prompt_string("Assigned Block: ", warden.assigned_block, sizeof(warden.assigned_block));
    prompt_string("Shift (Morning/Evening/Night): ", warden.shift_timing, sizeof(warden.shift_timing));
    prompt_string("Employment Status (Active/Inactive): ", warden.employment_status, sizeof(warden.employment_status));

    if (create_warden(conn, &warden)) {
        printf("Warden added successfully.\n");
    }
}
