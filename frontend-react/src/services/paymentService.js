import api from './api';

export const paymentService = {
  getAll:    (page = 1, pageSize = 10) => api.get(`/payments?page=${page}&pageSize=${pageSize}`),
  getById:   (id) => api.get(`/payments/${id}`),
  create:    (data) => api.post('/payments', data),
};
