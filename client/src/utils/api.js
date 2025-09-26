// Get API base URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// API utility function to handle requests with proper base URL
const getApiUrl = (endpoint) => {
  // Always use the environment variable for API URL
  if (endpoint.startsWith('/api')) {
    return `${API_URL}${endpoint}`;
  }
  return `${API_URL}/api${endpoint}`;
};

export const apiRequest = async (endpoint, options = {}) => {
  const url = getApiUrl(endpoint);
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Important for cookies
    mode: 'cors', // Enable CORS
    ...options,
  };

  try {
    console.log('Making API request to:', url);
    const response = await fetch(url, defaultOptions);
    console.log('API response status:', response.status);
    return response;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

export default apiRequest;