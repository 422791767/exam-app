<template>
  <div>
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <h3 style="margin:0">错题本 ({{ store.errors.length }})</h3>
      <el-button @click="$router.push('/')" size="small">返回</el-button>
    </div>

    <div v-if="store.errors.length === 0" style="text-align:center;padding:40px;color:#999">暂无错题</div>

    <!-- 单列简洁列表 -->
    <div v-for="(q, idx) in store.errors" :key="q.id" class="error-row">
      <span class="row-index">{{ idx + 1 }}. </span>
      <span class="row-title">{{ q.title.replace(/^\d+\.\s*/, '') }}</span>
      <el-button size="small" type="danger" @click="remove(q.id)">删除</el-button>
    </div>

    <div style="margin-top: 16px; display: flex; gap: 8px;">
      <el-button @click="startPractice" size="small">重练</el-button>
      <el-button @click="$router.push('/')" size="small">返回首页</el-button>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useErrorBookStore } from './store'
import { usePracticeStore } from '@/modules/practice'

const store = useErrorBookStore()
const router = useRouter()

onMounted(() => {
  store.loadErrors()
})

function remove(id) {
  store.removeError(id)
}

function startPractice() {
  const practiceStore = usePracticeStore()
  practiceStore.start('order', [...store.errors])
  router.push('/practice')
}
</script>

<style scoped>
/* 原有样式保留，删除 .fixed-practice-btn 相关样式 */
.row-title {
  font-size: 16px;
}

.el-button--small {
  font-size: 14px;
  padding: 6px 14px;
}
</style>