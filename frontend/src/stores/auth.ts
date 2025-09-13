import { defineStore } from 'pinia'
import { authApi } from '@/services/realApi'

interface User {
  id: number
  username: string
  email?: string
  role?: string
  createdAt?: string
  updatedAt?: string
}

interface LoginCredentials {
  username: string
  password: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}


export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    isLoading: false
  }),

  getters: {
    isLoggedIn: (state) => !!state.token && state.isAuthenticated,
    currentUser: (state) => state.user
  },

  actions: {
    async login(credentials: LoginCredentials): Promise<boolean> {
      try {
        this.isLoading = true
        
        // 使用真实 API
        const response = await authApi.login(credentials)
        
        if (response.success) {
          const { token, user } = response.data
          
          this.token = token
          this.user = user
          this.isAuthenticated = true
          
          localStorage.setItem('token', token)
          
          return true
        } else {
          throw new Error(response.message || '登录失败')
        }
      } catch (error: any) {
        
        // 优先使用后端返回的中文错误信息
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message)
        } else if (error.response?.status === 404) {
          throw new Error('用户名不存在，请检查用户名或前往注册')
        } else if (error.response?.status === 401) {
          throw new Error('密码错误，请重新输入')
        } else if (error.response?.status === 500) {
          throw new Error('服务器错误，请稍后重试')
        } else if (error.code === 'NETWORK_ERROR' || !error.response) {
          throw new Error('网络连接失败，请检查网络')
        } else if (error.message) {
          throw new Error(error.message)
        } else {
          throw new Error('登录失败，请重试')
        }
      } finally {
        this.isLoading = false
      }
    },

    async logout(): Promise<void> {
      try {
        if (this.token) {
          // 调用真实API
          await authApi.logout()
        }
      } catch (error) {
        // 登出请求失败也继续清理本地状态
      } finally {
        this.token = null
        this.user = null
        this.isAuthenticated = false
        
        localStorage.removeItem('token')
        localStorage.removeItem('rememberMe')
        localStorage.removeItem('username')
      }
    },

    async checkAuth(): Promise<void> {
      const token = localStorage.getItem('token')
      if (!token) return

      try {
        // 使用真实 API
        const response = await authApi.getProfile()
        
        if (response.success) {
          this.token = token
          this.user = response.data
          this.isAuthenticated = true
        } else {
          this.logout()
        }
      } catch (error) {
        // 认证检查失败，清理状态
        this.logout()
      }
    },

    updateUser(userData: User) {
      this.user = userData
    },

    async initializeAuth() {
      const token = localStorage.getItem('token')
      if (token) {
        this.token = token
        await this.checkAuth()
      }
    }
  }
})