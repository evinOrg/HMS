import axios from "axios"

const BASE_URL = "http://localhost:3000/api"

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
})

// Add token to requests if it exists
axiosInstance.interceptors.request.use(
  (config) => {
    // Try to get token from localStorage first
    let token = localStorage.getItem("access_token")

    // If no token in localStorage, try to get from persisted Redux state
    if (!token) {
      try {
        const persistedState = localStorage.getItem("persist:root")
        if (persistedState) {
          const parsedState = JSON.parse(persistedState)
          if (parsedState.user) {
            const userState = JSON.parse(parsedState.user)
            if (userState.currentUser && userState.currentUser.access_token) {
              token = userState.currentUser.access_token
            }
          }
        }
      } catch (e) {
        // Silent fail - continue without token
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle 401 errors by clearing auth and redirecting to login
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth token and redirect to login
      localStorage.removeItem("access_token")
      localStorage.removeItem("persist:root")
      // Give a moment for cleanup before redirect
      setTimeout(() => {
        window.location.href = "/login"
      }, 100)
    }
    return Promise.reject(error)
  }
)

export default axiosInstance
