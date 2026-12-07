import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or invalid token: log out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.startsWith('/auth/login')) {
      localStorage.removeItem('token');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (error) => error.response?.data?.message || 'Cannot reach the server';

export async function downloadFile(url, fallbackName) {
  const res = await api.get(url, { responseType: 'blob' });
  const name = /filename="?([^"]+)"?/.exec(res.headers['content-disposition'])?.[1] || fallbackName;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(res.data);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default api;
