<template>
  <div>
    <h3>错题本 ({{ store.errors.length }})</h3>
    <div v-if="store.errors.length === 0">暂无错题</div>
    <div v-for="(q, idx) in store.errors" :key="q.id" style="margin:10px 0">
      <span>{{ idx + 1 }}. {{ q.title }}</span>
      <el-button size="small" @click="remove(q.id)">删除</el-button>
    </div>

    <!-- 右下角浮动重练按钮 -->
    <div class="fixed-practice-btn">
      <el-button type="primary" circle size="large" @click="startPractice">
        🔄 重练
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.fixed-practice-btn {
  position: fixed;
  right: 24px;
  bottom: 40px;
  z-index: 1000;
}
.fixed-practice-btn .el-button {
  width: 64px;
  height: 64px;
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}
</style>

<script setup>
import { useRouter } from 'vue-router'
import { useErrorBookStore } from './store'
import { usePracticeStore } from '@/modules/practice'

const store = useErrorBookStore()
const router = useRouter()

function remove(id) { store.removeError(id) }

function startPractice() {
  const practiceStore = usePracticeStore()
  practiceStore.start('order', [...store.errors])
  router.push('/practice')
}
</script>