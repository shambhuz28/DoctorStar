export const API_BASE_URL = 'https://star-management-backend.onrender.com/api'
const ADMIN_TOKEN_KEY = 'starRecruitersAdminToken'

export function getAdminToken() {
  return window.localStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token) {
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token)
}

export function clearAdminToken() {
  window.localStorage.removeItem(ADMIN_TOKEN_KEY)
}

async function request(path, options = {}) {
  const { auth = false, headers = {}, body, ...fetchOptions } = options
  const token = auth ? getAdminToken() : ''
  const isFormData = body instanceof FormData
  const response = await fetch(API_BASE_URL + path, {
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
    body,
    ...fetchOptions,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'API request failed')
  }

  return data
}

export const api = {
  loginAdmin: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminProfile: () => request('/auth/me', { auth: true }),
  getJobs: () => request('/jobs'),
  getJob: (id) => request('/jobs/' + id),
  createJob: (payload) => request('/jobs', { auth: true, method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) => request('/jobs/' + id, { auth: true, method: 'PUT', body: JSON.stringify(payload) }),
  deleteJob: (id) => request('/jobs/' + id, { auth: true, method: 'DELETE' }),
  getApplications: () => request('/applications', { auth: true }),
  getApplicationResumeUrl: (id) => request('/applications/' + id + '/resume-url', { auth: true }),
  createApplication: (payload) => request('/applications', { method: 'POST', body: payload instanceof FormData ? payload : JSON.stringify(payload) }),
  updateApplication: (id, payload) => request('/applications/' + id, { auth: true, method: 'PUT', body: JSON.stringify(payload) }),
  deleteApplication: (id) => request('/applications/' + id, { auth: true, method: 'DELETE' }),
  createContact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
}
