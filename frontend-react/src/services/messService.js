import api from './api';

export const messService = {
  getToday:  () => api.get('/mess-attendance/today'),
  getWeekly: () => api.get('/mess-attendance/weekly'),
  mark:      (data) => api.post('/mess-attendance', data),
};
