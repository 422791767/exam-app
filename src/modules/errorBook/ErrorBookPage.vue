<template>
  <div>
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <h3 style="margin:0">错题本 ({{ store.errors.length }})</h3>
      <div style="display: flex; gap: 8px;">
        <el-button @click="startPractice" size="small">重练</el-button>
        <el-button @click="$router.push('/')" size="small">返回</el-button>
      </div>
    </div>

    <div v-if="store.errors.length === 0">暂无错题</div>
    <div v-for="(q, idx) in store.errors" :key="q.id" style="margin:10px 0">
      <span>{{ idx + 1 }}. {{ q.title }}</span>
      <el-button size="small" @click="remove(q.id)">删除</el-button>
    </div>

    <!-- 不再需要浮动按钮，已删除 -->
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
</style>