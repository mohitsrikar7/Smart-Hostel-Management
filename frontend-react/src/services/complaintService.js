import api from './api';

export const complaintService = {
  getAll:       (page = 1, pageSize = 10, status) =>
    api.get(`/complaints?page=${page}&pageSize=${pageSize}${status ? `&status=${status}` : ''}`),
  getById:      (id) => api.get(`/complaints/${id}`),
  getByStudent: (studentId) => api.get(`/complaints/by-student/${studentId}`),
  create:       (data) => api.post('/complaints', data),
  updateStatus: (id, data) => api.patch(`/complaints/${id}/status`, data),
  delete:       (id) => api.delete(`/complaints/${id}`),
};
