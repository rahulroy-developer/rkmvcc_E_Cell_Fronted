/**
 * @file api.js
 * @description Core Axios instance for the E-Cell Team Portal.
 * Handles dynamic API URL resolution for LAN/Production environments and implements
 * a request interceptor to automatically attach role-scoped JWTs to HTTP headers.
 */

import axios from 'axios';

/**
 * Dynamically resolves the backend server URL.
 * When accessed from a phone or over LAN, it routes via same-origin relative paths (/api and /uploads)
 * so requests use Vite's internal reverse proxy on port 5173.
 * This completely avoids Windows Firewall port 5000 blocks and CORS issues!
 * 
 * @returns {string} The resolved base server URL.
 */
export const getServerUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '/');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return 'http://localhost:5000';
};

/**
 * Retrieves the base API endpoint for Axios.
 * Uses relative '/api' as fallback to seamlessly proxy through Vite's dev server.
 * 
 * @returns {string} The base API path.
 */
export const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  return '/api';
};

/**
 * @constant api
 * @description The pre-configured Axios instance used for all Team Portal HTTP requests.
 */
const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Axios Request Interceptor
 * 
 * Automatically attaches the appropriate JWT Bearer token to outgoing requests based on the API namespace.
 * - `/superadmin/*` routes receive the Super Admin token.
 * - `/admin/*` routes receive the Admin token (or fallback to Super Admin token if a superadmin is acting as admin).
 * - `/member/*` routes receive the Member token.
 */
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
      // General fallback check for generic routes
      token = localStorage.getItem('ecell_active_token') ||
              localStorage.getItem('ecell_member_token') ||
              localStorage.getItem('ecell_admin_token') ||
              localStorage.getItem('ecell_superadmin_token');
    }

    // Attach token to Authorization header if found
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
