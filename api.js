import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // Adjust port if needed
  withCredentials: true, // Send cookies with requests
  // Prevent caching (removed Expires header to avoid CORS issues)
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache'
  }
});

// Response interceptor for debugging
API.interceptors.response.use(
  (response) => {
    console.log('API Response:', {
      status: response.status,
      url: response.config.url,
      data: response.data,
    });
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: error.config?.url,
    });
    return Promise.reject(error);
  }
);

export default API;