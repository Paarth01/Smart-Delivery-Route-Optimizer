import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const optimizeRoute = async (data) => {
  try {
    const response = await api.post('/optimize-route', data)
    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.detail || 'Failed to optimize route')
    } else if (error.request) {
      throw new Error('Unable to connect to the server. Please ensure the backend is running.')
    } else {
      throw new Error(error.message || 'An unexpected error occurred')
    }
  }
}

export const healthCheck = async () => {
  try {
    const response = await api.get('/health')
    return response.data
  } catch (error) {
    throw new Error('Backend service is unavailable')
  }
}

