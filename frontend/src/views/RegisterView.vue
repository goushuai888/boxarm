<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-content">
        <!-- 标题 -->
        <div class="register-header">
          <h1 class="register-title">创建账户</h1>
        </div>
        
        <!-- 注册表单 -->
        <el-form 
          ref="registerFormRef" 
          :model="registerForm" 
          :rules="registerRules" 
          class="register-form"
          @keyup.enter="handleRegister"
        >
          <el-form-item prop="username">
            <el-input
              v-model="registerForm.username"
              placeholder="用户名"
              size="large"
              clearable
              maxlength="20"
              show-word-limit
              @focus="markFieldAsTouched('username')"
              @input="markFieldAsTouched('username')"
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <User />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item prop="email">
            <el-input
              v-model="registerForm.email"
              placeholder="邮箱地址"
              size="large"
              clearable
              @focus="markFieldAsTouched('email')"
              @input="markFieldAsTouched('email')"
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <Message />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="密码"
              size="large"
              clearable
              show-password
              @focus="markFieldAsTouched('password')"
              @input="markFieldAsTouched('password')"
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
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="确认密码"
              size="large"
              clearable
              show-password
              @focus="markFieldAsTouched('confirmPassword')"
              @input="markFieldAsTouched('confirmPassword')"
            >
              <template #prefix>
                <el-icon class="input-icon">
                  <Key />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
          
                    
          <!-- 用户协议 -->
          <el-form-item prop="agreement">
            <div class="form-options">
              <el-checkbox v-model="registerForm.agreement" @change="markFieldAsTouched('agreement')" />
              <div class="agreement-section">
                <span class="agreement-text">
                  我已阅读并同意
                  <el-button type="text" class="agreement-link" @click="showAgreement">《用户协议》</el-button>
                  和
                  <el-button type="text" class="agreement-link" @click="showPrivacy">《隐私政策》</el-button>
                </span>
              </div>
            </div>
          </el-form-item>
          
          <!-- 注册按钮 -->
          <el-form-item>
            <el-button 
              type="primary" 
              size="large" 
              class="register-button"
              :loading="isLoading"
              @click="handleRegister"
            >
              <span v-if="!isLoading">创建账户</span>
              <span v-else>注册中...</span>
            </el-button>
          </el-form-item>
        </el-form>
        
  
        <!-- 链接区域 -->
        <div class="links-section">
          <div class="login-link-section">
            <el-button 
              type="text" 
              class="login-link"
              @click="goToLogin"
            >
              已有账号？立即登录
            </el-button>
          </div>
          <div class="forgot-link-section">
            <el-button 
              type="text" 
              class="forgot-link"
              @click="goToForgotPassword"
            >
              忘记密码？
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
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Message, Key } from '@element-plus/icons-vue'
import { authApi } from '@/services/realApi'

// 使用markRaw避免图标组件被响应式包装
markRaw({
  User,
  Lock,
  Message,
  Key
})

const router = useRouter()
const registerFormRef = ref<FormInstance>()
const isLoading = ref(false)

// 跟踪用户已经交互过的字段
const touchedFields = reactive({
  username: false,
  email: false,
  password: false,
  confirmPassword: false,
  agreement: false
})

interface RegisterForm {
  username: string
  email: string
  password: string
  confirmPassword: string
  agreement: boolean
}

const registerForm = reactive<RegisterForm>({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

// 表单验证规则
const validateUsername = async (_rule: any, value: any, callback: any) => {
  // 如果字段从未被触碰且为空，不显示错误
  if (!touchedFields.username && !value) {
    callback()
    return
  }
  
  if (!value) {
    callback(new Error('请输入用户名'))
    return
  } 
  
  if (value.length < 3) {
    callback(new Error('用户名至少3个字符'))
    return
  } 
  
  if (value.length > 20) {
    callback(new Error('用户名不能超过20个字符'))
    return
  }

  // 检查用户名格式（字母、数字、下划线，不支持中文）
  if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    callback(new Error('用户名只能包含字母、数字和下划线'))
    return
  }
  
  try {
    // 检查用户名是否已被占用
    const response = await authApi.checkUsernameAvailability(value)
    if (response.success && !response.data.available) {
      callback(new Error('该用户名已被占用，请使用其他用户名'))
    } else {
      callback()
    }
  } catch (error) {
    // 网络错误时不阻止验证，只进行格式检查
    console.warn('用户名可用性检查失败:', error)
    callback()
  }
}

const validateEmail = async (_rule: any, value: any, callback: any) => {
  // 如果字段从未被触碰且为空，不显示错误
  if (!touchedFields.email && !value) {
    callback()
    return
  }
  
  if (!value) {
    callback(new Error('请输入邮箱地址'))
    return
  } 
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    callback(new Error('请输入正确的邮箱地址'))
    return
  }
  
  try {
    // 检查邮箱是否已被占用
    const response = await authApi.checkEmailAvailability(value)
    if (response.success && !response.data.available) {
      callback(new Error('该邮箱已被占用，请使用其他邮箱'))
    } else {
      callback()
    }
  } catch (error) {
    // 网络错误时不阻止验证，只进行格式检查
    console.warn('邮箱可用性检查失败:', error)
    callback()
  }
}

