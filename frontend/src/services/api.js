import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  verifyOTP: (data) => api.post('/auth/verify-otp/', data),
  resendOTP: (data) => api.post('/auth/resend-otp/', data),
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/profile/'),
  updateProfile: (data) => api.put('/profile/', data),
  getDashboard: () => api.get('/dashboard/'),
};

// Pregnancy journey APIs
export const pregnancyAPI = {
  getStartDate: () => api.get('/pregnancy-start-date/'),
  saveStartDate: (data) => api.post('/pregnancy-start-date/', data),
  getDailyMessage: (params) => api.get('/daily-baby-message/', { params }),
  getTimeline: () => api.get('/daily-baby-timeline/'),
};

// Health Log APIs
export const healthAPI = {
  getLogs: () => api.get('/health-logs/'),
  createLog: (data) => api.post('/health-logs/', data),
};

// Doctor APIs
export const doctorAPI = {
  getPatients: () => api.get('/patients/'),
  getPatientDetail: (id) => api.get(`/patients/${id}/`),
  getAdvice: () => api.get('/doctor-advice/'),
  sendAdvice: (data) => api.post('/doctor-advice/', data),
};

// SOS APIs
export const sosAPI = {
  getAlerts: () => api.get('/sos/'),
  createAlert: (data) => api.post('/sos/', data),
};

// Badge APIs
export const badgeAPI = {
  getBadges: () => api.get('/badges/'),
};

// AI/ML APIs
export const aiAPI = {
  predictDiet: () => api.post('/predict-diet/'),
  predictRisk: () => api.post('/predict-risk/'),
  analyzeSentiment: (data) => api.post('/sentiment/', data),
};

export default api;
