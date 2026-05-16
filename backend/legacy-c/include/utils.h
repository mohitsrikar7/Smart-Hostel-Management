#ifndef UTILS_H
#define UTILS_H

#include <stddef.h>

void print_banner(void);
void print_divider(void);
void read_line(char *buffer, size_t size);
void prompt_string(const char *label, char *buffer, size_t size);
int prompt_int(const char *label);
double prompt_double(const char *label);
void trim_newline(char *value);
int is_blank(const char *text);
int is_valid_email(const char *email);
int is_valid_phone(const char *phone);
void copy_text(char *destination, size_t size, const char *source);

#endif
