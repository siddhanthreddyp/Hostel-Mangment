import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
});

// Attach JWT to every request
API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────
export const authAPI = {
  login:    data => API.post('/auth/login', data),
  register: data => API.post('/auth/register', data),
};

// ── Hostels ───────────────────────────────────────
export const hostelAPI = {
  getAll:    ()       => API.get('/hostels'),
  getById:   id       => API.get(`/hostels/${id}`),
  getPaged:  params   => API.get('/hostels/paged', { params }),
  create:    data     => API.post('/hostels', data),
  update:    (id, d)  => API.put(`/hostels/${id}`, d),
  delete:    id       => API.delete(`/hostels/${id}`),
};

// ── Rooms ─────────────────────────────────────────
export const roomAPI = {
  getByHostel:          hostelId => API.get(`/rooms/hostel/${hostelId}`),
  getAvailableByHostel: hostelId => API.get(`/rooms/hostel/${hostelId}/available`),
  getById:              id       => API.get(`/rooms/${id}`),
  create:               (hostelId, data) => API.post(`/rooms/hostel/${hostelId}`, data),
  update:               (id, data) => API.put(`/rooms/${id}`, data),
  delete:               id       => API.delete(`/rooms/${id}`),
};

// ── Allocations ───────────────────────────────────
export const allocationAPI = {
  apply:       data   => API.post('/allocations/apply', data),
  getMy:       ()     => API.get('/allocations/my'),
  getMyHistory:()     => API.get('/allocations/my/history'),
  cancel:      id     => API.delete(`/allocations/${id}/cancel`),
  getAll:      params => API.get('/allocations', { params }),
  approve:     (id, remarks) => API.put(`/allocations/${id}/approve`, { remarks }),
  reject:      (id, remarks) => API.put(`/allocations/${id}/reject`, { remarks }),
};

// ── Waitlist ──────────────────────────────────────
export const waitlistAPI = {
  getAll:    () => API.get('/waitlist'),
  getMy:     () => API.get('/waitlist/my'),
  removeMe:  () => API.delete('/waitlist/my'),
};

// ── Ratings ───────────────────────────────────────
export const ratingAPI = {
  add:        (hostelId, data) => API.post(`/ratings/hostel/${hostelId}`, data),
  getByHostel: hostelId        => API.get(`/ratings/hostel/${hostelId}`),
  getSummary:  hostelId        => API.get(`/ratings/hostel/${hostelId}/summary`),
};

// ── Food Menu ─────────────────────────────────────
export const foodMenuAPI = {
  getByHostel: hostelId        => API.get(`/food-menu/hostel/${hostelId}`),
  save:        (hostelId, data) => API.post(`/food-menu/hostel/${hostelId}`, data),
  delete:      id              => API.delete(`/food-menu/${id}`),
};

// ── Dashboard ─────────────────────────────────────
export const dashboardAPI = {
  getAdminStats: () => API.get('/dashboard/admin/stats'),
};

// ── Chatbot ───────────────────────────────────────
export const chatbotAPI = {
  send: message => API.post('/chatbot/message', { message }),
};

export default API;
