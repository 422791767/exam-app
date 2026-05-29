<template>
  <div>
    <h3>我的收藏 ({{ store.items.length }})</h3>
    <div v-if="store.items.length === 0">暂无收藏题目</div>
    <div v-for="(q, idx) in store.items" :key="q.id" class="collect-item">
      <span>{{ idx + 1 }}. {{ q.title }}</span>
      <el-button size="small" @click="remove(q.id)">取消收藏</el-button>
    </div>

    <!-- 右下角浮动练习按钮 -->
    <div class="fixed-practice-btn">
      <el-button type="primary" circle size="large" @click="startPractice">
        🔄 练习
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
.collect-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
}
</style>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCollectionStore } from './store'
import { usePracticeStore } from '@/modules/practice'

const router = useRouter()
const store = useCollectionStore()
const practiceStore = usePracticeStore()

onMounted(() => store.load())

function remove(id) {
  store.remove(id)
}

function startPractice() {
  if (store.items.length === 0) return
  practiceStore.start('order', [...store.items])
  router.push('/practice')
}
</script>

<style scoped>
.collect-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
}
</style>