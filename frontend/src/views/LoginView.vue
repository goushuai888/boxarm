<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-content">
        <!-- 标题 -->
        <div class="login-header">
          <h1 class="login-title">欢迎回来</h1>
        </div>
        
        <!-- 登录表单 -->
        <el-form 
          ref="loginFormRef" 
          :model="loginForm" 
          :rules="loginRules" 
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="用户名或邮箱"
              size="large"
              clearable
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <User />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="密码"
              size="large"
              clearable
              show-password
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <Lock />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>

          
          <!-- 记住我 -->
          <div class="form-options">
            <div class="remember-section">
              <el-checkbox v-model="rememberMe" />
              <span class="remember-text">记住我</span>
            </div>
          </div>
          
          <!-- 登录按钮 -->
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="login-button"
              :loading="isLoading"
              @click="handleLogin"
            >
              <span v-if="!isLoading">登录</span>
              <span v-else>登录中...</span>
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 链接区域 -->
        <div class="links-section">
          <div class="forgot-section">
            <el-button 
              type="text" 
              class="forgot-password"
              @click="handleForgotPassword"
            >
              忘记密码？
            </el-button>
          </div>
          <div class="register-section">
            <el-button 
              type="text" 
              class="register-link"
              @click="goToRegister"
            >
              还没有账号？立即注册
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

// 使用markRaw避免图标组件被响应式包装
markRaw({
  User,
  Lock
})

const router = useRouter()
const loginFormRef = ref<FormInstance>()
const isLoading = ref(false)
const rememberMe = ref(false)
const authStore = useAuthStore()


interface LoginForm {
  username: string
  password: string
}

const loginForm = reactive<LoginForm>({
  username: '',
  password: ''
})

const validateUsername = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入用户名或邮箱'))
  } else if (value.length < 3) {
    callback(new Error('用户名至少3个字符'))
  } else {
    callback()
  }
}

const validatePassword = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else {
    callback()
  }
}

const loginRules = reactive<FormRules<LoginForm>>({
  username: [{ validator: validateUsername, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }]
})

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  // 先进行表单验证
  try {
    await loginFormRef.value.validate()
  } catch (validationError) {
    // 表单验证失败，直接返回，让表单显示验证错误
    return
  }
  
  // 表单验证通过，开始登录
  try {
    isLoading.value = true
    
    // 使用 store 的登录方法
    const success = await authStore.login({
      username: loginForm.username,
      password: loginForm.password
    })
    
    if (success) {
      if (rememberMe.value) {
        localStorage.setItem('rememberMe', 'true')
        localStorage.setItem('username', loginForm.username)
      }
      
      ElMessage.success('登录成功！欢迎回来')
      
      // 检查是否有重定向参数
      const redirect = router.currentRoute.value.query.redirect as string
      if (redirect) {
        router.push(redirect)
      } else {
        // 默认跳转到 dashboard
        router.push('/dashboard')
      }
    } else {
      // 如果 success 为 false，显示通用错误消息
      ElMessage.error('登录失败，请检查用户名和密码')
    }
  } catch (error: any) {
    // 显示具体的错误消息
    let errorMessage = '登录失败，请重试'
    
    // 优先使用 auth store 抛出的错误信息
    if (error.message) {
      errorMessage = error.message
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    } else if (error.response?.status === 404) {
      errorMessage = '用户名不存在，请检查用户名或前往注册'
    } else if (error.response?.status === 401) {
      errorMessage = '密码错误，请重新输入'
    } else if (error.response?.status === 500) {
      errorMessage = '服务器错误，请稍后重试'
    } else if (error.code === 'NETWORK_ERROR' || !error.response) {
      errorMessage = '网络连接失败，请检查网络'
    }
    
    // 根据错误信息决定是否清空字段
    if (errorMessage.includes('用户名不存在')) {
      // 用户名不存在时，保留所有输入以便用户检查
      // 不清空任何字段
    } else if (errorMessage.includes('密码错误')) {
      // 密码错误只清空密码字段
      loginForm.password = ''
    } else {
      // 其他错误只清空密码字段
      loginForm.password = ''
    }
    
    // 确保错误消息显示给用户
    ElMessage({
      type: 'error',
      message: errorMessage,
      duration: 4000,
      showClose: true
    })
  } finally {
    isLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/register')
}

