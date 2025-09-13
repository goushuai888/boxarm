import axios from 'axios'

const API_BASE_URL = 'http://localhost:3000/api'

// 设置 axios 默认配置
axios.defaults.baseURL = API_BASE_URL
axios.defaults.timeout = 10000

// Mock 设备数据
const MOCK_DEVICES = [
  {
    id: 1,
    device_id: 'DEV_001_SERVER',
    device_name: '主服务器-01',
    status: 'online',
    ip_address: '192.168.1.10',
    mac_address: '00:11:22:33:44:55',
    last_heartbeat: '2024-01-12 14:28:00',
    created_at: '2023-11-15 09:30:00',
    updated_at: '2024-01-12 14:28:00',
    order_number: 1,
    system_info: '{"os":"Linux","version":"Ubuntu 22.04","arch":"x86_64"}',
    remarks: '主要数据库服务器，负责核心业务处理',
    uptime: 892345,
    cpu_usage: 45,
    memory_usage: 67,
    disk_usage: 34,
    temperature: 42
  },
  {
    id: 2,
    device_id: 'DEV_002_BACKUP',
    device_name: '备份服务器-02',
    status: 'online',
    ip_address: '192.168.1.11',
    mac_address: '00:11:22:33:44:56',
    last_heartbeat: '2024-01-12 14:29:00',
    created_at: '2023-11-16 14:22:00',
    updated_at: '2024-01-12 14:29:00',
    order_number: 2,
    system_info: '{"os":"Linux","version":"CentOS 8","arch":"x86_64"}',
    remarks: '数据备份服务器，定时备份重要数据',
    uptime: 756432,
    cpu_usage: 23,
    memory_usage: 45,
    disk_usage: 78,
    temperature: 38
  },
  {
    id: 3,
    device_id: 'DEV_003_WEB',
    device_name: 'Web服务器-03',
    status: 'offline',
    ip_address: '192.168.1.12',
    mac_address: '00:11:22:33:44:57',
    last_heartbeat: '2024-01-12 14:05:00',
    created_at: '2023-11-18 10:45:00',
    updated_at: '2024-01-12 14:05:00',
    order_number: 3,
    system_info: '{"os":"Linux","version":"Ubuntu 20.04","arch":"x86_64"}',
    remarks: 'Web应用服务器，运行前端应用',
    uptime: 0,
    cpu_usage: 0,
    memory_usage: 0,
    disk_usage: 0,
    temperature: null
  },
  {
    id: 4,
    device_id: 'DEV_004_MONITOR',
    device_name: '监控服务器-04',
    status: 'online',
    ip_address: '192.168.1.13',
    mac_address: '00:11:22:33:44:58',
    last_heartbeat: '2024-01-12 14:29:30',
    created_at: '2023-11-20 16:20:00',
    updated_at: '2024-01-12 14:29:30',
    order_number: 4,
    system_info: '{"os":"Linux","version":"Ubuntu 22.04","arch":"x86_64"}',
    remarks: '系统监控服务器，负责设备状态监控',
    uptime: 654321,
    cpu_usage: 35,
    memory_usage: 52,
    disk_usage: 28,
    temperature: 40
  },
  {
    id: 5,
    device_id: 'DEV_005_CACHE',
    device_name: '缓存服务器-05',
    status: 'online',
    ip_address: '192.168.1.14',
    mac_address: '00:11:22:33:44:59',
    last_heartbeat: '2024-01-12 14:29:15',
    created_at: '2023-11-22 11:15:00',
    updated_at: '2024-01-12 14:29:15',
    order_number: 5,
    system_info: '{"os":"Linux","version":"Redis Server","arch":"x86_64"}',
    remarks: 'Redis缓存服务器，提高系统响应速度',
    uptime: 543210,
    cpu_usage: 18,
    memory_usage: 83,
    disk_usage: 15,
    temperature: 35
  },
  {
    id: 6,
    device_id: 'DEV_006_STORAGE',
    device_name: '存储服务器-06',
    status: 'online',
    ip_address: '192.168.1.15',
    mac_address: '00:11:22:33:44:60',
    last_heartbeat: '2024-01-12 14:27:30',
    created_at: '2023-11-25 08:30:00',
    updated_at: '2024-01-12 14:27:30',
    order_number: 6,
    system_info: '{"os":"Linux","version":"Ubuntu 22.04","arch":"x86_64"}',
    remarks: '文件存储服务器，存储用户上传文件',
    uptime: 432100,
    cpu_usage: 12,
    memory_usage: 38,
    disk_usage: 89,
    temperature: 37
  },
  {
    id: 7,
    device_id: 'DEV_007_API',
    device_name: 'API服务器-07',
    status: 'offline',
    ip_address: '192.168.1.16',
    mac_address: '00:11:22:33:44:61',
    last_heartbeat: '2024-01-12 12:30:00',
    created_at: '2023-11-28 13:45:00',
    updated_at: '2024-01-12 12:30:00',
    order_number: 7,
    system_info: '{"os":"Linux","version":"Ubuntu 20.04","arch":"x86_64"}',
    remarks: 'API接口服务器，处理移动端请求',
    uptime: 0,
    cpu_usage: 0,
    memory_usage: 0,
    disk_usage: 0,
    temperature: null
  },
  {
    id: 8,
    device_id: 'DEV_008_GATEWAY',
    device_name: '网关设备-08',
    status: 'online',
    ip_address: '192.168.1.17',
    mac_address: '00:11:22:33:44:62',
    last_heartbeat: '2024-01-12 14:29:50',
    created_at: '2023-12-01 15:20:00',
    updated_at: '2024-01-12 14:29:50',
    order_number: 8,
    system_info: '{"os":"Linux","version":"OpenWrt 22.03","arch":"arm64"}',
    remarks: '网络网关设备，管理网络流量',
    uptime: 321000,
    cpu_usage: 28,
    memory_usage: 41,
    disk_usage: 22,
    temperature: 45
  },
  {
    id: 9,
    device_id: 'DEV_009_TEST',
    device_name: '测试服务器-09',
    status: 'online',
    ip_address: '192.168.1.18',
    mac_address: '00:11:22:33:44:63',
    last_heartbeat: '2024-01-12 14:27:00',
    created_at: '2023-12-05 09:10:00',
    updated_at: '2024-01-12 14:27:00',
    order_number: 9,
    system_info: '{"os":"Windows","version":"Windows Server 2022","arch":"x86_64"}',
    remarks: '测试环境服务器，用于功能测试',
    uptime: 234567,
    cpu_usage: 56,
    memory_usage: 72,
    disk_usage: 45,
    temperature: 48
  },
  {
    id: 10,
    device_id: 'DEV_010_LOG',
    device_name: '日志服务器-10',
    status: 'offline',
    ip_address: '192.168.1.19',
    mac_address: '00:11:22:33:44:64',
    last_heartbeat: '2024-01-12 13:45:00',
    created_at: '2023-12-08 12:30:00',
    updated_at: '2024-01-12 13:45:00',
    order_number: 10,
    system_info: '{"os":"Linux","version":"Ubuntu 22.04","arch":"x86_64"}',
    remarks: '系统日志收集服务器，存储各服务日志',
    uptime: 0,
    cpu_usage: 0,
    memory_usage: 0,
    disk_usage: 0,
    temperature: null
  }
]

