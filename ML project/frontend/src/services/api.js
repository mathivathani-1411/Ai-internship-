import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  studentLogin: (data) => api.post('/auth/student/login', data),
  studentRegister: (data) => api.post('/auth/student/register', data),
  employerLogin: (data) => api.post('/auth/employer/login', data),
  employerRegister: (data) => api.post('/auth/employer/register', data),
  adminLogin: (data) => api.post('/auth/admin/login', data),
};

export const studentAPI = {
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),
  getRecommendations: () => api.get('/student/recommendations'),
  getSkillGap: () => api.get('/student/skill-gap'),
  checkATS: (data) => api.post('/student/ats-check', data),
  getCareerGuidance: () => api.get('/student/career-guidance'),
  getApplications: () => api.get('/student/applications'),
  applyInternship: (id) => api.post(`/student/apply/${id}`),
};

export const employerAPI = {
  getProfile: () => api.get('/employer/profile'),
  postInternship: (data) => api.post('/employer/internship', data),
  getInternships: () => api.get('/employer/internships'),
  getMatchedCandidates: (id) => api.get(`/employer/matched/${id}`),
  shortlistCandidate: (data) => api.post('/employer/shortlist', data),
  getAnalytics: () => api.get('/employer/analytics'),
};

export const adminAPI = {
  getCompanies: () => api.get('/admin/companies'),
  approveCompany: (id) => api.put(`/admin/company/approve/${id}`),
  rejectCompany: (id) => api.put(`/admin/company/reject/${id}`),
  getInternships: () => api.get('/admin/internships'),
  verifyInternship: (id) => api.put(`/admin/internship/verify/${id}`),
  deleteInternship: (id) => api.delete(`/admin/internship/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
};

export default api;