const validatePassword = (_rule: any, value: any, callback: any) => {
  // 如果字段从未被触碰且为空，不显示错误
  if (!touchedFields.password && !value) {
    callback()
    return
  }
  
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else {
    if (registerForm.confirmPassword) {
      registerFormRef.value?.validateField('confirmPassword')
    }
    callback()
  }
}

const validateConfirmPassword = (_rule: any, value: any, callback: any) => {
  // 如果字段从未被触碰且为空，不显示错误
  if (!touchedFields.confirmPassword && !value) {
    callback()
    return
  }
  
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次密码输入不一致'))
  } else {
    callback()
  }
}

const validateAgreement = (_rule: any, value: any, callback: any) => {
  // 如果字段从未被触碰且为空，不显示错误
  if (!touchedFields.agreement && !value) {
    callback()
    return
  }
  
  if (!value) {
    callback(new Error('请同意用户协议和隐私政策'))
  } else {
    callback()
  }
}

const registerRules = reactive<FormRules<RegisterForm>>({
  username: [{ validator: validateUsername, trigger: 'blur' }],
  email: [{ validator: validateEmail, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }],
  agreement: [{ validator: validateAgreement, trigger: 'change' }]
})

// 字段触碰处理函数
const markFieldAsTouched = (field: keyof typeof touchedFields) => {
  touchedFields[field] = true
}


// 事件处理
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  // 提交时标记所有字段为已触碰，以显示所有验证错误
  Object.keys(touchedFields).forEach(key => {
    touchedFields[key as keyof typeof touchedFields] = true
  })
  
  try {
    await registerFormRef.value.validate()
    
    isLoading.value = true
    
    // 调用真实API注册
    const registerData = {
      username: registerForm.username,
      email: registerForm.email,
      password: registerForm.password,
      role: 'USER' // 默认注册为普通用户 (注意：后端枚举值为大写)
    }
    
    console.log('正在注册用户:', registerData)
    const response = await authApi.register(registerData)
    
    if (response.success) {
      ElMessage({
        type: 'success',
        message: '注册成功！欢迎加入！',
        duration: 3000
      })
      
      // 清空表单
      Object.assign(registerForm, {
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        agreement: false
      })
      
      router.push('/login')
    } else {
      throw new Error(response.message || '注册失败')
    }
  } catch (error: any) {
    console.error('注册失败:', error)
    
    // 如果是表单验证错误，显示更友好的提示
    if (error && typeof error === 'object' && !error.response) {
      ElMessage.error('请检查表单填写是否完整和正确')
    } else {
      // 处理后端返回的具体错误
      const errorMessage = error.response?.data?.message || error.message || '注册失败，请重试'
      
      if (errorMessage.includes('already exists') || errorMessage.includes('已存在') || errorMessage.includes('already taken') || errorMessage.includes('已被占用')) {
        ElMessage.error('用户名或邮箱已被占用，请重新检查并修改')
        // 触发重新验证
        if (registerFormRef.value) {
          registerFormRef.value.validateField('username')
          registerFormRef.value.validateField('email')
        }
      } else {
        ElMessage.error(errorMessage)
      }
    }
  } finally {
    isLoading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToForgotPassword = () => {
  router.push('/forgot-password')
}

const showAgreement = () => {
  ElMessageBox.alert(`
    <h3>用户协议</h3>
    <p>1. 用户在使用本服务时应遵守相关法律法规。</p>
    <p>2. 禁止在本平台发布违法、有害信息。</p>
    <p>3. 用户应保护好自己的账户安全。</p>
    <p>4. 本平台保留对违规行为的处理权力。</p>
  `, '用户协议', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '我已阅读'
  })
}

