import axios from 'axios';
const API_URL = 'http://localhost:1337/api'; 

export const api = axios.create({
  baseURL: API_URL,
});

// Interceptor: Inyecta el token automáticamente si existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});