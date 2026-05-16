#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <ctype.h>
#include "utils.h"

void print_banner(void) {
    printf("===============================================\n");
    printf(" Smart Hostel Management System - Backend Core \n");
    printf("===============================================\n");
}

void print_divider(void) {
    printf("-----------------------------------------------\n");
}

void trim_newline(char *value) {
    size_t length;

    if (value == NULL) {
        return;
    }

    length = strlen(value);
    while (length > 0 && (value[length - 1] == '\n' || value[length - 1] == '\r')) {
        value[--length] = '\0';
    }
}

void read_line(char *buffer, size_t size) {
    if (buffer == NULL || size == 0) {
        return;
    }

    if (fgets(buffer, (int) size, stdin) == NULL) {
        buffer[0] = '\0';
        return;
    }

    trim_newline(buffer);
}

void prompt_string(const char *label, char *buffer, size_t size) {
    printf("%s", label);
    read_line(buffer, size);
}

int prompt_int(const char *label) {
    char buffer[64];
    char *end_ptr = NULL;
    long value;

    prompt_string(label, buffer, sizeof(buffer));
    value = strtol(buffer, &end_ptr, 10);
    return (end_ptr == buffer) ? 0 : (int) value;
}

double prompt_double(const char *label) {
    char buffer[64];
    char *end_ptr = NULL;
    double value;

    prompt_string(label, buffer, sizeof(buffer));
    value = strtod(buffer, &end_ptr);
    return (end_ptr == buffer) ? 0.0 : value;
}

int is_blank(const char *text) {
    while (text != NULL && *text != '\0') {
        if (!isspace((unsigned char) *text)) {
            return 0;
        }
        text++;
    }
    return 1;
}

int is_valid_email(const char *email) {
    const char *at = NULL;
    const char *dot = NULL;

    if (email == NULL || is_blank(email)) {
        return 0;
    }

    at = strchr(email, '@');
    dot = strrchr(email, '.');
    return at != NULL && dot != NULL && at < dot;
}

int is_valid_phone(const char *phone) {
    size_t i;
    size_t digit_count = 0;

    if (phone == NULL || is_blank(phone)) {
        return 0;
    }

    for (i = 0; phone[i] != '\0'; ++i) {
        if (isdigit((unsigned char) phone[i])) {
            digit_count++;
            continue;
        }

        if (phone[i] != '+' && phone[i] != '-' && phone[i] != ' ') {
            return 0;
        }
    }

    return digit_count >= 10;
}

void copy_text(char *destination, size_t size, const char *source) {
    if (destination == NULL || size == 0) {
        return;
    }

    if (source == NULL) {
        destination[0] = '\0';
        return;
    }

    snprintf(destination, size, "%s", source);
}
