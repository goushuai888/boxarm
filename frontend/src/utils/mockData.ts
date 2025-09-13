// Mock data for testing purposes

export interface MockUser {
  id: number
  username: string
  email: string
  password: string
  role: 'admin' | 'user'
  createdAt: string
}

export interface MockLoginCredentials {
  username: string
  password: string
  description: string
}

export interface MockRegisterData {
  username: string
  email: string
  password: string
  confirmPassword: string
  agreement: boolean
  description: string
}

// Mock users for login testing
export const mockUsers: MockUser[] = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@boxarm.com',
    password: 'Admin123456',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    username: 'testuser',
    email: 'test@example.com',
    password: 'Test123456',
    role: 'user',
    createdAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 3,
    username: 'demo_user',
    email: 'demo@boxarm.com',
    password: 'Demo123456',
    role: 'user',
    createdAt: '2024-01-03T00:00:00Z'
  }
]

// Mock login test cases
export const mockLoginTestCases: MockLoginCredentials[] = [
  {
    username: 'admin',
    password: 'Admin123456',
    description: '管理员账号 - 正确密码'
  },
  {
    username: 'testuser',
    password: 'Test123456',
    description: '普通用户 - 正确密码'
  },
  {
    username: 'demo_user',
    password: 'Demo123456',
    description: '演示账号 - 正确密码'
  },
  {
    username: 'admin@boxarm.com',
    password: 'Admin123456',
    description: '管理员邮箱登录 - 正确密码'
  },
  {
    username: 'test@example.com',
    password: 'Test123456',
    description: '邮箱登录 - 正确密码'
  }
]

// Mock registration test cases
export const mockRegisterTestCases: MockRegisterData[] = [
  {
    username: 'newuser1',
    email: 'newuser1@example.com',
    password: 'NewUser123456',
    confirmPassword: 'NewUser123456',
    agreement: true,
    description: '新用户注册 - 标准格式'
  },
  {
    username: 'developer',
    email: 'developer@boxarm.com',
    password: 'Dev123456789',
    confirmPassword: 'Dev123456789',
    agreement: true,
    description: '开发者账号 - 强密码'
  },
  {
    username: '张三',
    email: 'zhangsan@test.com',
    password: 'ZhangSan123',
    confirmPassword: 'ZhangSan123',
    agreement: true,
    description: '中文用户名 - 测试国际化'
  },
  {
    username: 'user_test',
    email: 'user.test@company.org',
    password: 'UserTest2024!',
    confirmPassword: 'UserTest2024!',
    agreement: true,
    description: '下划线用户名 - 特殊字符'
  },
  {
    username: 'longusername123',
    email: 'longusername123@verylongdomain.example.com',
    password: 'LongPassword123456!',
    confirmPassword: 'LongPassword123456!',
    agreement: true,
    description: '长用户名和邮箱 - 边界测试'
  }
]

// Mock validation error test cases
export const mockValidationTestCases = {
  username: [
    { value: 'ab', error: '用户名至少3个字符' },
    { value: 'a'.repeat(21), error: '用户名不能超过20个字符' },
    { value: 'user@name', error: '用户名只能包含字母、数字、下划线和中文' },
    { value: '', error: '请输入用户名' }
  ],
  email: [
    { value: 'invalid-email', error: '请输入正确的邮箱地址' },
    { value: 'test@', error: '请输入正确的邮箱地址' },
    { value: '@example.com', error: '请输入正确的邮箱地址' },
    { value: '', error: '请输入邮箱地址' }
  ],
  password: [
    { value: 'weak', error: '密码至少6个字符' },
    { value: '', error: '请输入密码' }
  ],
  confirmPassword: [
    { value: 'Different123', originalPassword: 'Password123', error: '两次密码输入不一致' },
    { value: '', error: '请确认密码' }
  ]
}

// Device mock data for dashboard testing
export interface MockDevice {
  id: number
  name: string
  type: 'server' | 'router' | 'switch' | 'sensor'
  status: 'online' | 'offline' | 'warning' | 'error'
  ip: string
  location: string
  lastHeartbeat: string
  uptime: string
  cpu?: number
  memory?: number
  disk?: number
  temperature?: number
}