const showPrivacy = () => {
  ElMessageBox.alert(`
    <h3>隐私政策</h3>
    <p>1. 我们将保护您的个人隐私信息。</p>
    <p>2. 不会向第三方泄露您的个人信息。</p>
    <p>3. 收集的信息仅用于服务体验优化。</p>
    <p>4. 您有权随时请求删除个人信息。</p>
  `, '隐私政策', {
    dangerouslyUseHTMLString: true,
    confirmButtonText: '我已阅读'
  })
}

</script>

<style scoped>
.register-page {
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

.register-container {
  width: 100%;
  max-width: 480px;
}

.register-content {
  width: 100%;
  padding: 20px 16px;
}

.register-header {
  text-align: center;
  margin-bottom: 32px;
  padding: 20px 16px 12px;
}

.register-title {
  font-family: 'Inter', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #0d141c;
  margin: 0;
  line-height: 35px;
}

.register-form {
  margin-bottom: 16px;
}


.form-options {
  background-color: #f7fafc;
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 12px 16px;
  margin-bottom: 0;
  border-radius: 8px;
  gap: 12px;
  flex-wrap: nowrap;
}

.agreement-section {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.agreement-text {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #0d141c;
  line-height: 21px;
  flex: 1;
  min-width: 0;
}

.agreement-link {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #1280ed;
  padding: 0;
  margin: 0 2px;
  text-decoration: none;
  display: inline;
  vertical-align: baseline;
}

.agreement-link:hover {
  color: #0f6bc9;
  text-decoration: underline;
}

.register-button {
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

.register-button:hover {
  background-color: #0f6bc9;
}

.register-button:focus {
  background-color: #0f6bc9;
}


.links-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 16px 12px;
}

.login-link-section,
.forgot-link-section {
  flex: 1;
  text-align: center;
}

.forgot-link-section {
  border-left: 1px solid #e2e8f0;
}

.login-link {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4d7399;
  line-height: 21px;
  padding: 0;
}

.forgot-link {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  color: #4d7399;
  line-height: 21px;
  padding: 0;
}

.login-link:hover,
.forgot-link:hover {
  color: #1280ed;
}

/* 输入框图标样式 */
.input-icon {
  color: #4d7399;
  font-size: 18px;
}

/* Element Plus 样式覆盖 */
:deep(.el-form-item) {
  margin-bottom: 16px;
  padding: 0 16px;
}

/* 协议同意表单项特殊处理 */
:deep(.el-form-item[prop="agreement"]) {
  margin-bottom: 8px;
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

:deep(.el-input__count) {
  font-family: 'Inter', sans-serif;
  font-size: 12px;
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

/* 表单验证错误信息样式 */
:deep(.el-form-item__error) {
  position: relative;
  top: 0;
  left: 16px;
  padding-top: 2px;
  font-size: 12px;
  line-height: 1;
  color: #f56c6c;
  background-color: transparent;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-page {
    padding: 20px;
  }
  
  .register-title {
    font-size: 24px;
    line-height: 30px;
  }
  
  .register-content {
    padding: 16px 8px;
  }
  
  :deep(.el-form-item) {
    padding: 0 8px;
    margin-bottom: 14px;
  }
  
  .register-header {
    padding: 16px 8px 12px;
  }
  
  .login-section {
    padding: 4px 8px 12px;
  }
  
    
  .form-options {
    flex-wrap: nowrap;
    align-items: center;
    padding: 14px 8px;
    gap: 10px;
  }
  
  .agreement-text {
    font-size: 13px;
  }
  
  :deep(.el-form-item__error) {
    left: 8px;
    font-size: 11px;
  }
}

@media (max-width: 480px) {
  .register-container {
    max-width: 100%;
  }
  
  .register-title {
    font-size: 22px;
  }
  
  .form-options {
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    padding: 12px;
    gap: 8px;
    min-height: auto;
    flex-wrap: nowrap;
  }
  
  .agreement-section {
    flex: 1;
    min-width: 0;
  }
  
  .agreement-text {
    font-size: 12px;
    line-height: 18px;
  }
  
    
  :deep(.el-form-item__error) {
    left: 12px;
    font-size: 11px;
  }
}

@media (max-width: 360px) {
  .form-options {
    padding: 10px 8px;
    gap: 6px;
    flex-wrap: nowrap;
    align-items: center;
  }
  
  .agreement-text {
    font-size: 11px;
    line-height: 16px;
  }
  
  :deep(.el-checkbox__inner) {
    width: 16px;
    height: 16px;
  }
  
  .agreement-link {
    font-size: 11px;
  }
  
  :deep(.el-form-item__error) {
    left: 8px;
    font-size: 10px;
    padding-top: 2px;
  }
}
</style>