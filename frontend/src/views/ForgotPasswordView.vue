<template>
  <div class="forgot-password-page">
    <div class="forgot-password-container">
      <div class="forgot-password-content">
        <!-- 标题 -->
        <div class="forgot-password-header">
          <h1 class="forgot-password-title">重置密码</h1>
          <p class="forgot-password-subtitle">请输入您的邮箱地址，我们将发送重置链接给您</p>
        </div>
        
        <!-- 重置表单 -->
        <el-form 
          ref="forgotFormRef" 
          :model="forgotForm" 
          :rules="forgotRules" 
          class="forgot-password-form"
          @keyup.enter="handleSubmit"
        >
          <el-form-item prop="email">
            <el-input
              v-model="forgotForm.email"
              placeholder="邮箱地址"
              size="large"
              clearable
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <Message />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <!-- 验证码区域 -->
          <div v-if="showCodeSection" class="code-section">
            <el-form-item prop="code">
              <el-input
                v-model="forgotForm.code"
                placeholder="验证码"
                size="large"
                clearable
              >
                <template #prefix>
                  <el-icon class="input-icon">
                    <Key />
                  </el-icon>
                </template>
                <template #append>
                  <el-button 
                    type="primary" 
                    size="large"
                    :disabled="countdown > 0"
                    @click="sendCode"
                  >
                    {{ countdown > 0 ? `${countdown}s` : '发送验证码' }}
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </div>
          
          <!-- 新密码区域 -->
          <div v-if="showPasswordSection" class="password-section">
            <el-form-item prop="newPassword">
              <el-input
                v-model="forgotForm.newPassword"
                type="password"
                placeholder="新密码"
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
            
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="forgotForm.confirmPassword"
                type="password"
                placeholder="确认新密码"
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
            
            <!-- 密码强度指示器 -->
            <div v-if="forgotForm.newPassword" class="password-strength">
              <div class="strength-label">密码强度：</div>
              <div class="strength-bar">
                <div 
                  class="strength-fill" 
                  :class="passwordStrengthClass"
                  :style="{ width: passwordStrengthPercent + '%' }"
                ></div>
              </div>
              <div class="strength-text" :class="passwordStrengthClass">
                {{ passwordStrengthText }}
              </div>
            </div>
          </div>
          
          <!-- 提交按钮 -->
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="submit-button"
              :loading="isLoading"
              @click="handleSubmit"
            >
              <span v-if="!isLoading">
                {{ submitButtonText }}
              </span>
              <span v-else>处理中...</span>
            </el-button>
          </el-form-item>
        </el-form>
        
        <!-- 返回链接 -->
        <div class="back-section">
          <div class="back-links">
            <el-button 
              type="text" 
              class="back-link"
              @click="goToLogin"
            >
              返回登录
            </el-button>
            <el-button 
              type="text" 
              class="back-link"
              @click="goToRegister"
            >
              注册新账号
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Message, Key, Lock } from '@element-plus/icons-vue'

// 使用markRaw避免图标组件被响应式包装
markRaw({
  Message,
  Key,
  Lock
})

const router = useRouter()
const forgotFormRef = ref<FormInstance>()
const isLoading = ref(false)
const countdown = ref(0)
const showCodeSection = ref(false)
const showPasswordSection = ref(false)

interface ForgotForm {
  email: string
  code: string
  newPassword: string
  confirmPassword: string
}

const forgotForm = reactive<ForgotForm>({
  email: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

const validateEmail = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入邮箱地址'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入有效的邮箱地址'))
  } else {
    callback()
  }
}

const validateCode = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入验证码'))
  } else if (!/^\d{6}$/.test(value)) {
    callback(new Error('验证码必须是6位数字'))
  } else {
    callback()
  }
}

