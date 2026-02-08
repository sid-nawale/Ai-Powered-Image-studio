// content of lib/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: typeof window !== 'undefined' ? process.env.NEXT_PUBLIC_API_URL : undefined,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (typeof window !== 'undefined') {
  api.interceptors.request.use((config) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    return config;
  }, (error) => Promise.reject(error));
}

export default api;
