import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios"

// Create axios instance
const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

// Token management
class TokenManager {
  private static TOKEN_KEY = "auth_token"
  private static USER_KEY = "auth_user"

  static setToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.TOKEN_KEY, token)
      // Mirror in a cookie so middleware.ts can protect pages server-side.
      const secure = window.location.protocol === "https:" ? "; Secure" : ""
      document.cookie = `${this.TOKEN_KEY}=${encodeURIComponent(token)}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax${secure}`
    }
  }

  static getToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem(this.TOKEN_KEY)
    }
    return null
  }

  static removeToken(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem(this.TOKEN_KEY)
      localStorage.removeItem(this.USER_KEY)
      document.cookie = `${this.TOKEN_KEY}=; Path=/; Max-Age=0; SameSite=Lax`
    }
  }

  static setUser(user: any): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user))
    }
  }

  static getUser(): any | null {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem(this.USER_KEY)
      return user ? JSON.parse(user) : null
    }
    return null
  }

  static isAuthenticated(): boolean {
    return !!this.getToken()
  }
}

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = TokenManager.getToken()

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Add timestamp for cache busting
    config.headers["X-Timestamp"] = Date.now().toString()

    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)

    return config
  },
  (error: AxiosError) => {
    console.error("Request interceptor error:", error)
    return Promise.reject(error)
  },
)

// Response interceptor for handling responses and errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  async (error: AxiosError) => {
    console.error(`❌ API Error: ${error.response?.status} ${error.config?.url}`)

    // Handle different error status codes
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          console.error("Unauthorized access - clearing token")
          TokenManager.removeToken()
          if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
            window.location.href = "/login"
          }
          break

        case 403:
          // Forbidden - user doesn't have permission
          console.error("Forbidden access")
          break

        case 404:
          // Not found
          console.error("Resource not found")
          break

        case 422:
          // Validation error
          console.error("Validation error:", error.response.data)
          break

        case 429:
          // Rate limit exceeded
          console.error("Rate limit exceeded")
          break

        case 500:
          // Server error
          console.error("Internal server error")
          break

        default:
          console.error("API error:", error.response.data)
      }
    } else if (error.request) {
      // Network error
      console.error("Network error - no response received")
    } else {
      // Request setup error
      console.error("Request setup error:", error.message)
    }

    return Promise.reject(error)
  },
)

export { TokenManager }
export default api
