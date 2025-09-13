<template>
  <div class="dashboard-page">
    <!-- 顶部导航栏 -->
    <header class="dashboard-header">
      <div class="header-container">
        <div class="header-left">
          <h1 class="app-title">设备管理</h1>
        </div>
        
        <div class="header-right">
          <!-- 用户信息 -->
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar 
                class="user-avatar" 
                :size="36" 
                :src="userInfo.avatar"
              >
                {{ userInfo.username.charAt(0).toUpperCase() }}
              </el-avatar>
              <span class="username">{{ userInfo.username }}</span>
              <el-icon class="dropdown-icon">
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="dashboard-content">
      <!-- 统计卡片 -->
      <div class="stats-grid">
        <el-card 
          class="stats-card" 
          :class="{ 'stats-card--active': statusFilter === 'all' }"
          @click="filterByStatus('all')"
        >
          <div class="stats-card__content">
            <div class="stats-card__icon">
              <el-icon :size="24">
                <Monitor />
              </el-icon>
            </div>
            <div class="stats-card__info">
              <div class="stats-card__number">{{ deviceStats.total }}</div>
              <div class="stats-card__label">总设备数</div>
            </div>
          </div>
        </el-card>

        <el-card 
          class="stats-card" 
          :class="{ 'stats-card--active stats-card--online': statusFilter === 'online' }"
          @click="filterByStatus('online')"
        >
          <div class="stats-card__content">
            <div class="stats-card__icon">
              <el-icon :size="24">
                <Connection />
              </el-icon>
            </div>
            <div class="stats-card__info">
              <div class="stats-card__number">{{ deviceStats.online }}</div>
              <div class="stats-card__label">在线设备</div>
            </div>
          </div>
        </el-card>

        <el-card 
          class="stats-card" 
          :class="{ 'stats-card--active stats-card--offline': statusFilter === 'offline' }"
          @click="filterByStatus('offline')"
        >
          <div class="stats-card__content">
            <div class="stats-card__icon">
              <el-icon :size="24">
                <CircleClose />
              </el-icon>
            </div>
            <div class="stats-card__info">
              <div class="stats-card__number">{{ deviceStats.offline }}</div>
              <div class="stats-card__label">离线设备</div>
            </div>
          </div>
        </el-card>


        <el-card class="stats-card">
          <div class="stats-card__content">
            <div class="stats-card__icon">
              <el-icon :size="24">
                <DataAnalysis />
              </el-icon>
            </div>
            <div class="stats-card__info">
              <div class="stats-card__number">{{ deviceStats.onlineRate }}%</div>
              <div class="stats-card__label">在线率</div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 设备列表 -->
      <el-card class="device-list-card">
        <div class="device-list-header">
          <div class="header-left">
            <h3>设备列表</h3>
          </div>
          <div class="header-right">
            <div class="search-controls">
              <el-select
                v-model="searchType"
                placeholder="搜索类型"
                style="width: 120px; margin-right: 12px"
                size="default"
              >
                <el-option label="全部" value="all" />
                <el-option label="设备名称" value="name" />
                <el-option label="IP地址" value="ip" />
                <el-option label="设备ID" value="id" />
                <el-option label="编号" value="number" />
                <el-option label="备注" value="remarks" />
              </el-select>
              <el-input
                v-model="searchQuery"
                :placeholder="searchPlaceholder"
                clearable
                style="width: 280px"
                size="default"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </div>
          </div>
        </div>

        <!-- 设备卡片网格 -->
        <div v-if="loading" class="loading-container">
          <el-icon class="is-loading" :size="50" color="#1280ed">
            <Loading />
          </el-icon>
        </div>

        <div v-else-if="filteredDevicesCount === 0" class="empty-container">
          <el-icon :size="64" color="#d3d3d3">
            <Monitor />
          </el-icon>
          <div class="empty-title">暂无设备</div>
          <div class="empty-subtitle">
            {{ searchQuery ? '没有找到匹配的设备' : '还没有添加任何设备' }}
          </div>
        </div>

        <div v-else class="device-grid">
          <div
            v-for="device in filteredDevices"
            :key="device.id"
            class="device-grid-item"
          >
            <el-card 
              class="device-card" 
              :class="getDeviceStatusClass(device)"
              shadow="hover"
              @click="viewDevice(device)"
            >
              <!-- 设备头部信息 -->
              <template #header>
                <div class="device-header">
                  <div class="device-header-left">
                    <el-icon 
                      :size="16" 
                      :color="getDeviceStatusColor(device.status)"
                    >
                      <component :is="device.icon" />
                    </el-icon>
                    <div class="device-name-info">
                      <div class="device-name">{{ device.device_name }}</div>
                      <div class="device-id">{{ device.device_id }}</div>
                    </div>
                  </div>
                  <el-tag 
                    :type="getDeviceTagType(device.status)" 
                    size="small"
                  >
                    {{ getStatusText(device.status) }}
                  </el-tag>
                </div>
              </template>

              <!-- 设备基础信息 -->
              <div class="device-info">
                <!-- 编号、IP地址和系统信息 -->
                <div class="info-section compact">
                  <div class="info-row">
                    <div class="info-item">
                      <el-icon class="info-icon"><DocumentChecked /></el-icon>
                      <span class="info-label">编号:</span>
                      <span class="info-value">{{ device.order_number || '-' }}</span>
                    </div>
                    <div class="info-item">
                      <el-icon class="info-icon"><Connection /></el-icon>
                      <span class="info-label">IP:</span>
                      <span class="info-value ip-address">{{ device.ip_address }}</span>
                    </div>
                  </div>
                  <div class="info-row">
                    <div class="info-item">
                      <el-icon class="info-icon"><Calendar /></el-icon>
                      <span class="info-label">注册:</span>
                      <span class="info-value">{{ formatShortDate(device.created_at) }}</span>
                    </div>
                    <div class="info-item">
                      <el-icon class="info-icon"><Clock /></el-icon>
                      <span class="info-label">活跃:</span>
                      <span class="info-value">{{ formatShortDate(device.last_heartbeat) }}</span>
                    </div>
                  </div>
                </div>

                <!-- 资源监控信息 -->
                <div v-if="hasResourceData(device)" class="resource-section compact">
                  <div class="resource-grid">
                    <div class="resource-item">
                      <span class="resource-label">CPU</span>
                      <el-progress 
                        type="circle" 
                        :percentage="Number(device.cpu_usage) || 0" 
                        :width="32"
                        :color="getResourceColor(device.cpu_usage || 0)"
                        :stroke-width="4"
                      >
                        <span class="percentage-text">{{ device.cpu_usage || 0 }}%</span>
                      </el-progress>
                    </div>

                    <div class="resource-item">
                      <span class="resource-label">内存</span>
                      <el-progress 
                        type="circle" 
                        :percentage="Number(device.memory_usage) || 0" 
                        :width="32"
                        :color="getResourceColor(device.memory_usage || 0)"
                        :stroke-width="4"
                      >
                        <span class="percentage-text">{{ device.memory_usage || 0 }}%</span>
                      </el-progress>
                    </div>

                    <div class="resource-item">
                      <span class="resource-label">磁盘</span>
                      <el-progress 
                        type="circle" 
                        :percentage="Number(device.disk_usage) || 0" 
                        :width="32"
                        :color="getResourceColor(device.disk_usage || 0)"
                        :stroke-width="4"
                      >
                        <span class="percentage-text">{{ device.disk_usage || 0 }}%</span>
                      </el-progress>
                    </div>

                    <div class="resource-item" v-if="device.temperature !== undefined">
                      <span class="resource-label">温度</span>
                      <el-progress 
                        type="circle" 
                        :percentage="Math.min(device.temperature || 0, 100)" 
                        :width="32"
                        :color="getTemperatureColor(device.temperature || 0)"
                        :stroke-width="4"
                      >
                        <span class="percentage-text">{{ device.temperature || 0 }}°C</span>
                      </el-progress>
                    </div>
                  </div>
                </div>

                <!-- 备注信息 -->
                <div class="remarks-section" v-if="device.remarks">
                  <div class="remarks-content">
                    <el-icon :size="12" color="#f59e0b">
                      <ChatDotSquare />
                    </el-icon>
                    <span class="remarks-text">{{ device.remarks }}</span>
                  </div>
                </div>
              </div>

              <!-- 操作按钮 -->
              <template #footer>
                <div class="device-actions">
                  <el-button
                    type="primary"
                    :icon="Edit"
                    size="small"
                    @click.stop="editDevice(device)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    type="danger"
                    :icon="Delete"
                    size="small"
                    @click.stop="deleteDevice(device)"
                  >
                    删除
                  </el-button>
                </div>
              </template>
            </el-card>
          </div>
        </div>
      </el-card>
    </main>

    <!-- 编辑设备对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="设备详细信息"
      :width="dialogWidth"
      :before-close="cancelEdit"
      class="device-edit-dialog"
    >
      <el-form
        :model="editForm"
        :label-width="formLabelWidth"
        :label-position="formLabelPosition"
        class="device-edit-form"
      >
        <el-form-item label="设备名称">
          <el-input
            :value="editingDevice?.device_name"
            disabled
            placeholder="设备名称（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="设备ID">
          <el-input
            :value="editingDevice?.device_id"
            disabled
            placeholder="设备ID（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="设备类型">
          <el-input
            :value="editingDevice?.type"
            disabled
            placeholder="设备类型（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="IP地址">
          <el-input
            :value="editingDevice?.ip_address"
            disabled
            placeholder="IP地址（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="MAC地址">
          <el-input
            :value="editingDevice?.mac_address"
            disabled
            placeholder="MAC地址（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="设备状态">
          <el-tag 
            :type="getDeviceTagType(editingDevice?.status || 'offline')" 
            size="default"
          >
            {{ getStatusText(editingDevice?.status || 'offline') }}
          </el-tag>
        </el-form-item>

        <el-form-item label="编号">
          <el-input
            v-model="editForm.orderNumber"
            placeholder="请输入设备编号"
            clearable
          />
        </el-form-item>

        <el-form-item label="注册时间">
          <el-date-picker
            v-model="editForm.createdAt"
            type="datetime"
            placeholder="选择注册时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="最后活跃">
          <el-input
            :value="editingDevice ? formatShortDate(editingDevice.last_heartbeat) : '-'"
            disabled
            placeholder="最后活跃时间（不可编辑）"
          />
        </el-form-item>

        <el-form-item label="系统信息" v-if="editingDevice?.system_info">
          <el-input
            :value="editingDevice.system_info"
            type="textarea"
            :rows="2"
            disabled
            placeholder="系统信息（不可编辑）"
          />
        </el-form-item>

  
        <el-form-item label="备注">
          <el-input
            v-model="editForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入设备备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelEdit">取消</el-button>
          <el-button type="primary" @click="saveEdit">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, markRaw, type Component } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowDown, 
  Monitor, 
  Connection, 
  CircleClose,
  DataAnalysis,
  Search,
  Loading,
  Edit,
  Delete,
  DocumentChecked,
  Calendar,
  Clock,
  Cpu,
  ChatDotSquare
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { deviceApi } from '@/services/realApi'

