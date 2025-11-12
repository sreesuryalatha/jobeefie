/**
 * Secure API Client with Authentication and Security Headers
 * Implements HTTPS, Auth headers, CSRF protection, and request validation
 */

import axios from 'axios';
import { getCSRFToken, secureStorage } from './security';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 30000, // 30 seconds
  withCredentials: true, // Send cookies with requests (for HttpOnly cookies)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor - Add security headers
apiClient.interceptors.request.use(
  (config) => {
    // Add JWT token from localStorage
    const token = secureStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add CSRF token for state-changing requests
    if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
      config.headers['X-CSRF-Token'] = getCSRFToken();
    }

    // Add request timestamp for replay attack prevention
    config.headers['X-Request-Time'] = Date.now().toString();

    // Add client fingerprint (basic)
    config.headers['X-Client-ID'] = getClientFingerprint();

    // Log request in development
    if (import.meta.env.DEV) {
      console.log('🔐 API Request:', config.method?.toUpperCase(), config.url);
    }

    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle errors and token refresh
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('✅ API Response:', response.status, response.config.url);
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token
        const refreshToken = secureStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/refresh`,
            { refreshToken }
          );

          const { token } = response.data;
          secureStorage.setItem('token', token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        console.error('Token refresh failed:', refreshError);
        handleLogout();
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('🚨 Access denied:', error.response.data.message);
    }

    // Handle 429 Rate Limit
    if (error.response?.status === 429) {
      console.warn('⚠️ Rate limit exceeded. Please slow down.');
    }

    // Handle network errors
    if (!error.response) {
      console.error('🚨 Network error. Check your connection.');
    }

    return Promise.reject(error);
  }
);

/**
 * Generate simple client fingerprint
 * @returns {string}
 */
function getClientFingerprint() {
  const stored = secureStorage.getItem('client_id');
  if (stored) return stored;

  // Create fingerprint from browser info
  const fingerprint = btoa(
    `${navigator.userAgent}|${navigator.language}|${screen.width}x${screen.height}|${new Date().getTimezoneOffset()}`
  ).substring(0, 32);

  secureStorage.setItem('client_id', fingerprint);
  return fingerprint;
}

/**
 * Handle logout
 */
function handleLogout() {
  secureStorage.removeItem('token');
  secureStorage.removeItem('refreshToken');
  secureStorage.removeItem('user');
  
  // Redirect to login
  window.location.href = '/login';
}

// ==========================================
// SECURE API METHODS
// ==========================================

/**
 * Secure GET request
 */
export const secureGet = async (url, config = {}) => {
  try {
    const response = await apiClient.get(url, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

/**
 * Secure POST request
 */
export const securePost = async (url, data, config = {}) => {
  try {
    const response = await apiClient.post(url, data, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

/**
 * Secure PUT request
 */
export const securePut = async (url, data, config = {}) => {
  try {
    const response = await apiClient.put(url, data, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

/**
 * Secure DELETE request
 */
export const secureDelete = async (url, config = {}) => {
  try {
    const response = await apiClient.delete(url, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

/**
 * Secure file upload
 */
export const secureUpload = async (url, file, options = {}) => {
  const formData = new FormData();
  formData.append('file', file);

  // Add additional fields if provided
  if (options.fields) {
    Object.entries(options.fields).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }

  try {
    const response = await apiClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: options.onProgress,
    });
    return response.data;
  } catch (error) {
    handleApiError(error);
    throw error;
  }
};

/**
 * Handle API errors
 */
function handleApiError(error) {
  if (error.response) {
    // Server responded with error
    const { status, data } = error.response;
    console.error(`🚨 API Error ${status}:`, data.message || data);

    // Handle specific error codes
    switch (status) {
      case 400:
        console.error('Bad Request:', data.message);
        break;
      case 401:
        console.error('Unauthorized:', data.message);
        break;
      case 403:
        console.error('Forbidden:', data.message);
        break;
      case 404:
        console.error('Not Found:', data.message);
        break;
      case 429:
        console.error('Rate Limit Exceeded:', data.message);
        break;
      case 500:
        console.error('Server Error:', data.message);
        break;
      default:
        console.error('API Error:', data.message);
    }
  } else if (error.request) {
    // Request made but no response
    console.error('🚨 No response from server. Check network connection.');
  } else {
    // Error in request setup
    console.error('🚨 Request error:', error.message);
  }
}

// Export both default and named
export default apiClient;
export { apiClient };
