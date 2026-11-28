import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getServices = (category) =>
  api.get('/services', { params: category ? { category } : {} }).then((res) => res.data);

export const getLocations = () => api.get('/locations').then((res) => res.data);
