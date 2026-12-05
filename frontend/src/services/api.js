const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL
const API_BASE_URL = (
  configuredApiBaseUrl !== undefined && configuredApiBaseUrl !== ''
    ? configuredApiBaseUrl
    : import.meta.env.DEV
      ? 'http://127.0.0.1:8001'
      : ''
).replace(/\/+$/, '')

const API_V1_PREFIX = '/api/v1'

/**
 * Shared fetch helper ready for future Supabase Bearer token injection (Phase 3+).
 */
async function apiRequest(path, options = {}) {
  const { headers = {}, ...rest } = options
  const response = await fetch(`${API_BASE_URL}${API_V1_PREFIX}${path}`, {
    ...rest,
    headers: {
      Accept: 'application/json',
      ...headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`)
  }

  return response.json()
}

/**
 * Fetch backend health check status from FastAPI.
 */
export async function checkBackendHealth(signal) {
  return apiRequest('/health', {
    method: 'GET',
    signal,
  })
}

export { API_BASE_URL, API_V1_PREFIX, apiRequest }
