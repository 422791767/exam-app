<template>
  <div class="user-center">
    <div class="profile-card">
      <!-- 用户头像占位 -->
      <div class="avatar">
        <span class="avatar-text">{{ authStore.username.charAt(0).toUpperCase() }}</span>
      </div>
      <h2 class="username">{{ authStore.username }}</h2>
      <el-tag v-if="authStore.isAdmin" type="danger" size="small">管理员</el-tag>

      <!-- 统计信息（可扩展） -->
      <div class="stats">
        <div class="stat-item">
          <span class="stat-value">{{ errorCount }}</span>
          <span class="stat-label">错题数</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">{{ collectCount }}</span>
          <span class="stat-label">收藏题</span>
        </div>
      </div>

      <!-- 操作按钮组 -->
      <div class="actions">
        <el-button type="primary" @click="showChangePasswordDialog" block>修改密码</el-button>
        <el-button type="danger" @click="handleLogout" block>退出登录</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './store'
import { useErrorBookStore } from '@/modules/errorBook'
import { useCollectionStore } from '@/modules/collection'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()
const errorStore = useErrorBookStore()
const collectionStore = useCollectionStore()

// 计算统计数据
const errorCount = computed(() => {
  errorStore.loadErrors()
  return errorStore.errors.length
})
const collectCount = computed(() => {
  collectionStore.load()
  return collectionStore.items.length
})

onMounted(() => {
  errorStore.loadErrors()
  collectionStore.load()
})

// 退出登录
function handleLogout() {
  authStore.logout()
  ElMessage.success('已退出')
  router.push('/login')
}

// 修改密码弹窗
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
    if (!newPwd) return
    const result = authStore.changePassword(oldPwd, newPwd)
    if (result.success) {
      ElMessage.success('密码修改成功，下次登录请使用新密码')
    } else {
      ElMessage.error(result.msg)
    }
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.user-center {
  display: flex;
  justify-content: center;
  padding-top: 30px;
}
.profile-card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px 30px;
  width: 100%;
  max-width: 400px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  border: 1px solid rgba(255,255,255,0.6);
}
.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-text {
  color: white;
  font-size: 32px;
  font-weight: bold;
}
.username {
  font-size: 24px;
  margin-bottom: 10px;
}
.stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin: 25px 0;
}
.stat-item {
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 22px;
  font-weight: bold;
  color: #667eea;
}
.stat-label {
  font-size: 14px;
  color: #888;
}
.actions {
  margin-top: 20px;
}
.actions .el-button {
  margin-bottom: 12px;
}
</style>