// Mock 设备统计数据
const generateMockStats = () => {
  const onlineDevices = MOCK_DEVICES.filter(d => d.status === 'online').length
  const offlineDevices = MOCK_DEVICES.filter(d => d.status === 'offline').length
  const total = MOCK_DEVICES.length
  
  return {
    total,
    online: onlineDevices,
    offline: offlineDevices,
    onlineRate: total > 0 ? Math.round((onlineDevices / total) * 100) : 0
  }
}

// Mock API 函数
const mockGetDevices = (params: any = {}): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredDevices = [...MOCK_DEVICES]
      
      // 状态过滤
      if (params.status && params.status !== 'all') {
        filteredDevices = filteredDevices.filter(d => d.status === params.status)
      }
      
      // 搜索过滤
      if (params.search) {
        const searchTerm = params.search.toLowerCase()
        filteredDevices = filteredDevices.filter(d => 
          d.device_name.toLowerCase().includes(searchTerm) ||
          d.ip_address.includes(searchTerm) ||
          (d.remarks && d.remarks.toLowerCase().includes(searchTerm)) ||
          d.order_number?.toString().includes(searchTerm)
        )
      }
      
      // 分页
      const page = params.page || 1
      const limit = params.limit || 20
      const startIndex = (page - 1) * limit
      const endIndex = startIndex + limit
      const paginatedDevices = filteredDevices.slice(startIndex, endIndex)
      
      resolve({
        success: true,
        data: paginatedDevices,
        pagination: {
          total: filteredDevices.length,
          page,
          limit,
          totalPages: Math.ceil(filteredDevices.length / limit)
        }
      })
    }, 300) // 模拟网络延迟
  })
}

