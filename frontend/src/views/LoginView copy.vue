<template>
  <div class="login-container">
    <div class="login-wrapper">
      <div class="form-section">
        <div class="form-container">
          <div class="title-section">
            <h1 class="title">登录</h1>
          </div>

          <el-form :model="loginForm" class="login-form" @submit.prevent="handleLogin">
            <el-form-item>
              <label class="form-label">用户名/电子邮箱</label>
              <el-input
                v-model="loginForm.email"
                class="form-input"
                size="large"
              />
            </el-form-item>

            <el-form-item>
              <label class="form-label">密码</label>
              <el-input
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                size="large"
              >
                <template #suffix>
                  <el-icon @click="togglePassword" class="password-icon">
                    <View v-if="!showPassword" />
                    <Hide v-else />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>

            <div class="form-options">
              <el-checkbox v-model="loginForm.rememberMe" class="remember-checkbox">
                记住我
              </el-checkbox>
              <router-link to="/forgot-password" class="forgot-link">
                忘记密码?
              </router-link>
            </div>

            <el-button
              type="primary"
              class="login-button"
              size="large"
              @click="handleLogin"
            >
              登录
            </el-button>
          </el-form>

          <div class="register-link">
            <span class="register-text">
              没有账号?
              <router-link to="/register" class="register-link-text">
                现在就注册
              </router-link>
            </span>
          </div>
        </div>

        <footer class="footer">
          <div class="footer-content">
            <el-link :underline="false" class="footer-link">服务条款</el-link>
            <el-link :underline="false" class="footer-link">隐私政策</el-link>
            <div class="language-selector">
              <el-icon class="language-icon">
                <Document />
              </el-icon>
              <span>中文 (简体)</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { View, Hide, Document } from '@element-plus/icons-vue'

const loginForm = ref({
  email: '',
  password: '',
  rememberMe: false
})

const showPassword = ref(false)

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const handleLogin = () => {
  console.log('登录信息:', loginForm.value)
}
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  margin: 0 !important;
  padding: 0 !important;
  width: 100% !important;
  overflow-x: hidden;
  position: relative;
}

#app {
  margin: 0 !important;
  padding: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  position: relative;
}
</style>

<style scoped>
.login-container {
  background-color: #f9fafb;
  height: 100vh;
  width: 100vw;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  position: relative;
  box-sizing: border-box;
}

.login-wrapper {
  display: flex;
  height: 100vh;
  width: 100%;
  margin: 0;
  padding: 0;
}

.form-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  box-sizing: border-box;
}

.form-container {
  width: 100%;
  max-width: 500px;
  margin-top: 0;
}

.title-section {
  text-align: center;
  margin-bottom: 32px;
}

@media (min-width: 768px) {
  .title-section {
    margin-bottom: 40px;
  }
}

.title {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

@media (min-width: 768px) {
  .title {
    font-size: 24px;
  }
}

.login-form {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 4px;
}

.form-input {
  margin-top: 4px;
}

.form-input :deep(.el-input__wrapper) {
  border-radius: 6px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  border: 1px solid #d1d5db;
}

.form-input :deep(.el-input__wrapper:focus-within) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px #3b82f6;
}

.password-icon {
  color: #9ca3af;
  cursor: pointer;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.remember-checkbox :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #111827;
}

.forgot-link {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  text-decoration: none;
}

.forgot-link:hover {
  color: #3b82f6;
}

.login-button {
  width: 100%;
  background-color: #2563eb;
  border-color: #2563eb;
  border-radius: 6px;
  font-weight: 500;
}

.login-button:hover {
  background-color: #1d4ed8;
  border-color: #1d4ed8;
}

.register-link {
  text-align: center;
  font-size: 14px;
}

.register-text {
  color: #6b7280;
}

.register-link-text {
  font-weight: 500;
  color: #2563eb;
}

.register-link-text:hover {
  color: #1d4ed8;
}

.footer {
  width: 100%;
  max-width: 500px;
  margin-top: 32px;
  margin-bottom: 32px;
  text-align: center;
}

.footer-content {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #6b7280;
  flex-wrap: wrap;
}

.footer-link {
  font-size: 12px;
  color: #6b7280;
}

.footer-link:hover {
  text-decoration: underline;
}

.language-selector {
  display: flex;
  align-items: center;
  gap: 4px;
}

.language-icon {
  font-size: 16px;
}
</style>