// 使用markRaw避免图标组件被响应式包装
markRaw({
  ArrowDown,
  Monitor,
  Connection,
  CircleClose,
  DataAnalysis,
  Search,
  Loading,
  Edit,
  Delete,
  DocumentChecked,
  Calendar,
  Clock,
  Cpu,
  ChatDotSquare
})

// 类型定义
interface Device {
  id: number
  device_id: string // 设备唯一标识
  device_name: string // 设备名称
  type: string // 前端显示用，映射自system_info
  status: 'online' | 'offline'
  ip_address: string // IP地址
  mac_address?: string // MAC地址
  location: string // 前端显示用，可从其他信息推导
  last_heartbeat: string // 最后心跳时间
  created_at: string // 创建时间
  updated_at: string // 更新时间
  order_number?: number // 设备编号（排序用）
  system_info?: string // 系统信息
  remarks?: string // 备注
  uptime?: number // 运行时间(秒)
  icon: Component // 前端显示用图标
  cpu_usage?: number // CPU使用率
  memory_usage?: number // 内存使用率
  disk_usage?: number // 磁盘使用率
  temperature?: number // 温度
}

interface DeviceStats {
  total: number
  online: number
  offline: number
  onlineRate: number
}

type SearchType = 'all' | 'name' | 'ip' | 'number' | 'remarks'
type StatusFilter = 'all' | 'online' | 'offline'

