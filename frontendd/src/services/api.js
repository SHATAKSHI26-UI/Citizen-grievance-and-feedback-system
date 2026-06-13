import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('token');
  },
};

// Complaint Services
export const complaintService = {
  getAllComplaints: () => api.get('/complaints'),
  getComplaintById: (id) => api.get(`/complaints/${id}`),
  createComplaint: (data) => api.post('/complaints', data),
  updateComplaintStatus: (id, status) => api.put(`/complaints/${id}/status`, { status }),
  addResponse: (id, response) => api.post(`/complaints/${id}/responses`, response),
  getDepartmentComplaints: (departmentId) => api.get(`/complaints/department/${departmentId}`),
};

// Department Services
export const departmentService = {
  getAllDepartments: () => api.get('/departments'),
  getDepartmentById: (id) => api.get(`/departments/${id}`),
  getDepartmentOfficials: (id) => api.get(`/departments/${id}/officials`),
  getDepartmentStats: (id) => api.get(`/departments/${id}/stats`),
};

// Analytics Services
export const analyticsService = {
  getDashboardStats: () => api.get('/analytics/dashboard'),
  getComplaintStats: () => api.get('/analytics/complaints'),
  getDepartmentPerformance: (id) => api.get(`/analytics/departments/${id}/performance`),
};

export default api; 