import api from './api';

export const wardenService = {
  getAll:  () => api.get('/wardens'),
  getById: (id) => api.get(`/wardens/${id}`),
};
