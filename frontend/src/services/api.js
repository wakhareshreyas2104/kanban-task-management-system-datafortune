import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000' });

export const login = (email, password) =>
  API.post('/auth/login', { email, password });

export const getUsers = () => API.get('/auth/users');
export const getColumns = () => API.get('/columns/');
export const createColumn = (data) => API.post('/columns/', data);
export const updateColumn = (id, data) => API.put(`/columns/${id}`, data);
export const deleteColumn = (id) => API.delete(`/columns/${id}`);

export const getTasks = () => API.get('/tasks/');
export const createTask = (data) => API.post('/tasks/', data);
export const updateTask = (id, data) => API.put(`/tasks/${id}`, data);
export const deleteTask = (id) => API.delete(`/tasks/${id}`);