const handleForgotPassword = () => {
  router.push('/forgot-password')
}

// 初始化时检查是否记住用户名
const initRememberMe = () => {
  const remembered = localStorage.getItem('rememberMe')
  const savedUsername = localStorage.getItem('username')
  
  if (remembered === 'true' && savedUsername) {
    rememberMe.value = true
    loginForm.username = savedUsername
  }
}

initRememberMe()
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  width: 100vw;
  background-color: #f7fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  box-sizing: border-box;
  position: fixed;
  top: 0;
  left: 0;
  overflow-x: hidden;
}

.login-container {
  width: 100%;
  max-width: 480px;
  min-width: 360px;
}

.login-content {
  width: 100%;
  padding: 20px 16px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
  padding: 20px 16px 12px;
}

.login-title {
  font-family: 'Inter', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #0d141c;
  margin: 0;
  line-height: 35px;
}


.form-options {
  background-color: #f7fafc;
  min-height: 56px;
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 12px;
  border-radius: 8px;
  gap: 12px;
  flex-wrap: wrap;
}

.remember-section {
  display: flex;
  align-items: center;
  gap: 8px;
}

.remember-text {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #0d141c;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.login-button {
  width: 100%;
  height: 40px;
  background-color: #1280ed;
  border: none;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #f7fafc;
  line-height: 21px;
}

.login-button:hover {
  background-color: #0f6bc9;
}

.login-button:focus {
  background-color: #0f6bc9;
}

.links-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 16px 12px;
}

.forgot-section,
.register-section {
  flex: 1;
  text-align: center;
}

.register-section {
  border-left: 1px solid #e2e8f0;
}

.forgot-password {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4d7399;
  line-height: 21px;
  padding: 0;
}

.register-link {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4d7399;
  line-height: 21px;
  padding: 0;
}

.forgot-password:hover,
.register-link:hover {
  color: #1280ed;
}

/* 输入框图标样式 */
.input-icon {
  color: #4d7399;
  font-size: 18px;
}

/* Element Plus 样式覆盖 */
:deep(.el-form-item) {
  margin-bottom: 20px;
  padding: 0 16px;
}

:deep(.el-input) {
  --el-input-height: 48px;
}

:deep(.el-input__wrapper) {
  background-color: #f7fafc;
  border: 1px solid #cfdbe8;
  border-radius: 8px;
  box-shadow: none;
  padding: 12px 16px;
  height: 48px;
  min-height: 48px;
}

:deep(.el-input__wrapper:hover) {
  border-color: #1280ed;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #1280ed;
  box-shadow: none;
}

:deep(.el-input__inner) {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #4d7399;
  line-height: 24px;
}

:deep(.el-input__inner::placeholder) {
  color: #4d7399;
}

:deep(.el-checkbox) {
  height: auto;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

:deep(.el-checkbox__input) {
  line-height: 1;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  white-space: nowrap;
}

:deep(.el-checkbox__inner) {
  width: 20px;
  height: 20px;
  border: 2px solid #cfdbe8;
  border-radius: 4px;
  background-color: transparent;
  display: block;
  position: relative;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #1280ed;
  border-color: #1280ed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-page {
    padding: 20px;
  }
  
  .login-title {
    font-size: 24px;
    line-height: 30px;
  }
  
  .login-content {
    padding: 16px 8px;
  }
  
  :deep(.el-form-item) {
    padding: 0 8px;
  }
  
  .login-header {
    padding: 16px 8px 12px;
  }
  
  .links-section {
    padding: 4px 8px 12px;
  }
}

@media (max-width: 480px) {
  .login-container {
    max-width: 100%;
  }
  
  .login-title {
    font-size: 22px;
  }
  
  .form-options {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    gap: 16px;
    min-height: 60px;
  }
  
  .remember-section {
    flex: 0 1 auto;
    min-width: auto;
  }
  
  .remember-text {
    font-size: 14px;
    white-space: nowrap;
  }
}

@media (max-width: 360px) {
  .form-options {
    padding: 12px;
    gap: 12px;
  }
  
  .remember-text {
    font-size: 13px;
  }
  
  :deep(.el-checkbox__inner) {
    width: 18px;
    height: 18px;
  }
}
</style>