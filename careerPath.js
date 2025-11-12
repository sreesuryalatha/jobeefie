import API from '../services/api';

export const careerPathService = {
  generateCareerPath: async (careerPathData) => {
    try {
      const response = await API.post('/career-path/generate', careerPathData);
      return response.data;
    } catch (error) {
      console.error('Generate career path error:', error);
      throw error;
    }
  },
  getCareerPathById: async (id) => {
    try {
      const response = await API.get(`/career-path/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Get career path by ID error for id ${id}:`, error);
      throw error;
    }
  },
  getCareerPathHistory: async () => {
    try {
      const response = await API.get('/career-path/history');
      return response.data;
    } catch (error) {
      console.error('Get career path history error:', error);
      throw error;
    }
  },

  deleteCareerPath: async (id) => {
    try {
      const response = await API.delete(`/career-path/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Delete career path error for id ${id}:`, error);
      throw error;
    }
  },
};
