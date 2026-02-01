// src/api/services.js
import api from './client.js';

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password, role) =>
    api.post('/auth/register', { username, email, password, role }),
};

export const usersApi = {
  list: () => api.get('/users'),
  get: (id) => api.get(`/users/${id}`),
  update: (id, body) => api.put(`/users/${id}`, body),
  delete: (id) => api.delete(`/users/${id}`),
};

export const studentsApi = {
  list: () => api.get('/students'),
  get: (id) => api.get(`/students/${id}`),
  create: (body) => api.post('/students', body),
  update: (id, body) => api.put(`/students/${id}`, body),
  delete: (id) => api.delete(`/students/${id}`),
};

export const attendanceApi = {
  list: () => api.get('/attendance'),
  get: (id) => api.get(`/attendance/${id}`),
  create: (body) => api.post('/attendance', body),
  update: (id, body) => api.put(`/attendance/${id}`, body),
  delete: (id) => api.delete(`/attendance/${id}`),
};

export const marksApi = {
  list: () => api.get('/marks'),
  get: (id) => api.get(`/marks/${id}`),
  create: (body) => api.post('/marks', body),
  update: (id, body) => api.put(`/marks/${id}`, body),
  delete: (id) => api.delete(`/marks/${id}`),
};

export const feesApi = {
  list: () => api.get('/fees'),
  get: (id) => api.get(`/fees/${id}`),
  create: (body) => api.post('/fees', body),
  update: (id, body) => api.put(`/fees/${id}`, body),
  delete: (id) => api.delete(`/fees/${id}`),
};

export const activitiesApi = {
  list: () => api.get('/activities'),
  get: (id) => api.get(`/activities/${id}`),
  create: (body) => api.post('/activities', body),
  update: (id, body) => api.put(`/activities/${id}`, body),
  delete: (id) => api.delete(`/activities/${id}`),
};
