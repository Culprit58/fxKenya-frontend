import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// CRITICAL: Attach the token dynamically on every request
API.interceptors.request.use(
  (config) => {
    // Check both localStorage and sessionStorage for flexibility
    const token = localStorage.getItem('fxke_token') || sessionStorage.getItem('fxke_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.debug(`[API Interceptor] Attached Bearer token to ${config.method?.toUpperCase()} ${config.url}`);
    } else {
      console.warn(`[API Interceptor] No 'fxke_token' found in storage for request: ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    console.error('[API Interceptor] Request error:', error);
    return Promise.reject(error);
  }
);

API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      
      if (status === 401) {
        console.warn('[API Interceptor] 401 Unauthorized received. Clearing stale authentication tokens.');
        localStorage.removeItem('fxke_token');
        localStorage.removeItem('fxke_user');
        sessionStorage.removeItem('fxke_token');
        sessionStorage.removeItem('fxke_user');
        
        // Optional: Trigger a redirect to login if session expires
        if (!window.location.pathname.includes('/login')) {
          // window.location.href = '/login';
        }
      }

      return Promise.reject({
        success: false,
        message: data?.message || data?.error || 'An error occurred on the server.',
        status,
      });
    } else if (error.request) {
      console.error('[API Interceptor] Network or CORS error:', error.request);
      return Promise.reject({
        success: false,
        message: 'Network or CORS error: Unable to reach FX Kenya backend.',
      });
    } else {
      console.error('[API Interceptor] Unexpected error:', error.message);
      return Promise.reject({
        success: false,
        message: error.message || 'An unexpected error occurred.',
      });
    }
  }
);

export default API;