<template>
  <div class="home">
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <h2>电工考试助手</h2>
      <div>
        <template v-if="authStore.isLoggedIn">
          <span>👤 {{ authStore.username }}
            <el-tag v-if="authStore.isAdmin" type="danger" size="small">管理员</el-tag>
          </span>
          <el-button @click="$router.push('/user')" size="small">个人中心</el-button>
        </template>
        <el-button v-else @click="$router.push('/login')" size="small">登录</el-button>
      </div>
    </div>

    <div class="stats">
      <span>总题量：{{ bankStore.questions.length }}</span>
      <span>错题数：{{ errorStore.errors.length }}</span>
    </div>

    <div class="btn-group">
      <el-button type="primary" @click="goPractice('order')">顺序练习</el-button>
      <el-button type="primary" @click="goPractice('random')">随机练习</el-button>
      <el-button type="warning" @click="$router.push('/error')">错题本</el-button>
      <el-button type="success" @click="$router.push('/exam')">模拟考试</el-button>
      <el-button type="warning" @click="$router.push('/collection')">我的收藏</el-button>

      <!-- 管理员专属按钮 -->
      <template v-if="authStore.isAdmin">
        <el-button type="info" @click="$router.push('/import')">题库导入</el-button>
        <el-button type="danger" @click="clearAllQuestions">一键删除题库</el-button>
      </template>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionBankStore } from '@/modules/questionBank'
import { useErrorBookStore } from '@/modules/errorBook'
import { usePracticeStore } from '@/modules/practice'
import { useAuthStore } from '@/modules/auth'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const bankStore = useQuestionBankStore()
const errorStore = useErrorBookStore()
const practiceStore = usePracticeStore()
const authStore = useAuthStore()

onMounted(async () => {
  authStore.initAdmin()    // 确保管理员账户存在
  await bankStore.init()
})

function goPractice(mode) {
  practiceStore.start(mode, null, mode === 'order')
  router.push('/practice')
}

function clearAllQuestions() {
  ElMessageBox.confirm('确定要清空所有题库吗？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'error'
  }).then(() => {
    bankStore.questions = []
    localStorage.removeItem('cachedQuestions')
    localStorage.setItem('examDeleted', 'true')
    ElMessage.success('题库已清空')
  }).catch(() => {})
}
</script>

<style scoped>
.stat-card {
  font-size: 18px;
}

.func-btn, .el-button--primary {
  font-size: 17px;
  padding: 14px 28px;
}</style>