const router = useRouter()
const authStore = useAuthStore()

// 用户信息从状态管理获取
const userInfo = computed(() => authStore.user || {
  username: '设备管理员',
  email: 'admin@example.com',
  avatar: ''
})

// 响应式数据
const loading = ref(false)
const devices = ref<Device[]>([])
const deviceStats = ref<DeviceStats>({
  total: 0,
  online: 0,
  offline: 0,
  onlineRate: 0
})
const searchQuery = ref('')
const searchType = ref<SearchType>('all')
const statusFilter = ref<StatusFilter>('all')
const currentPage = ref(1)
const pageSize = ref(20)
const totalDevices = ref(0)

// 编辑相关数据
const editDialogVisible = ref(false)
const editingDevice = ref<Device | null>(null)
const editForm = ref({
  orderNumber: '',
  createdAt: '',
  remarks: ''
})

// 获取设备列表的API函数
const fetchDevices = async () => {
  try {
    loading.value = true
    const params: any = {
      page: currentPage.value,
      limit: pageSize.value
    }
    
    if (statusFilter.value !== 'all') {
      params.status = statusFilter.value
    }
    
    if (searchQuery.value.trim()) {
      params.search = searchQuery.value.trim()
    }
    
    const response = await deviceApi.getDevices(params)
    if (response.success) {
      // 为每个设备添加图标和type字段
      devices.value = response.data.devices.map((device: any) => ({
        ...device,
        device_id: device.deviceId,
        device_name: device.deviceName,
        ip_address: '192.168.1.' + (100 + device.id), // 生成示例IP
        mac_address: '00:1B:44:11:3A:' + device.id.toString().padStart(2, '0'), // 生成示例MAC
        last_heartbeat: device.updatedAt,
        created_at: device.createdAt,
        updated_at: device.updatedAt,
        order_number: device.systemInfo?.orderNumber || device.id,
        system_info: JSON.stringify(device.systemInfo),
        remarks: device.systemInfo?.description || '',
        uptime: device.systemInfo?.uptime || 0,
        cpu_usage: device.systemInfo?.cpu?.usage || 0,
        memory_usage: device.systemInfo?.memory?.usage || 0,
        disk_usage: device.systemInfo?.disk?.usage || 0,
        temperature: device.systemInfo?.temperature || null,
        status: device.status.toLowerCase(),
        type: getDeviceType(JSON.stringify(device.systemInfo)),
        icon: markRaw(getDeviceIcon(JSON.stringify(device.systemInfo))),
        location: '机房' // 默认位置，可以根据需要修改
      }))
      totalDevices.value = response.data.pagination.total
    }
  } catch (error) {
    console.error('获取设备列表失败:', error)
    ElMessage.error('获取设备列表失败')
  } finally {
    loading.value = false
  }
}

