import API from './api';

const careerAdvisorService = {
  // Get AI career advice
  async getCareerAdvice(message, conversationHistory = []) {
    const response = await API.post('/career-advisor/chat', {
      message,
      conversationHistory
    });
    return response.data;
  },

  // Get suggested questions
  async getSuggestedQuestions() {
    const response = await API.get('/career-advisor/suggestions');
    return response.data;
  }
};

export default careerAdvisorService;