export const mockDevices: MockDevice[] = [
  {
    id: 1,
    name: 'Web Server 01',
    type: 'server',
    status: 'online',
    ip: '192.168.1.10',
    location: '北京机房A区',
    lastHeartbeat: '2024-01-15T10:30:00Z',
    uptime: '15天 3小时',
    cpu: 45,
    memory: 68,
    disk: 78,
    temperature: 42
  },
  {
    id: 2,
    name: 'Database Server',
    type: 'server',
    status: 'warning',
    ip: '192.168.1.11',
    location: '北京机房A区',
    lastHeartbeat: '2024-01-15T10:25:00Z',
    uptime: '8天 12小时',
    cpu: 78,
    memory: 85,
    disk: 90,
    temperature: 55
  },
  {
    id: 3,
    name: '核心路由器',
    type: 'router',
    status: 'online',
    ip: '192.168.1.1',
    location: '北京机房B区',
    lastHeartbeat: '2024-01-15T10:29:00Z',
    uptime: '45天 7小时'
  },
  {
    id: 4,
    name: '温度传感器-01',
    type: 'sensor',
    status: 'error',
    ip: '192.168.1.100',
    location: '上海机房',
    lastHeartbeat: '2024-01-15T09:45:00Z',
    uptime: '2天 5小时',
    temperature: 75
  }
]

// Alert mock data
export interface MockAlert {
  id: number
  deviceId: number
  deviceName: string
  type: 'cpu' | 'memory' | 'disk' | 'network' | 'temperature' | 'offline'
  level: 'info' | 'warning' | 'error' | 'critical'
  message: string
  createdAt: string
  resolved: boolean
}

export const mockAlerts: MockAlert[] = [
  {
    id: 1,
    deviceId: 2,
    deviceName: 'Database Server',
    type: 'disk',
    level: 'warning',
    message: '磁盘使用率达到90%，请及时清理',
    createdAt: '2024-01-15T10:20:00Z',
    resolved: false
  },
  {
    id: 2,
    deviceId: 4,
    deviceName: '温度传感器-01',
    type: 'temperature',
    level: 'critical',
    message: '设备温度过高：75°C，超出安全范围',
    createdAt: '2024-01-15T09:45:00Z',
    resolved: false
  },
  {
    id: 3,
    deviceId: 2,
    deviceName: 'Database Server',
    type: 'memory',
    level: 'warning',
    message: '内存使用率85%，接近告警阈值',
    createdAt: '2024-01-15T08:30:00Z',
    resolved: true
  }
]

// Helper functions for testing
export const getMockUserByCredentials = (username: string, password: string): MockUser | null => {
  return mockUsers.find(user => 
    (user.username === username || user.email === username) && 
    user.password === password
  ) || null
}

export const isUsernameTaken = (username: string): boolean => {
  return mockUsers.some(user => user.username === username)
}

export const isEmailTaken = (email: string): boolean => {
  return mockUsers.some(user => user.email === email)
}

export const getRandomMockUser = (): MockUser => {
  return mockUsers[Math.floor(Math.random() * mockUsers.length)]
}

export const getRandomRegisterData = (): MockRegisterData => {
  return mockRegisterTestCases[Math.floor(Math.random() * mockRegisterTestCases.length)]
}

// Console helper for easy testing
export const logTestData = () => {
  console.log('=== BoxArm Mock Test Data ===')
  console.log('Login Test Cases:', mockLoginTestCases)
  console.log('Register Test Cases:', mockRegisterTestCases)
  console.log('Validation Test Cases:', mockValidationTestCases)
  console.log('Mock Devices:', mockDevices)
  console.log('Mock Alerts:', mockAlerts)
  console.log('=== Helper Functions ===')
  console.log('getMockUserByCredentials(username, password)')
  console.log('isUsernameTaken(username)')
  console.log('isEmailTaken(email)')
  console.log('getRandomMockUser()')
  console.log('getRandomRegisterData()')
}