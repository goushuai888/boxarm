import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api'

// 设置 axios 默认配置
axios.defaults.baseURL = API_BASE_URL
axios.defaults.timeout = 10000

// 创建一个专门用于认证的 axios 实例，减少控制台错误日志
const authAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  // 静默模式，减少错误日志
})

// 为认证实例添加请求拦截器
authAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 为认证实例添加响应拦截器
authAxios.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // 对于认证错误，创建简洁的错误对象
    if (error.response?.status === 401 || error.response?.status === 404) {
      const simpleError = {
        response: {
          status: error.response.status,
          data: error.response.data
        },
        message: error.message,
        code: error.code
      }
      return Promise.reject(simpleError)
    }
    return Promise.reject(error)
  }
)

// 请求拦截器
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
axios.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // 检查是否是登录相关请求
    const isAuthRequest = error.config?.url?.includes('/auth/login') || 
                         error.config?.url?.includes('/auth/register')
    
    if (error.response?.status === 401) {
      // 检查是否是登录API的401错误
      const isLoginRequest = error.config?.url?.includes('/auth/login')
      
      if (!isLoginRequest) {
        // 只有非登录请求的401错误才清除token并跳转
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    }
    
    // 对于认证请求的错误，静默处理，不在控制台显示详细错误
    if (isAuthRequest && (error.response?.status === 401 || error.response?.status === 404)) {
      // 创建一个新的错误对象，不包含原始的网络错误信息
      const cleanError = new Error(error.message)
      cleanError.response = error.response
      cleanError.code = error.code
      return Promise.reject(cleanError)
    }
    
    return Promise.reject(error)
  }
)

// 认证相关 API
export const authApi = {
  // 用户登录
  login: (credentials: { username: string; password: string }) => {
    return authAxios.post('/auth/login', credentials)
  },

  // 用户注册
  register: (data: { username: string; email: string; password: string; role?: string }) => {
    return authAxios.post('/auth/register', data)
  },

  // 用户登出
  logout: () => {
    return authAxios.post('/auth/logout')
  },

  // 获取用户信息
  getProfile: () => {
    return authAxios.get('/auth/me')
  },

  // 更新用户信息
  updateProfile: (data: { username?: string; email?: string }) => {
    return authAxios.put('/auth/profile', data)
  },

  // 修改密码
  changePassword: (data: { oldPassword: string; newPassword: string }) => {
    return authAxios.post('/auth/change-password', data)
  },

  // 刷新token
  refreshToken: () => {
    return authAxios.post('/auth/refresh-token')
  },

  // 检查邮箱是否可用
  checkEmailAvailability: (email: string) => {
    return authAxios.post('/auth/check-email', { email })
  },

  // 检查用户名是否可用
  checkUsernameAvailability: (username: string) => {
    return authAxios.post('/auth/check-username', { username })
  }
}

// 设备相关 API
export const deviceApi = {
  // 获取设备列表
  getDevices: (params?: Record<string, unknown>) => {
    return axios.get('/devices', { params })
  },

  // 获取设备统计
  getStats: () => {
    return axios.get('/devices/statistics')
  },

  // 获取在线设备
  getOnlineDevices: () => {
    return axios.get('/devices/online')
  },

  // 获取离线设备
  getOfflineDevices: () => {
    return axios.get('/devices/offline')
  },

  // 获取设备详情
  getDevice: (id: number) => {
    return axios.get(`/devices/${id}`)
  },

  // 创建设备
  createDevice: (data: Record<string, unknown>) => {
    return axios.post('/devices', data)
  },

  // 更新设备
  updateDevice: (id: number, data: Record<string, unknown>) => {
    return axios.put(`/devices/${id}`, data)
  },

  // 删除设备
  deleteDevice: (id: number) => {
    return axios.delete(`/devices/${id}`)
  },

  // 批量更新设备状态
  batchUpdateStatus: (data: { deviceIds: number[]; status: string }) => {
    return axios.post('/devices/batch-update-status', data)
  }
}

// 系统监控相关 API
export const systemApi = {
  // 健康检查
  health: () => {
    return axios.get('/health', { baseURL: 'http://localhost:3000' })
  },

  // 获取系统日志
  getLogs: (params?: Record<string, unknown>) => {
    return axios.get('/system/logs', { params })
  },

  // 创建系统日志
  createLog: (data: { deviceId: string; level: string; message: string; data?: any }) => {
    return axios.post('/system/logs', data)
  },

  // 获取日志统计
  getLogStats: () => {
    return axios.get('/system/logs/statistics')
  },

  // 获取最近错误
  getRecentErrors: () => {
    return axios.get('/system/logs/recent-errors')
  },

  // 获取设备实时指标
  getRealtimeMetrics: (deviceId: string) => {
    return axios.get(`/system/device/${deviceId}/realtime-metrics`)
  },

  // 删除日志
  deleteLog: (id: number) => {
    return axios.delete(`/system/logs/${id}`)
  },

  // 清理旧日志
  clearOldLogs: () => {
    return axios.post('/system/logs/clear-old')
  }
}

export default {
  authApi,
  deviceApi,
  systemApi
}