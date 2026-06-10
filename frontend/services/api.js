import axios from 'axios';

const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:4000',
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      window.location.href = '/login';
    }
    console.error('API Error:', error.response ? error.response.data : error.message);
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}

export async function login(username, password) {
  const res = await api.post('/login', { username, password });
  return res.data;
}

export async function getMe() {
  const res = await api.get('/me');
  return res.data;
}

export async function getHistory() {
  const res = await api.get('/history');
  return res.data;
}

export async function postHistory(entry) {
  const res = await api.post('/history', entry);
  return res.data;
}

export async function shareEntry(id) {
  const res = await api.get(`/share/${id}`);
  return res.data;
}

export async function generateAnimation(algorithmText) {
  const res = await api.post('/generate', { algorithmText });
  return res.data;
}

export default api;
