<template v-if="authStore.isAdmin">
  <div class="user-center">
    <div class="card">
      <h3>个人中心</h3>
      <p>当前用户：<strong>{{ authStore.username }}</strong></p>
      <el-button type="danger" @click="handleLogout">退出登录</el-button>
      <el-button type="warning" @click="handleDelete">注销账号</el-button>
      <el-button type="primary" @click="showChangePasswordDialog">修改管理员密码</el-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from './store'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()


async function showChangePasswordDialog() {
  try {
    const { value: oldPwd } = await ElMessageBox.prompt('请输入原密码', '修改密码', {
      inputType: 'password',
      confirmButtonText: '下一步'
    })
    const { value: newPwd } = await ElMessageBox.prompt('请输入新密码', '修改密码', {
      inputType: 'password',
      confirmButtonText: '确认修改'
    })
    const result = authStore.changeAdminPassword(oldPwd, newPwd)
    if (result.success) {
      ElMessage.success('密码修改成功')
    } else {
      ElMessage.error(result.msg)
    }
  } catch {
    // 取消
  }
}
function handleLogout() {
  authStore.logout()
  ElMessage.success('已退出')
  router.push('/login')
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('注销账号将清除所有学习数据，确认？', '警告', { type: 'error' })
    authStore.deleteUser(authStore.username)
    ElMessage.success('账号已注销')
    router.push('/login')
  } catch {}
}
</script>

<style scoped>
.user-center {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
}
.card {
  background: rgba(255,255,255,0.85);
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  text-align: center;
}
.card h3 { margin-bottom: 20px; }
.card p { margin-bottom: 20px; font-size: 16px; }
</style>