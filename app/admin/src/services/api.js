import axios from 'axios';
import router from '../router';
export const BASE_URL = 'https://final-project-hhy8.onrender.com';
// สร้าง axios instance
const api = axios.create({
  baseURL: '${BASE_URL}/api',
  timeout: 10000,
});

/* =========================
   REQUEST INTERCEPTOR
   ========================= */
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

/* =========================
   RESPONSE INTERCEPTOR
   ========================= */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // ถ้า token หมดอายุ หรือไม่ถูกต้อง
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      router.push('/'); // กลับไปหน้า Login
    }

    return Promise.reject(error);
  }
);

export default api;
