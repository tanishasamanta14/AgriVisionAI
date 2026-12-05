const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001'
).replace(/\/+$/, '')

/**
 * Fetch backend health check status from FastAPI.
 */
export async function checkBackendHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) {
    throw new Error(`Backend responded with status ${response.status}`)
  }

  return response.json()
}

export { API_BASE_URL }
