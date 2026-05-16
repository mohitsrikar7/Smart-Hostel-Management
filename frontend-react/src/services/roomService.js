import api from './api';

export const roomService = {
  getAll:       (page = 1, pageSize = 20, block) =>
    api.get(`/rooms?page=${page}&pageSize=${pageSize}${block ? `&block=${encodeURIComponent(block)}` : ''}`),
  getAvailable: () => api.get('/rooms/available'),
  getById:      (id) => api.get(`/rooms/${id}`),
  allocate:     (roomId, studentId) => api.post(`/rooms/${roomId}/allocate/${studentId}`),
  deallocate:   (studentId) => api.delete(`/rooms/deallocate/${studentId}`),
};
