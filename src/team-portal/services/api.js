import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to attach the appropriate token based on route namespace
api.interceptors.request.use(
  (config) => {
    let token = null;

    // Determine token based on request URL prefix or active portal context
    if (config.url?.startsWith('/superadmin')) {
      token = localStorage.getItem('ecell_superadmin_token');
    } else if (config.url?.startsWith('/admin')) {
      token = localStorage.getItem('ecell_admin_token') || localStorage.getItem('ecell_superadmin_token');
    } else if (config.url?.startsWith('/member')) {
      token = localStorage.getItem('ecell_member_token');
    } else {
      // General fallback check
      token = localStorage.getItem('ecell_active_token') ||
              localStorage.getItem('ecell_member_token') ||
              localStorage.getItem('ecell_admin_token') ||
              localStorage.getItem('ecell_superadmin_token');
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
