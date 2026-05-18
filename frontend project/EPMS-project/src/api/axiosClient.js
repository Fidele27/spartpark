import axios from 'axios'
import { API_BASE } from '../utils/constants'

const axiosClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Simple interceptors - no error messages
axiosClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

axiosClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.data) {
      return Promise.reject(err.response.data)
    }
    // For network errors, reject with a proper error message
    return Promise.reject({ message: 'Network Error - Unable to connect to server' })
  }
)

export default axiosClient
