import axios from 'axios';

const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const api = axios.create({ baseURL: API_ORIGIN + '/api' });

/** "/images/x.png" from the API -> absolute URL when the API is on another origin (Render). */
export const imgUrl = (u) => (u && u.startsWith('/') ? API_ORIGIN + u : u);

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('br_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// expired / invalid session -> clear it and reload to the logged-out state
api.interceptors.response.use((r) => r, (e) => {
  if (e?.response?.status === 401 && localStorage.getItem('br_token') && !String(e.config?.url).includes('/auth/')) {
    localStorage.removeItem('br_token'); localStorage.removeItem('br_user');
    if (!location.pathname.startsWith('/login')) location.href = location.pathname.startsWith('/admin') ? '/admin' : '/login?next=' + location.pathname;
  }
  return Promise.reject(e);
});

export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export default api;
