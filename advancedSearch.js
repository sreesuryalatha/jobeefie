import API from '@/services/api';

/**
 * Advanced Search API Client
 * Provides intelligent search with spell correction, synonym expansion, and location ranking
 */

class AdvancedSearchClient {
  /**
   * Perform advanced job search
   * @param {Object} params - Search parameters
   * @param {string} params.query - Search query
   * @param {string} params.location - Location filter
   * @param {Object} params.filters - Additional filters
   * @param {number} params.page - Page number
   * @param {number} params.limit - Results per page
   * @param {string} params.sortBy - Sort criteria (relevance, date, salary)
   */
  async search({
    query,
    location = null,
    filters = {},
    page = 1,
    limit = 20,
    sortBy = 'relevance'
  }) {
    try {
      const params = {
        q: query,
        page,
        limit,
        sortBy
      };

      // Add location if provided
      if (location) {
        params.location = location;
      }

      // Add filters
      if (filters.experience?.length) {
        params.experience = filters.experience.join(',');
      }
      if (filters.jobType?.length) {
        params.jobType = filters.jobType.join(',');
      }
      if (filters.workMode?.length) {
        params.workMode = filters.workMode.join(',');
      }
      if (filters.salaryMin) {
        params.salaryMin = filters.salaryMin;
      }
      if (filters.salaryMax && filters.salaryMax < 100) {
        params.salaryMax = filters.salaryMax;
      }

      const response = await API.get('/search/advanced', { params });
      return response.data;

    } catch (error) {
      console.error('Advanced search error:', error);
      throw error;
    }
  }

  /**
   * Get search suggestions as user types
   * @param {string} query - Partial search query
   * @param {number} limit - Maximum suggestions
   */
  async getSuggestions(query, limit = 5) {
    try {
      if (!query || query.length < 2) {
        return [];
      }

      const response = await API.get('/search/suggestions', {
        params: { q: query, limit }
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Search suggestions error:', error);
      return [];
    }
  }

  /**
   * Get location suggestions
   * @param {string} query - Partial location name
   */
  async getLocationSuggestions(query) {
    try {
      if (!query || query.length === 0) {
        return [];
      }

      const response = await API.get('/search/locations', {
        params: { q: query }
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Location suggestions error:', error);
      return [];
    }
  }
}

export default new AdvancedSearchClient();
