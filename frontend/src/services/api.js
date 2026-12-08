import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    // Validate token format before sending (JWT has 3 parts separated by dots)
    if (token) {
      const tokenParts = token.split('.');
      if (tokenParts.length === 3 && token.trim().length > 10) {
        config.headers.Authorization = `Bearer ${token.trim()}`;
      } else {
        // Invalid token format - clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Don't send the request if token is invalid
        return Promise.reject(new Error('Invalid token format'));
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 (Unauthorized) and JWT errors
    if (error.response?.status === 401 || 
        error.response?.data?.message?.includes('jwt') ||
        error.response?.data?.message?.includes('token') ||
        error.message?.includes('Invalid token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/update-password', data),
};

// Accounts API
export const accountsAPI = {
  getAll: () => api.get('/accounts'),
  getById: (id) => api.get(`/accounts/${id}`),
  create: (data) => api.post('/accounts', data),
  update: (id, data) => api.put(`/accounts/${id}`, data),
  delete: (id) => api.delete(`/accounts/${id}`),
};

// Categories API
export const categoriesAPI = {
  getAll: (type) => api.get('/categories', { params: { type } }),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params) => api.get('/transactions', { params }),
  getById: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  createWithReceipt: (formData) => api.post('/transactions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
};

// Budgets API
export const budgetsAPI = {
  getAll: () => api.get('/budgets'),
  getById: (id) => api.get(`/budgets/${id}`),
  create: (data) => api.post('/budgets', data),
  update: (id, data) => api.put(`/budgets/${id}`, data),
  delete: (id) => api.delete(`/budgets/${id}`),
};

// Goals API
export const goalsAPI = {
  getAll: () => api.get('/goals'),
  getById: (id) => api.get(`/goals/${id}`),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  delete: (id) => api.delete(`/goals/${id}`),
  addContribution: (id, amount) => api.post(`/goals/${id}/contribute`, { amount }),
};

// Reports API
export const reportsAPI = {
  getSummary: (params) => api.get('/reports/summary', { params }),
  getCategoryBreakdown: (params) => api.get('/reports/by-category', { params }),
  getByMonth: (params) => api.get('/reports/by-month', { params }),
  getTrends: (params) => api.get('/reports/trends', { params }),
  exportReport: (params) => api.get('/reports/export', { params, responseType: 'blob' }),
};

// Dashboard API
export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
};

// Reminders API
export const remindersAPI = {
  getAll: (params) => api.get('/reminders', { params }),
  getById: (id) => api.get(`/reminders/${id}`),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  delete: (id) => api.delete(`/reminders/${id}`),
  send: (id) => api.post(`/reminders/${id}/send`),
};

// Split Transactions API
export const splitTransactionsAPI = {
  getAll: () => api.get('/split-transactions'),
  getByTransaction: (transactionId) => api.get(`/split-transactions/${transactionId}`),
  create: (transactionId, data) => api.post(`/split-transactions/${transactionId}`, data),
  markPaid: (transactionId, participantId) => api.post(`/split-transactions/${transactionId}/participants/${participantId}/paid`),
  delete: (transactionId) => api.delete(`/split-transactions/${transactionId}`),
};

// Subscriptions API
export const subscriptionsAPI = {
  getAll: (params) => api.get('/subscriptions', { params }),
  getUpcoming: (days) => api.get('/subscriptions/upcoming', { params: { days } }),
  getById: (id) => api.get(`/subscriptions/${id}`),
  create: (data) => api.post('/subscriptions', data),
  update: (id, data) => api.put(`/subscriptions/${id}`, data),
  delete: (id) => api.delete(`/subscriptions/${id}`),
  processBilling: (id) => api.post(`/subscriptions/${id}/process-billing`),
};

// Investments API
export const investmentsAPI = {
  getAll: (params) => api.get('/investments', { params }),
  getById: (id) => api.get(`/investments/${id}`),
  create: (data) => api.post('/investments', data),
  update: (id, data) => api.put(`/investments/${id}`, data),
  delete: (id) => api.delete(`/investments/${id}`),
  updatePrices: () => api.post('/investments/update-prices'),
};

// Tax API
export const taxAPI = {
  getSummary: (params) => api.get('/tax/summary', { params }),
  calculateEstimated: (params) => api.get('/tax/calculate', { params }),
  getCategories: (params) => api.get('/tax/categories', { params }),
  createCategory: (data) => api.post('/tax/categories', data),
  updateCategory: (id, data) => api.put(`/tax/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/tax/categories/${id}`),
};

// Currency API
export const currencyAPI = {
  convert: (params) => api.get('/currency/convert', { params }),
  getRate: (params) => api.get('/currency/rate', { params }),
  getRates: (params) => api.get('/currency/rates', { params }),
  convertAccounts: (currency) => api.get('/currency/accounts', { params: { target_currency: currency } }),
  setRate: (data) => api.post('/currency/rate', data),
};

// Insights API
export const insightsAPI = {
  generate: () => api.post('/insights/generate'),
  getAll: (params) => api.get('/insights', { params }),
  markRead: (id) => api.put(`/insights/${id}`),
  delete: (id) => api.delete(`/insights/${id}`),
};

// OCR API
export const ocrAPI = {
  processReceipt: (formData) => api.post('/ocr/process', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  processAndCreate: (formData) => api.post('/ocr/process-and-create', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export default api;
