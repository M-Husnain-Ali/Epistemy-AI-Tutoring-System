import axios from 'axios';
import { AuthResponse, Session, User, Payment, QuizAttempt } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors and other common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      console.error('Access forbidden');
    } else if (error.response?.status >= 500) {
      console.error('Server error:', error.response.data);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login/', { email, password }),
  
  register: (userData: {
    username: string;
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
    user_type: 'tutor' | 'student';
  }) => api.post<AuthResponse>('/auth/register/', userData),
  
  profile: () => api.get<User>('/auth/profile/'),
  
  updateProfile: (userData: Partial<User>) =>
    api.put<{user: User; message: string}>('/auth/profile/update/', userData),
  
  forgotPassword: (email: string, username: string) =>
    api.post<{message: string; uid: string; token: string; user_name: string}>('/auth/forgot-password/', { email, username }),
  
  resetPassword: (uidb64: string, token: string, password: string, password_confirm: string) =>
    api.post<{message: string}>(`/auth/reset-password/${uidb64}/${token}/`, { password, password_confirm }),
  
  // Public endpoint for tutor landing pages
  getTutorByUsername: (username: string) =>
    api.get<{tutor: User & {total_sessions: number}}>(`/auth/tutor/${username}/`),
};

// Sessions API
export const sessionsAPI = {
  list: () => api.get<Session[]>('/sessions/'),
  
  get: (id: number) => api.get<Session>(`/session/${id}/`),
  
  create: (sessionData: FormData) =>
    api.post<Session>('/upload-session/', sessionData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  update: (id: number, sessionData: Partial<Session>) =>
    api.put<Session>(`/session/${id}/`, sessionData),
  
  delete: (id: number) => api.delete(`/session/${id}/`),
  
  share: (id: number, studentId?: number, isShared: boolean = true) =>
    api.put(`/session/${id}/share/`, { student_id: studentId, is_shared: isShared }),
  
  exportPDF: (id: number) =>
    api.post(`/export/${id}/pdf/`, {}, { responseType: 'blob' }),
  
  submitQuiz: (sessionId: number, answers: any[]) =>
    api.post<{ quiz_attempt: QuizAttempt; message: string }>(
      `/session/${sessionId}/quiz/submit/`,
      { answers }
    ),
  
  // Specific endpoints for tutors and students
  tutorSessions: () => api.get<Session[]>('/tutor/sessions/'),
  studentSessions: () => api.get<Session[]>('/student/sessions/'),
};

// Payments API
export const paymentsAPI = {
  list: () => api.get<Payment[]>('/payments/'),
  
  get: (id: number) => api.get<Payment>(`/payment/${id}/`),
  
  toggleStatus: (sessionId: number, amount?: number) =>
    api.post(`/payment/${sessionId}/toggle/`, { amount }),
  
  process: (sessionId: number, amount: number, paymentMethod: string = 'credit_card') =>
    api.post(`/payment/${sessionId}/process/`, {
      amount,
      payment_method: paymentMethod,
    }),
  
  tutorEarnings: () =>
    api.get<{
      total_earnings: number;
      total_paid_sessions: number;
      average_per_session: number;
      payments: Payment[];
    }>('/tutor/earnings/'),
};

// Users API
export const usersAPI = {
  list: (userType?: 'tutor' | 'student') =>
    api.get<User[]>('/auth/users/', { params: userType ? { user_type: userType } : {} }),
};

export default api; 