import API from './api';
import { authService } from './auth';

export const studentService = {
  // Get student's job applications
  getApplications: async (params = {}) => {
    try {
      const response = await API.get('/student/applications', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status || undefined,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching student applications:', error);
      throw error;
    }
  },

  // Get application statistics
  getApplicationStats: async () => {
    try {
      const response = await API.get('/student/applications', {
        params: {
          page: 1,
          limit: 1000, // Get all applications for stats
        },
      });

      const applications = response.data.data.applications;
      
      return {
        total: applications.length,
        pending: applications.filter(app => app.status === 'pending').length,
        reviewed: applications.filter(app => app.status === 'reviewed').length,
        shortlisted: applications.filter(app => app.status === 'shortlisted').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length,
      };
    } catch (error) {
      console.error('Error fetching application stats:', error);
      throw error;
    }
  },
};
