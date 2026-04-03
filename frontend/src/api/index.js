import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me')
};

export const donationAPI = {
  create: (data) => api.post('/donations', data),
  getAll: (params) => api.get('/donations', { params }),
  accept: (id) => api.patch(`/donations/${id}/accept`),
  myDonations: () => api.get('/donations/my')
};

export const deliveryAPI = {
  getById: (id) => api.get(`/deliveries/${id}`),
  updateLocation: (id, data) => api.patch(`/deliveries/${id}/location`, data),
  updateStatus: (id, data) => api.patch(`/deliveries/${id}/status`, data),
  mine: () => api.get('/deliveries/collector/mine')
};

export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  verifyUser: (id) => api.patch(`/admin/users/${id}/verify`)
};

export default api;