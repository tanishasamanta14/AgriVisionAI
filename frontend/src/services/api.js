const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim()
const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
  configuredApiBaseUrl
)
const isBrowserLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

const API_BASE_URL = (
  configuredApiBaseUrl && (!isLocalTarget || (import.meta.env.DEV && isBrowserLocalhost))
    ? configuredApiBaseUrl
    : import.meta.env.DEV && isBrowserLocalhost
      ? 'http://127.0.0.1:8001'
      : ''
).replace(/\/+$/, '')

const API_V1_PREFIX = '/api/v1'

export class ApiError extends Error {
  constructor(message, status, detail = '') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail || message
  }
}

async function apiRequest(path, { token, headers = {}, ...rest } = {}) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${API_V1_PREFIX}${path}`, {
    ...rest,
    headers: requestHeaders,
  })

  if (response.status === 204) {
    return null
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const detail = payload?.detail || `Request failed with status ${response.status}`
    if (response.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('agrivision:auth-expired'))
    }
    throw new ApiError(detail, response.status, detail)
  }

  return payload
}

export function checkBackendHealth(signal) {
  return apiRequest('/health', { method: 'GET', signal })
}

export function demoLoginRequest(email, password) {
  return apiRequest('/auth/demo-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
}

export function fetchCurrentUserProfile(token, signal) {
  return apiRequest('/auth/me', { method: 'GET', token, signal })
}

export function updateCurrentUserProfile(token, body) {
  return apiRequest('/auth/me', {
    method: 'PATCH',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function fetchDashboardSummary(token, signal) {
  return apiRequest('/dashboard/summary', { method: 'GET', token, signal })
}

export function fetchDashboardAnalytics(token, days = 7, signal) {
  return apiRequest(`/dashboard/analytics?days=${days}`, {
    method: 'GET',
    token,
    signal,
  })
}

export function fetchPlants(token, signal) {
  return apiRequest('/plants', { method: 'GET', token, signal })
}

export function createPlant(token, body) {
  return apiRequest('/plants', {
    method: 'POST',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function updatePlant(token, plantId, body) {
  return apiRequest(`/plants/${encodeURIComponent(plantId)}`, {
    method: 'PATCH',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function deletePlant(token, plantId) {
  return apiRequest(`/plants/${encodeURIComponent(plantId)}`, {
    method: 'DELETE',
    token,
  })
}

export function fetchScans(token, signal) {
  return apiRequest('/scans', { method: 'GET', token, signal })
}

export function createScanRecord(token, body) {
  return apiRequest('/scans', {
    method: 'POST',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function analyzePlantScan(token, body) {
  return apiRequest('/scans/analyze', {
    method: 'POST',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function sendAgronomistChat(token, body) {
  return apiRequest('/ai/chat', {
    method: 'POST',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function fetchDiseaseAnalytics(token, signal) {
  return apiRequest('/diseases/analytics', { method: 'GET', token, signal })
}

export function fetchRecommendations(token, signal) {
  return apiRequest('/recommendations', { method: 'GET', token, signal })
}

export function updateRecommendationStatus(token, recommendationId, isCompleted) {
  return apiRequest(`/recommendations/${encodeURIComponent(recommendationId)}`, {
    method: 'PATCH',
    token,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_completed: isCompleted }),
  })
}

export function fetchNotifications(token, signal) {
  return apiRequest('/notifications', { method: 'GET', token, signal })
}

export function markNotificationRead(token, notificationId) {
  return apiRequest(`/notifications/${encodeURIComponent(notificationId)}/read`, {
    method: 'PATCH',
    token,
  })
}

export function markAllNotificationsRead(token) {
  return apiRequest('/notifications/read-all', {
    method: 'PATCH',
    token,
  })
}

export function deleteNotification(token, notificationId) {
  return apiRequest(`/notifications/${encodeURIComponent(notificationId)}`, {
    method: 'DELETE',
    token,
  })
}

export function clearAllNotifications(token) {
  return apiRequest('/notifications', {
    method: 'DELETE',
    token,
  })
}

export function fetchWeatherRisk(
  token,
  location = '',
  signal,
  coords = null,
  language = 'en'
) {
  const params = new URLSearchParams()
  if (location) params.set('location', location)
  if (coords && typeof coords.lat === 'number' && typeof coords.lon === 'number') {
    params.set('lat', String(coords.lat))
    params.set('lon', String(coords.lon))
  }
  if (language) params.set('language', language)
  const query = params.toString() ? `?${params.toString()}` : ''
  return apiRequest(`/weather/risk${query}`, { method: 'GET', token, signal })
}

export { API_BASE_URL, API_V1_PREFIX, apiRequest }
