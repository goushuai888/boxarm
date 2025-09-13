<template>
  <div class="profile-page">
    <!-- 顶部导航栏 -->
    <header class="profile-header">
      <div class="header-container">
        <div class="header-left">
          <el-button
            type="text"
            :icon="ArrowLeft"
            @click="goBack"
            class="back-button"
          >
            返回
          </el-button>
          <h1 class="app-title">个人资料</h1>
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
                {{ userInfo.username?.charAt(0)?.toUpperCase() || 'U' }}
              </el-avatar>
              <span class="username">{{ userInfo.username || '未知用户' }}</span>
              <el-icon class="dropdown-icon">
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="dashboard">设备管理</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="profile-content">
      <div class="profile-container">
        <!-- 个人信息卡片 -->
        <div class="profile-grid">
          <!-- 基本信息卡片 -->
          <el-card class="profile-card basic-info-card">
            <template #header>
              <div class="card-header">
                <div class="card-header-left">
                  <el-icon :size="20" color="#1280ed">
                    <User />
                  </el-icon>
                  <h3>基本信息</h3>
                </div>
                <el-button 
                  type="primary" 
                  size="small" 
                  :icon="Edit"
                  @click="editBasicInfo"
                >
                  编辑
                </el-button>
              </div>
            </template>

            <div class="basic-info-content">
              <div class="avatar-section">
                <el-avatar 
                  class="large-avatar" 
                  :size="80" 
                  :src="userInfo.avatar"
                >
                  {{ userInfo.username?.charAt(0)?.toUpperCase() || 'U' }}
                </el-avatar>
                <el-button
                  type="text"
                  size="small"
                  class="change-avatar-btn"
                  @click="changeAvatar"
                >
                  更换头像
                </el-button>
              </div>

              <div class="info-grid">
                <div class="info-item">
                  <div class="info-label">用户名</div>
                  <div class="info-value">{{ userInfo.username || '未知用户' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">邮箱</div>
                  <div class="info-value">{{ userInfo.email || '未设置' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">角色</div>
                  <div class="info-value">
                    <el-tag 
                      :type="getRoleTagType(userInfo.role)" 
                      size="small"
                    >
                      {{ getRoleText(userInfo.role) || '未知角色' }}
                    </el-tag>
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-label">注册时间</div>
                  <div class="info-value">{{ formatDate(userInfo.createdAt) }}</div>
                </div>
              </div>
            </div>
          </el-card>

          <!-- 账户安全卡片 -->
          <el-card class="profile-card security-card">
            <template #header>
              <div class="card-header">
                <div class="card-header-left">
                  <el-icon :size="20" color="#f59e0b">
                    <Lock />
                  </el-icon>
                  <h3>账户安全</h3>
                </div>
              </div>
            </template>

            <div class="security-content">
              <div class="security-item" @click="changePassword">
                <div class="security-item-left">
                  <el-icon :size="18" color="#6b7280">
                    <Key />
                  </el-icon>
                  <div class="security-item-info">
                    <div class="security-item-title">修改密码</div>
                    <div class="security-item-desc">定期更换密码以确保账户安全</div>
                  </div>
                </div>
                <el-icon color="#9ca3af">
                  <ArrowRight />
                </el-icon>
              </div>

              <el-divider class="security-divider" />

              <div class="security-item">
                <div class="security-item-left">
                  <el-icon :size="18" color="#6b7280">
                    <Clock />
                  </el-icon>
                  <div class="security-item-info">
                    <div class="security-item-title">最后登录</div>
                    <div class="security-item-desc">{{ formatDate(userInfo.lastLogin) }}</div>
                  </div>
                </div>
              </div>

              <el-divider class="security-divider" />

              <div class="security-item">
                <div class="security-item-left">
                  <el-icon :size="18" color="#6b7280">
                    <Connection />
                  </el-icon>
                  <div class="security-item-info">
                    <div class="security-item-title">登录状态</div>
                    <div class="security-item-desc">
                      <el-tag type="success" size="small">在线</el-tag>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-card>

        </div>
      </div>
    </main>

    <!-- 编辑基本信息对话框 -->
    <el-dialog
      v-model="editBasicInfoVisible"
      title="编辑基本信息"
      :width="isMobile ? '90%' : '500px'"
      :before-close="cancelEditBasicInfo"
    >
      <el-form
        :model="editForm"
        :rules="editRules"
        ref="editFormRef"
        label-width="80px"
        label-position="left"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="editForm.username"
            placeholder="用户名不可修改"
            disabled
          />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="editForm.email"
            placeholder="请输入邮箱地址"
            clearable
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelEditBasicInfo">取消</el-button>
          <el-button type="primary" @click="saveBasicInfo" :loading="saving">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="changePasswordVisible"
      title="修改密码"
      :width="isMobile ? '90%' : '450px'"
      :before-close="cancelChangePassword"
    >
      <el-form
        :model="passwordForm"
        :rules="passwordRules"
        ref="passwordFormRef"
        label-width="90px"
        label-position="left"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input
            v-model="passwordForm.currentPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
            clearable
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelChangePassword">取消</el-button>
          <el-button type="primary" @click="savePassword" :loading="savingPassword">
            修改密码
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, onUnmounted, watch, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { 
  ArrowLeft,
  ArrowDown,
  ArrowRight,
  User,
  Edit,
  Lock,
  Key,
  Clock,
  Connection
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/services/realApi'

// 使用markRaw避免图标组件被响应式包装
markRaw({
  ArrowLeft,
  ArrowDown,
  ArrowRight,
  User,
  Edit,
  Lock,
  Key,
  Clock,
  Connection
})

const router = useRouter()
const authStore = useAuthStore()

// 用户信息从状态管理获取
const userInfo = computed(() => ({
  ...authStore.user,
  lastLogin: new Date().toISOString(),
  avatar: authStore.user?.avatar || ''
}))

// 响应式数据
const editBasicInfoVisible = ref(false)
const changePasswordVisible = ref(false)
const saving = ref(false)
const savingPassword = ref(false)
const editFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()
const isMobile = ref(window.innerWidth <= 768)

// 编辑表单
const editForm = reactive({
  username: '',
  email: ''
})

// 密码表单
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})


// 表单验证规则
const editRules = reactive<FormRules>({
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
})

const passwordRules = reactive<FormRules>({
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 方法
const goBack = () => {
  router.back()
}

const handleCommand = async (command: string) => {
  switch (command) {
    case 'dashboard':
      router.push('/dashboard')
      break
    case 'logout':
      try {
        await authStore.logout()
        ElMessage.success('已安全退出')
        router.push('/login')
      } catch (error) {
        console.error('退出登录失败:', error)
        // 即使退出失败也跳转到登录页
        router.push('/login')
      }
      break
  }
}

const getRoleTagType = (role: string) => {
  switch (role?.toUpperCase()) {
    case 'ADMIN':
    case 'ADMINISTRATOR':
      return 'danger'
    case 'USER':
      return 'primary'
    case 'DEMO':
      return 'warning'
    default:
      return 'info'
  }
}

const getRoleText = (role: string) => {
  switch (role?.toUpperCase()) {
    case 'ADMIN':
    case 'ADMINISTRATOR':
      return '管理员'
    case 'USER':
      return '普通用户'
    case 'DEMO':
      return '演示用户'
    default:
      return '未知角色'
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '未设置'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 编辑基本信息
const editBasicInfo = () => {
  editForm.username = userInfo.value.username || ''
  editForm.email = userInfo.value.email || ''
  editBasicInfoVisible.value = true
}

const saveBasicInfo = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    saving.value = true
    
    // 调用真实API更新用户信息（只更新邮箱，用户名不可修改）
    const response = await authApi.updateProfile({
      email: editForm.email
    })
    
    if (response.success) {
      // 更新AuthStore中的用户信息
      authStore.updateUser(response.data)
      
      ElMessage.success('基本信息更新成功')
      editBasicInfoVisible.value = false
    }
  } catch (error) {
    console.error('更新基本信息失败:', error)
    ElMessage.error('更新失败，请重试')
  } finally {
    saving.value = false
  }
}

const cancelEditBasicInfo = () => {
  editBasicInfoVisible.value = false
  editForm.username = ''
  editForm.email = ''
}

// 修改密码
const changePassword = () => {
  changePasswordVisible.value = true
}

const savePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    savingPassword.value = true
    
    // 调用真实API修改密码
    const response = await authApi.changePassword({
      oldPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
    
    if (response.success) {
      ElMessage.success('密码修改成功，请重新登录')
      changePasswordVisible.value = false
      
      // 清空表单
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
      
      // 退出登录并跳转到登录页面
      setTimeout(async () => {
        try {
          await authStore.logout()
          router.push('/login')
        } catch (error) {
          console.error('退出登录失败:', error)
          router.push('/login')
        }
      }, 1500)
    } else {
      throw new Error(response.message || '修改密码失败')
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error(error.response?.data?.message || error.message || '修改失败，请重试')
  } finally {
    savingPassword.value = false
  }
}

const cancelChangePassword = () => {
  changePasswordVisible.value = false
  passwordForm.currentPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

// 更换头像
const changeAvatar = () => {
  ElMessage.info('更换头像功能开发中...')
}


// 窗口大小变化处理
const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

// 监听用户数据变化，自动更新表单
watch(() => authStore.user, (newUser) => {
  if (newUser) {
    editForm.username = newUser.username || ''
    editForm.email = newUser.email || ''
  }
}, { immediate: true })

// 生命周期
onMounted(() => {
  // 页面初始化逻辑
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.profile-header {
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
  gap: 16px;
}

.back-button {
  color: #6b7280;
  padding: 8px;
  font-size: 14px;
}

.back-button:hover {
  color: #1280ed;
  background-color: #f3f4f6;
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

.profile-content {
  padding: 24px;
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 卡片网格布局 */
.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
}

.profile-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* 卡片头部样式 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

/* 基本信息卡片 */
.basic-info-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
}

.large-avatar {
  background-color: #1280ed;
  font-size: 32px;
  font-weight: 600;
}

.change-avatar-btn {
  color: #1280ed;
  font-size: 12px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  width: 100%;
  min-width: 280px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.info-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

/* 安全卡片样式 */
.security-content {
  display: flex;
  flex-direction: column;
}

.security-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  cursor: pointer;
  transition: background-color 0.2s;
  border-radius: 8px;
  padding-left: 12px;
  padding-right: 12px;
}

.security-item:hover {
  background-color: #f9fafb;
}

.security-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.security-item-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.security-item-title {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.security-item-desc {
  font-size: 12px;
  color: #6b7280;
}

.security-divider {
  margin: 0;
}


/* 对话框样式 */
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
  
  .profile-content {
    padding: 16px;
  }
  
  .profile-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .back-button span {
    display: none;
  }
  
  .security-item {
    padding-left: 8px;
    padding-right: 8px;
  }
  
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  
  .info-item {
    gap: 2px;
  }
}
</style>