import axios from 'axios';

// Base API URL - points to your backend
const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me')
};

// Listings API calls
export const listingsAPI = {
  getAll: (params) => api.get('/listings', { params }),
  getById: (id) => api.get(`/listings/${id}`),
  create: (listingData) => api.post('/listings', listingData),
  update: (id, listingData) => api.put(`/listings/${id}`, listingData),
  delete: (id) => api.delete(`/listings/${id}`),
  getMyListings: () => api.get('/listings/my/listings'),
  incrementView: (id) => api.put(`/listings/${id}/view`),   // track page view
  toggleSave: (id) => api.put(`/listings/${id}/save`),      // save / unsave
  getSaved: () => api.get('/listings/saved/me'),             // fetch user's saved listings
};

// Offers API calls
export const offersAPI = {
  create: (offerData) => api.post('/offers', offerData),
  getReceived: () => api.get('/offers/received'),
  getMade: () => api.get('/offers/made'),
  accept: (id) => api.put(`/offers/${id}/accept`),
  reject: (id) => api.put(`/offers/${id}/reject`)
};

// Orders API calls
export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  getMyOrders: () => api.get('/orders/my-orders'),
  complete: (id) => api.put(`/orders/${id}/complete`),
  cancel: (id) => api.put(`/orders/${id}/cancel`),
  createCheckout: (id) => api.post(`/orders/${id}/create-checkout`),
  confirmPayment: (id, sessionId) => api.post(`/orders/${id}/confirm-payment`, { sessionId }),
};

// Admin API calls
export const adminAPI = {
  getAllUsers: () => api.get('/admin/users'),
  getAllListings: () => api.get('/admin/listings'),
  getAllOffers: () => api.get('/admin/offers'),
  getAllOrders: () => api.get('/admin/orders'),
  getStats: () => api.get('/admin/stats'),
  banUser: (id) => api.put(`/admin/users/${id}/ban`),
  unbanUser: (id) => api.put(`/admin/users/${id}/unban`),
  deleteListing: (id) => api.delete(`/admin/listings/${id}`)
};

export default api;