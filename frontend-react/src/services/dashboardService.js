import api from './api';

export const dashboardService = {
  getOverview:            () => api.get('/dashboard/overview'),
  getRoomUtilization:     () => api.get('/dashboard/room-utilization'),
  getComplaintStatistics: () => api.get('/dashboard/complaint-statistics'),
  getFeeSummary:          () => api.get('/dashboard/fee-summary'),
};
