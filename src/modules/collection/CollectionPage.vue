<template>
  <div>
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <h3 style="margin:0">我的收藏 ({{ store.items.length }})</h3>
      <el-button @click="$router.push('/')" size="small">返回</el-button>
    </div>

    <div v-if="store.items.length === 0" style="text-align:center;padding:40px;color:#999">暂无收藏</div>

    <div v-for="(q, idx) in store.items" :key="q.id" class="collect-row">
      <span class="row-index">{{ idx + 1 }}. </span>
      <span class="row-title">{{ q.title.replace(/^\d+\.\s*/, '') }}</span>
      <el-button size="small" @click="remove(q.id)">取消收藏</el-button>
    </div>

    <div style="margin-top: 16px; display: flex; gap: 8px;">
      <el-button @click="startPractice" size="small">练习</el-button>
      <el-button @click="$router.push('/')" size="small">返回首页</el-button>
    </div>
  </div>
</template>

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
/* 删除 .fixed-practice-btn 相关样式，保留 .collect-item 等 */
.row-title {
  font-size: 16px;
}

.el-button--small {
  font-size: 14px;
  padding: 6px 14px;
}
</style>