import axios from 'axios';

// Dynamically resolve server and API URLs.
// When accessed from a phone or over LAN, route via same-origin relative paths (/api and /uploads)
// so requests use Vite's internal reverse proxy on port 5173.
// This completely avoids Windows Firewall port 5000 blocks and CORS issues!
export const getServerUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '/');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'http://localhost:5000';
};

export const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // Use relative '/api' so it seamlessly proxies through port 5173 on any device/network
  return '/api';
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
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