const mockGetStats = (): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        data: generateMockStats()
      })
    }, 200)
  })
}

const mockUpdateDevice = (id: number, data: any): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const deviceIndex = MOCK_DEVICES.findIndex(d => d.id === id)
      if (deviceIndex !== -1) {
        MOCK_DEVICES[deviceIndex] = {
          ...MOCK_DEVICES[deviceIndex],
          ...data,
          updated_at: new Date().toISOString()
        }
        resolve({
          success: true,
          data: MOCK_DEVICES[deviceIndex]
        })
      } else {
        resolve({
          success: false,
          message: '设备不存在'
        })
      }
    }, 500)
  })
}

const mockDeleteDevice = (id: number): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const deviceIndex = MOCK_DEVICES.findIndex(d => d.id === id)
      if (deviceIndex !== -1) {
        MOCK_DEVICES.splice(deviceIndex, 1)
        resolve({
          success: true,
          message: '设备删除成功'
        })
      } else {
        resolve({
          success: false,
          message: '设备不存在'
        })
      }
    }, 500)
  })
}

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
    if (error.response?.status === 401) {
      // 清除 token 并跳转到登录页
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// 设备相关 API
export const deviceApi = {
  // 获取设备列表
  getDevices: (params?: Record<string, unknown>) => {
    const isDev = import.meta.env.MODE === 'development'
    if (isDev) {
      return mockGetDevices(params)
    }
    return axios.get('/devices', { params })
  },

  // 获取设备统计
  getStats: () => {
    const isDev = import.meta.env.MODE === 'development'
    if (isDev) {
      return mockGetStats()
    }
    return axios.get('/devices/statistics')
  },

  // 更新设备
  updateDevice: (id: number, data: Record<string, unknown>) => {
    const isDev = import.meta.env.MODE === 'development'
    if (isDev) {
      return mockUpdateDevice(id, data)
    }
    return axios.put(`/devices/${id}`, data)
  },

  // 删除设备
  deleteDevice: (id: number) => {
    const isDev = import.meta.env.MODE === 'development'
    if (isDev) {
      return mockDeleteDevice(id)
    }
    return axios.delete(`/devices/${id}`)
  },

  // 获取设备详情
  getDevice: (id: number) => {
    const isDev = import.meta.env.MODE === 'development'
    if (isDev) {
      return new Promise((resolve) => {
        const device = MOCK_DEVICES.find(d => d.id === id)
        resolve({
          success: !!device,
          data: device || null
        })
      })
    }
    return axios.get(`/devices/${id}`)
  }
}

// 用户相关 API
export const userApi = {
  // 用户登录
  login: (credentials: { username: string; password: string }) => {
    return axios.post('/auth/login', credentials)
  },

  // 用户登出
  logout: () => {
    return axios.post('/auth/logout')
  },

  // 获取用户信息
  getProfile: () => {
    return axios.get('/auth/me')
  },

  // 更新用户信息
  updateProfile: (data: Record<string, unknown>) => {
    return axios.put('/auth/change-password', data)
  }
}

// 告警相关 API
export const alertApi = {
  // 获取告警列表
  getAlerts: (params?: Record<string, unknown>) => {
    return axios.get('/alerts', { params })
  },

  // 获取告警统计
  getStats: () => {
    return axios.get('/alerts/statistics')
  },

  // 创建告警规则
  createRule: (data: Record<string, unknown>) => {
    return axios.post('/alert-rules', data)
  },

  // 更新告警规则
  updateRule: (id: number, data: Record<string, unknown>) => {
    return axios.put(`/alert-rules/${id}`, data)
  },

  // 删除告警规则
  deleteRule: (id: number) => {
    return axios.delete(`/alert-rules/${id}`)
  }
}

// 系统相关 API
export const systemApi = {
  // 获取系统统计
  getStats: () => {
    return axios.get('/system/statistics')
  },

  // 获取系统配置
  getConfig: () => {
    return axios.get('/system/config')
  },

  // 更新系统配置
  updateConfig: (data: Record<string, unknown>) => {
    return axios.put('/system/config', data)
  }
}

export default {
  deviceApi,
  userApi,
  alertApi,
  systemApi
}