const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function http(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')

  const publicPaths = [
    '/auth/login',
    '/auth/register',
    '/forgot-password',
    '/reset-password',
  ]

  const headers = {
    'Content-Type': 'application/json',
  }

  if (token && !publicPaths.includes(path)) {
    headers.Authorization = `Bearer ${token}`
  }

  let res

  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Unable to connect to the server. Please try again.')
  }

  if (res.status === 401 && !publicPaths.includes(path)) {
    window.dispatchEvent(new Event('unauthorized'))
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))

    let message = 'Request failed. Please try again.'

    if (typeof error.detail === 'string') {
      message = error.detail
    } else if (Array.isArray(error.detail)) {
      message = 'Invalid input. Please check the entered data.'
    }

    throw new Error(message)
  }

  if (res.status === 204) {
    return null
  }

  return res.json()
}

const real = {
  login: (body) =>
    http('/auth/login', {
      method: 'POST',
      body,
    }),

  register: (body) =>
    http('/auth/register', {
      method: 'POST',
      body,
    }),

  forgotPassword: (body) =>
    http('/forgot-password', {
      method: 'POST',
      body,
    }),

  resetPassword: (body) =>
    http('/reset-password', {
      method: 'POST',
      body,
    }),

  me: () =>
    http('/auth/me'),

  changePassword: (body) =>
    http('/auth/change-password', {
      method: 'POST',
      body,
    }),

  stats: () =>
    http('/dashboard/stats'),

  predict: (body) =>
    http('/predict', {
      method: 'POST',
      body,
    }),

  transactions: () =>
    http('/transactions'),

  alerts: () =>
    http('/alerts'),

  resolveAlert: (id) =>
    http(`/alerts/${id}/resolve`, {
      method: 'PATCH',
    }),

  createReport: (days) =>
    http('/reports', {
      method: 'POST',
      body: { days },
    }),

  reports: () =>
    http('/reports'),

  users: () =>
    http('/users'),

  setRole: (id, role) =>
    http(`/users/${id}`, {
      method: 'PATCH',
      body: { role },
    }),
}

export const api = real