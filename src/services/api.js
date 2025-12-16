// src/services/api.js
import axios from 'axios';

// ---------------------------------------------------
// Base URL – change if your server runs on a different host/port
// ---------------------------------------------------
const API_URL = process.env.REACT_APP_API_URL || 'https://backend-inventory-two.vercel.app/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ---------------------------------------------------------------------
// PRODUCTS API
// ---------------------------------------------------------------------
export const productAPI = {
  // GET /api/products?page=&limit=&category=&minStock=
  getAll: (page = 1, limit = 10, filters = {}) => {
    const qs = new URLSearchParams({
      page,
      limit,
      ...filters,
    }).toString();
    return api.get(`/products?${qs}`);
  },

  // GET /api/products/:id
  getById: (id) => api.get(`/products/${id}`),

  // POST /api/products
  create: (payload) => api.post('/products', payload),

  // PUT /api/products/:id
  update: (id, payload) => api.put(`/products/${id}`, payload),

  // DELETE /api/products/:id
  delete: (id) => api.delete(`/products/${id}`),

  // PATCH /api/products/:id/stock
  updateStock: (id, payload) => api.patch(`/products/${id}/stock`, payload),
};

// ---------------------------------------------------------------------
// SUPPLIERS API
// ---------------------------------------------------------------------
export const supplierAPI = {
  getAll: (page = 1, limit = 10) => api.get(`/suppliers?page=${page}&limit=${limit}`),

  getById: (id) => api.get(`/suppliers/${id}`),

  create: (payload) => api.post('/suppliers', payload),

  update: (id, payload) => api.put(`/suppliers/${id}`, payload),

  delete: (id) => api.delete(`/suppliers/${id}`),

  // GET /api/suppliers/:id/orders
  getOrders: (supplierId) => api.get(`/suppliers/${supplierId}/orders`),
};

// ---------------------------------------------------------------------
// ORDERS API
// ---------------------------------------------------------------------
export const orderAPI = {
  // GET /api/orders?page=&limit=&status=
  getAll: (page = 1, limit = 10, status) => {
    const qs = new URLSearchParams({ page, limit, ...(status && { status }) }).toString();
    return api.get(`/orders?${qs}`);
  },

  getById: (id) => api.get(`/orders/${id}`),

  // POST /api/orders
  create: (payload) => api.post('/orders', payload),

  // PUT /api/orders/:id
  update: (id, payload) => api.put(`/orders/${id}`, payload),

  // PATCH /api/orders/:id/status
  updateStatus: (id, payload) => api.patch(`/orders/${id}/status`, payload),

  // DELETE /api/orders/:id
  delete: (id) => api.delete(`/orders/${id}`),
};

// ---------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------
export const checkAPIHealth = () => api.get('/health');

export default api;