// 获取设备统计的API函数
const fetchDeviceStats = async () => {
  try {
    const response = await deviceApi.getStats()
    if (response.success) {
      deviceStats.value = response.data
    }
  } catch (error) {
    console.error('获取设备统计失败:', error)
  }
}

// 根据系统信息获取设备类型
const getDeviceType = (systemInfo: string) => {
  if (!systemInfo) return '未知设备'
  try {
    const info = JSON.parse(systemInfo)
    if (info.os === 'Linux') return '服务器'
    if (info.os === 'Windows') return 'PC设备'
    return '其他设备'
  } catch {
    return '未知设备'
  }
}

// 根据系统信息获取设备图标
const getDeviceIcon = (systemInfo: string) => {
  try {
    const info = JSON.parse(systemInfo || '{}')
    if (info.os === 'Linux') return Monitor
    if (info.os === 'Windows') return Cpu
    return Connection
  } catch {
    return Monitor
  }
}

// 计算属性
const searchPlaceholder = computed(() => {
  switch (searchType.value) {
    case 'name':
      return '请输入设备名称'
    case 'ip':
      return '请输入IP地址'
    case 'number':
      return '请输入编号'
    case 'remarks':
      return '请输入备注'
    default:
      return '搜索设备名称、IP地址、编号或备注'
  }
})