const validateNewPassword = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入新密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请确认新密码'))
  } else if (value !== forgotForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const forgotRules = reactive<FormRules<ForgotForm>>({
  email: [{ validator: validateEmail, trigger: 'blur' }],
  code: [{ validator: validateCode, trigger: 'blur' }],
  newPassword: [{ validator: validateNewPassword, trigger: 'blur' }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
})

// 密码强度计算
const passwordStrength = computed(() => {
  const password = forgotForm.newPassword
  if (!password) return 0
  
  let strength = 0
  if (password.length >= 6) strength += 0.2
  if (password.length >= 8) strength += 0.2
  if (/[A-Z]/.test(password)) strength += 0.2
  if (/[0-9]/.test(password)) strength += 0.2
  if (/[^A-Za-z0-9]/.test(password)) strength += 0.2
  
  return strength
})

const passwordStrengthPercent = computed(() => {
  return Math.round(passwordStrength.value * 100)
})

const passwordStrengthClass = computed(() => {
  if (passwordStrength.value < 0.4) return 'strength-weak'
  if (passwordStrength.value < 0.7) return 'strength-medium'
  return 'strength-strong'
})

const passwordStrengthText = computed(() => {
  if (passwordStrength.value < 0.4) return '弱'
  if (passwordStrength.value < 0.7) return '中等'
  return '强'
})

const submitButtonText = computed(() => {
  if (!showCodeSection.value) return '发送验证码'
  if (!showPasswordSection.value) return '验证码'
  return '重置密码'
})

const sendCode = async () => {
  try {
    isLoading.value = true
    
    // 模拟发送验证码
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('验证码已发送到您的邮箱')
    showCodeSection.value = true
    
    // 开始倒计时
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (_error) {
    ElMessage.error('发送验证码失败，请重试')
  } finally {
    isLoading.value = false
  }
}

const handleSubmit = async () => {
  if (!forgotFormRef.value) return
  
  try {
    await forgotFormRef.value.validate()
    
    isLoading.value = true
    
    if (!showCodeSection.value) {
      // 第一步：发送验证码
      await sendCode()
    } else if (!showPasswordSection.value) {
      // 第二步：验证验证码
      await new Promise(resolve => setTimeout(resolve, 1000))
      ElMessage.success('验证码验证成功')
      showPasswordSection.value = true
    } else {
      // 第三步：重置密码
      await new Promise(resolve => setTimeout(resolve, 1500))
      ElMessage.success('密码重置成功，请使用新密码登录')
      router.push('/login')
    }
  } catch (_error) {
    console.error('表单验证失败:', error)
  } finally {
    isLoading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToRegister = () => {
  router.push('/register')
}
</script>

<style scoped>
.forgot-password-page {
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

.forgot-password-container {
  width: 100%;
  max-width: 480px;
}

.forgot-password-content {
  width: 100%;
  padding: 20px 16px;
}

.forgot-password-header {
  text-align: center;
  margin-bottom: 32px;
  padding: 20px 16px 12px;
}

.forgot-password-title {
  font-family: 'Inter', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #0d141c;
  margin: 0 0 8px 0;
  line-height: 35px;
}

.forgot-password-subtitle {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: #4d7399;
  margin: 0;
  line-height: 24px;
}

.forgot-password-form {
  margin-bottom: 16px;
}

.code-section,
.password-section {
  margin-top: 20px;
}

.submit-button {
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

.submit-button:hover {
  background-color: #0f6bc9;
}

.submit-button:focus {
  background-color: #0f6bc9;
}

.back-section {
  padding: 4px 16px 12px;
}

.back-links {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-links .back-link:first-child {
  border-right: 1px solid #e2e8f0;
  padding-right: 16px;
}

.back-links .back-link:last-child {
  padding-left: 16px;
}

.back-link {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4d7399;
  line-height: 21px;
  padding: 0;
}

.back-link:hover {
  color: #1280ed;
}

/* 输入框图标样式 */
.input-icon {
  color: #4d7399;
  font-size: 18px;
}

/* 密码强度指示器 */
.password-strength {
  margin: 12px 16px 20px;
  padding: 12px;
  background-color: #f7fafc;
  border-radius: 8px;
  border: 1px solid #cfdbe8;
}

.strength-label {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  color: #0d141c;
  margin-bottom: 8px;
}

.strength-bar {
  width: 100%;
  height: 4px;
  background-color: #e2e8f0;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 8px;
}

.strength-fill {
  height: 100%;
  transition: all 0.3s ease;
  border-radius: 2px;
}

.strength-fill.strength-weak {
  background-color: #f56565;
}

.strength-fill.strength-medium {
  background-color: #ed8936;
}

.strength-fill.strength-strong {
  background-color: #48bb78;
}

.strength-text {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 500;
  text-align: right;
}

.strength-text.strength-weak {
  color: #f56565;
}

.strength-text.strength-medium {
  color: #ed8936;
}

.strength-text.strength-strong {
  color: #48bb78;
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

:deep(.el-input-group__append) {
  padding: 0;
  background-color: transparent;
  border: none;
  box-shadow: none;
}

:deep(.el-input-group__append .el-button) {
  border: 1px solid #cfdbe8;
  border-radius: 0 8px 8px 0;
  height: 48px;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .forgot-password-page {
    padding: 20px;
  }
  
  .forgot-password-title {
    font-size: 24px;
    line-height: 30px;
  }
  
  .forgot-password-subtitle {
    font-size: 14px;
  }
  
  .forgot-password-content {
    padding: 16px 8px;
  }
  
  :deep(.el-form-item) {
    padding: 0 8px;
  }
  
  .forgot-password-header {
    padding: 16px 8px 12px;
  }
  
  .back-section {
    padding: 4px 8px 12px;
  }
  
  .password-strength {
    margin: 12px 8px 20px;
  }
}

@media (max-width: 480px) {
  .forgot-password-container {
    max-width: 100%;
  }
  
  .forgot-password-title {
    font-size: 22px;
  }
}
</style>