import axios from 'axios';

export const TOKEN_KEY = 'pawplan_token';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const errorMessage = (err) =>
  err.response?.data?.message || 'Something went wrong. Please try again.';

export const getServices = (category) =>
  api.get('/services', { params: category ? { category } : {} }).then((res) => res.data);

export const getLocations = () => api.get('/locations').then((res) => res.data);

export const register = (details) => api.post('/auth/register', details).then((res) => res.data);

export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then((res) => res.data);

export const getMe = () => api.get('/auth/me').then((res) => res.data.user);

export const getPets = () => api.get('/pets').then((res) => res.data);

export const createPet = (pet) => api.post('/pets', pet).then((res) => res.data);

export const updatePet = (id, pet) => api.put(`/pets/${id}`, pet).then((res) => res.data);

export const deletePet = (id) => api.delete(`/pets/${id}`).then((res) => res.data);

export const addVaccine = (petId, vaccine) =>
  api.post(`/pets/${petId}/vaccines`, vaccine).then((res) => res.data);

export const removeVaccine = (petId, vaccineId) =>
  api.delete(`/pets/${petId}/vaccines/${vaccineId}`).then((res) => res.data);

export const getGroomers = (location) =>
  api.get('/groomers', { params: location ? { location } : {} }).then((res) => res.data);

export const getAvailability = (params) =>
  api.get('/bookings/availability', { params }).then((res) => res.data);

export const createBooking = (booking) => api.post('/bookings', booking).then((res) => res.data);

export const getMyBookings = () => api.get('/bookings').then((res) => res.data);

export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`).then((res) => res.data);

export const getSchedule = (location, date) =>
  api.get('/staff/schedule', { params: { location, date } }).then((res) => res.data);

export const updateBookingStatus = (id, status) =>
  api.put(`/staff/bookings/${id}/status`, { status }).then((res) => res.data);

export const createService = (service) => api.post('/services', service).then((res) => res.data);

export const updateService = (id, service) => api.put(`/services/${id}`, service).then((res) => res.data);

export const deleteService = (id) => api.delete(`/services/${id}`).then((res) => res.data);
