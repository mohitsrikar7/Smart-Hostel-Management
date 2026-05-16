import api from './api';

export const studentService = {
  getAll:        (page = 1, pageSize = 10) => api.get(`/students?page=${page}&pageSize=${pageSize}`),
  getById:       (id)                      => api.get(`/students/${id}`),
  getByBlock:    (block)                   => api.get(`/students/by-block/${encodeURIComponent(block)}`),
  create:        (data)                    => api.post('/students', data),
  updateStatus:  (id, accountStatus)       => api.patch(`/students/${id}/status`, { accountStatus }),
  updateFeeStatus:(id, feeStatus)          => api.patch(`/students/${id}/fee-status`, { feeStatus }),
  delete:        (id)                      => api.delete(`/students/${id}`),
};
