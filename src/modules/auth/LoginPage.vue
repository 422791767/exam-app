<template>
  <div class="login-container">
    <div class="login-card">
      <h2>电工考试助手</h2>
      <p>登录或注册以保存进度</p>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="登录" name="login">
          <el-input v-model="loginForm.username" placeholder="用户名" style="margin-bottom:15px" />
          <el-input v-model="loginForm.password" type="password" placeholder="密码" show-password />
          <el-button type="primary" @click="handleLogin" :loading="loading" style="width:100%;margin-top:20px">
            登录
          </el-button>
        </el-tab-pane>

        <el-tab-pane label="注册" name="register">
          <el-input v-model="registerForm.username" placeholder="用户名" style="margin-bottom:15px" />
          <el-input v-model="registerForm.password" type="password" placeholder="密码" show-password />
          <el-button type="success" @click="handleRegister" :loading="loading" style="width:100%;margin-top:20px">
            注册
          </el-button>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './store'
import { ElMessage } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()
const activeTab = ref('login')
const loading = ref(false)

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', password: '' })

function handleLogin() {
  loading.value = true
  const result = authStore.login(loginForm.username, loginForm.password)
  loading.value = false
  if (result.success) {
    ElMessage.success('登录成功')
    router.push('/')
  } else {
    ElMessage.error(result.msg)
  }
}

function handleRegister() {
  loading.value = true
  const result = authStore.register(registerForm.username, registerForm.password)
  loading.value = false
  if (result.success) {
    ElMessage.success('注册成功，请登录')
    activeTab.value = 'login'
    loginForm.username = registerForm.username
    registerForm.username = ''
    registerForm.password = ''
  } else {
    ElMessage.error(result.msg)
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
}
.login-card {
  background: rgba(255,255,255,0.9);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  text-align: center;
}
h2 { margin-bottom: 10px; }
</style>