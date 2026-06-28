import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Friends
export const getFriends = () => API.get('/friends');
export const addFriend = (data) => API.post('/friends', data);
export const updateFriend = (id, data) => API.put(`/friends/${id}`, data);
export const deleteFriend = (id) => API.delete(`/friends/${id}`);

// Places
export const getPlaces = () => API.get('/places');
export const addPlace = (data) => API.post('/places', data);
export const updatePlace = (id, data) => API.put(`/places/${id}`, data);
export const deletePlace = (id) => API.delete(`/places/${id}`);

// Items
export const getItems = (placeId) => API.get(`/items/${placeId}`);
export const addItem = (data) => API.post('/items', data);
export const updateItem = (id, data) => API.put(`/items/${id}`, data);
export const deleteItem = (id) => API.delete(`/items/${id}`);

// Spin History
export const getSpinHistory = () => API.get('/spinhistory');
export const addSpinResult = (data) => API.post('/spinhistory', data);
export const deleteSpinResult = (id) => API.delete(`/spinhistory/${id}`);
