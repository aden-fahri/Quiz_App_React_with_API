import axios from 'axios';

const api = axios.create({
  // Vite proxy meneruskan ke http://127.0.0.1:8000
  baseURL: '/api',
  timeout: 30000, // diperpanjang ke 30 detik
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);


// Global error interceptor
api.interceptors.response.use(
  response => response,
  error => {
    if (error.code === 'ECONNABORTED') {
      console.error('[API Timeout] Request timed out. Pastikan server Laravel berjalan.');
    } else {
      console.error('[API Error]', error.response?.status, error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

// ──────────────────────────────────────────
// Admin - Categories
// ──────────────────────────────────────────
export const getAdminCategories = () => api.get('/admin/categories');
export const createCategory     = (data) => api.post('/admin/categories', data);
export const updateCategory     = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategory     = (id) => api.delete(`/admin/categories/${id}`);

// ──────────────────────────────────────────
// Admin - Questions
// ──────────────────────────────────────────
export const getAdminQuestions = () => api.get('/admin/questions');
export const createQuestion    = (data) => api.post('/admin/questions', data);
export const updateQuestion    = (id, data) => api.put(`/admin/questions/${id}`, data);
export const deleteQuestion    = (id) => api.delete(`/admin/questions/${id}`);

// ──────────────────────────────────────────
// Public - Quiz
// ──────────────────────────────────────────
export const getCategories = () => api.get('/categories');
export const getQuestions  = (categoryId) => api.get(`/quiz/questions?category_id=${categoryId}`);
export const submitQuiz    = (data) => api.post('/quiz/submit', data);
export const getResult     = (id) => api.get(`/quiz/result/${id}`);

export default api;