const filteredDevicesCount = computed(() => {
  return filteredDevices.value.length
})

// 优化的设备过滤计算属性
const filteredDevices = computed(() => {
  return devices.value.filter((device: Device) => {
    // 状态筛选
    if (statusFilter.value !== 'all' && device.status !== statusFilter.value) {
      return false
    }
    
    // 搜索筛选
    if (!searchQuery.value) {
      return true
    }
    
    const query = searchQuery.value.toLowerCase()
    
    switch (searchType.value) {
      case 'name':
        return device.device_name.toLowerCase().includes(query)
      case 'ip':
        return device.ip_address.toLowerCase().includes(query)
      case 'number':
        return (device.order_number?.toString() || '').toLowerCase().includes(query)
      case 'remarks':
        return (device.remarks?.toLowerCase() || '').includes(query)
      default:
        return (
          device.device_name.toLowerCase().includes(query) ||
          device.ip_address.toLowerCase().includes(query) ||
          (device.remarks?.toLowerCase() || '').includes(query) ||
          (device.order_number?.toString() || '').toLowerCase().includes(query)
        )
    }
  })
})

// 响应式对话框配置
const dialogWidth = computed(() => {
  return window.innerWidth < 768 ? '95%' : '600px'
})

const formLabelWidth = computed(() => {
  return window.innerWidth < 768 ? '80px' : '90px'
})

const formLabelPosition = computed(() => {
  return window.innerWidth < 768 ? 'top' : 'left'
})

// 监听窗口大小变化
const handleResize = () => {
  // 强制重新计算响应式属性
  dialogWidth.value
  formLabelWidth.value
  formLabelPosition.value
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

// 清理事件监听器
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})

// 方法
const handleCommand = (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'logout':
      handleLogout()
      break
  }
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    ElMessage.success('已安全退出')
    router.push('/login')
  } catch (error) {
    console.error('退出登录失败:', error)
    // 即使退出失败也跳转到登录页
    router.push('/login')
  }
}

// 状态筛选方法
const filterByStatus = (status: StatusFilter) => {
  statusFilter.value = status
  searchQuery.value = ''
  searchType.value = 'all'
}

// 获取设备状态样式类
const getDeviceStatusClass = (device: Device) => ({
  'device-online': device.status === 'online',
  'device-offline': device.status === 'offline',
})

// 获取设备状态颜色
const getDeviceStatusColor = (status: Device['status']) => {
  switch (status) {
    case 'online':
      return '#10b981'
    case 'offline':
      return '#ef4444'
    default:
      return '#909399'
  }
}

