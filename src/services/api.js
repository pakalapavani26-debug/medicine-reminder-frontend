import axios from 'axios'

const BASE_URL = '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

// ─── Users ────────────────────────────────────────────────
export const userApi = {
  create: (data) => api.post('/users', data),
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
}

// ─── Medicines ────────────────────────────────────────────
export const medicineApi = {
  add: (userId, data) => api.post(`/medicines/user/${userId}`, data),
  getByUser: (userId) => api.get(`/medicines/user/${userId}`),
  getActiveByUser: (userId) => api.get(`/medicines/user/${userId}/active`),
  getById: (id) => api.get(`/medicines/${id}`),
  update: (id, data) => api.put(`/medicines/${id}`, data),
  toggleActive: (id) => api.patch(`/medicines/${id}/toggle`),
  delete: (id) => api.delete(`/medicines/${id}`),
}

// ─── Reminders ────────────────────────────────────────────
export const reminderApi = {
  create: (medicineId, data) => api.post(`/reminders/medicine/${medicineId}`, data),
  getByUser: (userId) => api.get(`/reminders/user/${userId}`),
  getByUserAndStatus: (userId, status) => api.get(`/reminders/user/${userId}/status/${status}`),
  getTodayByUser: (userId) => api.get(`/reminders/user/${userId}/today`),
  getByMedicine: (medicineId) => api.get(`/reminders/medicine/${medicineId}`),
  markTaken: (id) => api.patch(`/reminders/${id}/taken`),
  markMissed: (id) => api.patch(`/reminders/${id}/missed`),
  snooze: (id, minutes = 10) => api.patch(`/reminders/${id}/snooze?minutes=${minutes}`),
  delete: (id) => api.delete(`/reminders/${id}`),
}

export default api
