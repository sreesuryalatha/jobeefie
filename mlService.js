import API from './api';

const mlService = {
  // Get job recommendations
  async getJobRecommendations(algorithm = 'hybrid', limit = 10) {
    const response = await API.get('/ml/recommendations/jobs', {
      params: { algorithm, limit }
    });
    return response.data;
  },

  // Get program recommendations
  async getProgramRecommendations(algorithm = 'hybrid', limit = 10) {
    const response = await API.get('/ml/recommendations/programs', {
      params: { algorithm, limit }
    });
    return response.data;
  },

  // Get candidate matches for a job (recruiters)
  async getCandidateMatches(jobId, limit = 20) {
    const response = await API.get(`/ml/recommendations/candidates/${jobId}`, {
      params: { limit }
    });
    return response.data;
  },

  // Track user interaction
  async trackInteraction(interactionType, targetId, targetType, metadata = {}) {
    const response = await API.post('/ml/track', {
      interactionType,
      targetId,
      targetType,
      metadata
    });
    return response.data;
  },

  // Get user preferences
  async getUserPreferences() {
    const response = await API.get('/ml/preferences');
    return response.data;
  },

  // Update user preferences
  async updateUserPreferences(preferences) {
    const response = await API.put('/ml/preferences', preferences);
    return response.data;
  },

  // Get engagement score
  async getEngagementScore() {
    const response = await API.get('/ml/engagement');
    return response.data;
  },

  // Get skill demand forecast
  async getSkillDemandForecast(timeframe = 'monthly') {
    const response = await API.get('/ml/analytics/skill-demand', {
      params: { timeframe }
    });
    return response.data;
  },

  // Get salary trends
  async getSalaryTrends(location = null, role = null) {
    const response = await API.get('/ml/analytics/salary-trends', {
      params: { location, role }
    });
    return response.data;
  },

  // Predict career success
  async predictCareerSuccess() {
    const response = await API.get('/ml/analytics/career-success');
    return response.data;
  },

  // Get job market trends
  async getJobMarketTrends(industry = null, period = 30) {
    const response = await API.get('/ml/analytics/job-market', {
      params: { industry, period }
    });
    return response.data;
  },

  // Get program popularity
  async getProgramPopularity(programId) {
    const response = await API.get(`/ml/analytics/program-popularity/${programId}`);
    return response.data;
  },

  // Get dashboard analytics
  async getDashboardAnalytics() {
    const response = await API.get('/ml/dashboard-analytics');
    return response.data;
  }
};

export default mlService;