// 获取设备标签类型
const getDeviceTagType = (status: Device['status']) => {
  switch (status) {
    case 'online':
      return 'success'
    case 'offline':
      return 'danger'
    default:
      return 'info'
  }
}

// 获取状态文本
const getStatusText = (status: Device['status']) => {
  switch (status) {
    case 'online':
      return '在线'
    case 'offline':
      return '离线'
    default:
      return '未知'
  }
}

// 检查是否有资源数据
const hasResourceData = (device: Device) => {
  return device.status === 'online' && (device.cpu_usage !== undefined || device.memory_usage !== undefined || device.disk_usage !== undefined || device.temperature !== undefined)
}

// 获取资源使用率颜色
const getResourceColor = (usage: number) => {
  if (usage >= 80) return '#ef4444'
  if (usage >= 60) return '#f59e0b'
  return '#10b981'
}

// 获取温度颜色
const getTemperatureColor = (temp: number) => {
  if (temp >= 70) return '#ef4444'
  if (temp >= 50) return '#f59e0b'
  return '#10b981'
}

// 格式化短日期
const formatShortDate = (dateStr: string) => {
  if (!dateStr) return '-'
  // 格式: 年 月-日 时:分
  const date = new Date(dateStr)
  const year = String(date.getFullYear())
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year} ${month}-${day} ${hours}:${minutes}`
}

// 设备操作方法
const viewDevice = (device: Device) => {
  ElMessage.info(`查看设备详情: ${device.device_name}`)
}

const editDevice = (device: Device) => {
  editingDevice.value = device
  editForm.value = {
    orderNumber: device.order_number?.toString() || '',
    createdAt: device.created_at,
    remarks: device.remarks || ''
  }
  editDialogVisible.value = true
}

const deleteDevice = (device: Device) => {
  ElMessageBox.confirm(
    `确定要删除设备 "${device.device_name}" 吗？此操作不可撤销！`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(async () => {
    try {
      const response = await deviceApi.deleteDevice(device.id)
      if (response.success) {
        ElMessage.success('删除成功')
        fetchDevices()
        fetchDeviceStats()
      }
    } catch (error) {
      console.error('删除设备失败:', error)
      ElMessage.error('删除设备失败')
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 编辑相关方法
const saveEdit = async () => {
  if (!editingDevice.value) return
  
  try {
    const response = await deviceApi.updateDevice(editingDevice.value.id, {
      order_number: editForm.value.orderNumber ? parseInt(editForm.value.orderNumber) : null,
      created_at: editForm.value.createdAt,
      remarks: editForm.value.remarks
    })
    
    if (response.success) {
      ElMessage.success('设备信息更新成功')
      editDialogVisible.value = false
      editingDevice.value = null
      fetchDevices()
    }
  } catch (error) {
    console.error('更新设备失败:', error)
    ElMessage.error('更新设备失败')
  }
}

const cancelEdit = () => {
  editDialogVisible.value = false
  editingDevice.value = null
  editForm.value = {
    orderNumber: '',
    createdAt: '',
    remarks: ''
  }
}

// 生命周期
onMounted(() => {
  fetchDevices()
  fetchDeviceStats()
})

// 监听器
watch([statusFilter, searchQuery], () => {
  currentPage.value = 1
  fetchDevices()
})
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.dashboard-header {
  background-color: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 64px;
  width: 100%;
}

.header-left {
  display: flex;
  align-items: center;
}

.app-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: #f3f4f6;
}

.user-avatar {
  margin-right: 8px;
  background-color: #1280ed;
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-right: 4px;
}

.dropdown-icon {
  color: #9ca3af;
  font-size: 12px;
}

.dashboard-content {
  padding: 24px;
}

/* 统计卡片样式 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stats-card {
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  margin: 4px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.stats-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stats-card--active {
  background: linear-gradient(135deg, #1280ed 0%, #0f6bc9 100%);
  color: white;
  border-color: #1280ed;
  box-shadow: 0 8px 25px rgba(18, 128, 237, 0.3);
}

.stats-card--active.stats-card--online {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-color: #10b981;
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
}

.stats-card--active.stats-card--offline {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  border-color: #ef4444;
  box-shadow: 0 8px 25px rgba(239, 68, 68, 0.3);
}


.stats-card__content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 12px 16px;
  min-height: 60px;
}

.stats-card__icon {
  opacity: 0.7;
  font-size: 20px;
  flex-shrink: 0;
}

.stats-card__info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 4px 8px;
}

.stats-card--active .stats-card__icon {
  opacity: 0.9;
}

.stats-card__number {
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
  color: #1f2937;
  white-space: nowrap;
  display: block;
  padding: 2px 0;
}

.stats-card--active .stats-card__number {
  color: white;
}

.stats-card__label {
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  text-align: center;
  white-space: nowrap;
  display: block;
  padding: 2px 0;
  line-height: 1.4;
}

.stats-card--active .stats-card__label {
  color: rgba(255, 255, 255, 0.9);
}

/* 设备列表卡片样式 */
.device-list-card {
  border-radius: 12px;
}

.device-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.device-list-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.search-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

/* 加载和空状态样式 */
.loading-container {
  text-align: center;
  padding: 60px 20px;
}

.empty-container {
  text-align: center;
  padding: 60px 20px;
  color: #9ca3af;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  margin: 16px 0 8px;
  color: #6b7280;
}

.empty-subtitle {
  font-size: 14px;
  color: #9ca3af;
}

/* 设备网格布局 */
.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.device-grid-item {
  display: flex;
}

/* 设备卡片样式 */
.device-card {
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.device-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.device-card.device-online {
  border-left: 4px solid #10b981;
}

.device-card.device-offline {
  border-left: 4px solid #ef4444;
}


/* 设备头部样式 */
.device-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
}

.device-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.device-name-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.device-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.device-id {
  font-size: 12px;
  color: #6b7280;
}

/* 设备信息样式 */
.device-info {
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-section {
  margin-bottom: 8px;
}

.info-section.compact {
  margin-bottom: 6px;
}

.info-row {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  margin-bottom: 4px;
}

.info-item {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-icon {
  font-size: 12px;
  color: #9ca3af;
  flex-shrink: 0;
}

.info-label {
  font-size: 11px;
  color: #6b7280;
  font-weight: 500;
  white-space: nowrap;
}

.info-value {
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
  line-height: 1.3;
}

.ip-address {
  word-break: break-all;
  word-wrap: break-word;
  font-family: monospace;
}

/* 资源监控样式 */
.resource-section {
  margin-top: 6px;
}

.resource-section.compact {
  margin-top: 4px;
  margin-bottom: 4px;
}

.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(50px, 1fr));
  gap: 8px;
  align-items: center;
}

.resource-item {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.resource-label {
  font-size: 10px;
  color: #6b7280;
  margin-bottom: 2px;
}

.percentage-text {
  font-size: 8px !important;
  font-weight: 600 !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  color: inherit !important;
  text-align: center !important;
  width: 100% !important;
  line-height: 1 !important;
}

/* 确保圆形进度条内的文本容器定位正确 */
:deep(.el-progress--circle .el-progress__text) {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  font-size: 8px !important;
  font-weight: 600 !important;
  width: 100% !important;
  text-align: center !important;
  line-height: 1 !important;
}

/* 备注样式 */
.remarks-section {
  margin-top: 6px;
}

.remarks-content {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 4px 6px;
  border-radius: 4px;
  background: #fef3c7;
  border-left: 2px solid #f59e0b;
}

.remarks-text {
  font-size: 11px;
  color: #92400e;
  line-height: 1.3;
  flex: 1;
}

/* 操作按钮样式 */
.device-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
  padding-top: 12px;
  margin-top: auto;
  border-top: 1px solid #f0f0f0;
}

.device-actions .el-button {
  min-width: 80px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
  }
  
  .app-title {
    font-size: 18px;
  }
  
  .username {
    display: none;
  }
  
  .dashboard-content {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .device-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .device-list-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .search-controls {
    width: 100%;
    flex-direction: column;
  }
  
  .search-controls > * {
    width: 100%;
  }
}

@media (min-width: 1200px) {
  .device-grid {
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  }
}

/* 编辑对话框样式 */
.dialog-footer {
  text-align: right;
}

.dialog-footer .el-button {
  margin-left: 10px;
}

:deep(.el-dialog) {
  border-radius: 12px;
}

:deep(.el-dialog__header) {
  background-color: #f8f9fa;
  padding: 20px 20px 16px;
  border-radius: 12px 12px 0 0;
}

:deep(.el-dialog__title) {
  font-weight: 600;
  color: #1f2937;
}

:deep(.el-form-item__label) {
  color: #374151;
  font-weight: 500;
}



:deep(.el-input.is-disabled .el-input__inner) {
  background-color: #f3f4f6;
  color: #6b7280;
}

/* 设备编辑对话框移动端优化 */
.device-edit-dialog {
  margin: 0 !important;
}

.device-edit-form {
  padding: 0;
}

/* 移动端对话框样式 */
@media (max-width: 768px) {
  :deep(.device-edit-dialog .el-dialog) {
    margin: 0 !important;
    border-radius: 0;
    max-height: 100vh;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  :deep(.device-edit-dialog .el-dialog__header) {
    padding: 16px 16px 12px;
    flex-shrink: 0;
  }
  
  :deep(.device-edit-dialog .el-dialog__body) {
    padding: 16px 12px;
    flex: 1;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
  }
  
  :deep(.device-edit-dialog .el-dialog__footer) {
    padding: 12px 16px 16px;
    border-top: 1px solid #e5e7eb;
    flex-shrink: 0;
  }
  
  :deep(.device-edit-form .el-form-item) {
    margin-bottom: 16px;
  }
  
  :deep(.device-edit-form .el-form-item__label) {
    font-size: 13px;
    padding-bottom: 4px;
  }
  
  :deep(.device-edit-form .el-input__wrapper) {
    padding: 8px 12px;
    height: 40px;
  }
  
  :deep(.device-edit-form .el-input__inner) {
    font-size: 14px;
  }
  
  :deep(.device-edit-form .el-textarea__inner) {
    padding: 8px 12px;
    font-size: 14px;
  }
  
  :deep(.device-edit-form .el-date-editor) {
    width: 100%;
  }
  
  .dialog-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
  
  .dialog-footer .el-button {
    min-width: 80px;
    padding: 8px 16px;
  }
}

/* 小屏幕设备优化 */
@media (max-width: 480px) {
  :deep(.device-edit-dialog .el-dialog__header) {
    padding: 12px 12px 8px;
  }
  
  :deep(.device-edit-dialog .el-dialog__body) {
    padding: 12px 8px;
  }
  
  :deep(.device-edit-dialog .el-dialog__footer) {
    padding: 8px 12px 12px;
  }
  
  :deep(.device-edit-form .el-form-item) {
    margin-bottom: 12px;
  }
  
  :deep(.device-edit-form .el-form-item__label) {
    font-size: 12px;
    padding-bottom: 2px;
  }
  
  :deep(.device-edit-form .el-input__wrapper) {
    padding: 6px 10px;
    height: 36px;
  }
  
  :deep(.device-edit-form .el-input__inner) {
    font-size: 13px;
  }
  
  :deep(.device-edit-form .el-textarea__inner) {
    padding: 6px 10px;
    font-size: 13px;
  }
  
  .dialog-footer .el-button {
    min-width: 70px;
    padding: 6px 12px;
    font-size: 13px;
  }
}
</style>