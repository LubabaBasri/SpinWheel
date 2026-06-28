import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({ baseURL: API_URL });

export const friendService = {
  getAll: () => api.get('/friends').then(res => res.data),
  create: (data) => api.post('/friends', data).then(res => res.data),
  update: (id, data) => api.put(`/friends/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/friends/${id}`).then(res => res.data),
};

export const placeService = {
  getAll: () => api.get('/places').then(res => res.data),
  create: (data) => api.post('/places', data).then(res => res.data),
  update: (id, data) => api.put(`/places/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/places/${id}`).then(res => res.data),
};

export const itemService = {
  getByPlace: (placeId) => api.get(`/items/${placeId}`).then(res => res.data),
  create: (data) => api.post('/items', data).then(res => res.data),
  update: (id, data) => api.put(`/items/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/items/${id}`).then(res => res.data),
};

export default api;