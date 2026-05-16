import api from './api';

export const authService = {
  adminLogin: (credentials) =>
    api.post('/auth/admin/login', credentials),

  studentLogin: (credentials) =>
    api.post('/auth/student/login', credentials),
};
