import api from './api'

export async function getBackendHealth(signal) {
  const response = await api.get(
    '/health',
    { signal }
  )

  return response.data
}

export async function getDatabaseReadiness(signal) {
  const response = await api.get(
    '/health/ready',
    {
      signal,

      validateStatus: (status) =>
        status === 200 || status === 503,
    }
  )

  return response.data
}