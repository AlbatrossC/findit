import api from './api.js';
export const listItems = (params) => api.get('/items', { params }).then((r) => r.data.data);
export const getItem = (id) => api.get(`/items/${id}`).then((r) => r.data.data.item);
export const createItem = (form) => api.post('/items', form).then((r) => r.data.data.item);
export const updateItem = (id, form) => api.put(`/items/${id}`, form).then((r) => r.data.data.item);
export const deleteItem = (id) => api.delete(`/items/${id}`);
export const resolveItem = (id) => api.patch(`/items/${id}/resolve`).then((r) => r.data.data.item);
export const listMyItems = () => api.get('/items/my-listings').then((r) => r.data.data.items);
