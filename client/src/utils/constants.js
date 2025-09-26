// API configuration
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Helper function to construct API URLs
export const getApiUrl = (endpoint) => {
  // Ensure endpoint starts with /api
  if (!endpoint.startsWith('/api')) {
    endpoint = `/api${endpoint}`;
  }
  return `${API_URL}${endpoint}`;
};

export default API_URL;