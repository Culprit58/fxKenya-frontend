import axios from 'axios';

const PRODUCTION_API_BASE_URL = 'https://fxkenya-backend.onrender.com/api/v1';
const DEV_API_BASE_URL = 'http://localhost:5000/api/v1';

const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? PRODUCTION_API_BASE_URL : DEV_API_BASE_URL);

const normalizedBaseUrl = String(rawBaseUrl).replace(/\/+$/, '');

const API = axios.create({
  baseURL: normalizedBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

const AUTH_EXEMPT_PATHS = [
  '/auth/login',
  '/auth/verify-login-otp',
  '/auth/register',
  '/auth/verify-otp',
  '/auth/resend-otp',
];

function clearStoredSession() {
  localStorage.removeItem('fxke_token');
  localStorage.removeItem('fxke_user');
  sessionStorage.removeItem('fxke_token');
  sessionStorage.removeItem('fxke_user');
}

// CRITICAL: Attach the token dynamically on every request
API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('fxke_token') ||
      sessionStorage.getItem('fxke_token');

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      console.debug(
        `[API Interceptor] Attached Bearer token to ${config.method?.toUpperCase()} ${config.url}`
      );
    } else {
      console.warn(
        `[API Interceptor] No 'fxke_token' found in storage for request: ${config.method?.toUpperCase()} ${config.url}`
      );
    }

    // Let axios/browser set multipart boundary automatically when sending FormData
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      if (config.headers && 'Content-Type' in config.headers) {
        delete config.headers['Content-Type'];
      }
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
      const requestUrl = String(error.config?.url || '');
      const isAuthEndpoint = AUTH_EXEMPT_PATHS.some((p) =>
        requestUrl.includes(p)
      );

      if (status === 401 && !isAuthEndpoint) {
        console.warn(
          '[API Interceptor] 401 Unauthorized received. Clearing stale authentication tokens.'
        );
        clearStoredSession();
        window.dispatchEvent(new CustomEvent('fxke:session-expired'));

        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.includes('/login')
        ) {
          window.location.href = '/login';
        }
      }

      return Promise.reject({
        success: false,
        message:
          data?.message ||
          data?.error ||
          'An error occurred on the server.',
        status,
      });
    } else if (error.request) {
      console.error('[API Interceptor] Network or CORS error:', error.request);
      return Promise.reject({
        success: false,
        message:
          'Network error. Check your internet connection to proceed.',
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
