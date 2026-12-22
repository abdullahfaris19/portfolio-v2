
import api from './api'

export const getBackendHealth = async (signal) => {
  const response = await api.get('/health', {
    signal,
  })

  return response.data
}
