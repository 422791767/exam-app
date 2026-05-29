<template>
  <div>
    <h3>考试记录</h3>
    <div v-if="store.records.length === 0">暂无考试记录</div>
    <div v-for="rec in store.records" :key="rec.id" class="record-item">
      <div class="info">
        <span>{{ rec.date }}</span>
        <span>得分：{{ rec.score }}/{{ rec.total }} ({{ rec.rate }}%)</span>
        <span>用时：{{ formatTime(rec.timeTaken) }}</span>
      </div>
      <div class="actions">
        <el-button size="small" @click="viewDetail(rec.id)">详情</el-button>
        <el-button size="small" type="danger" @click="remove(rec.id)">删除</el-button>
      </div>
    </div>
    <el-button @click="$router.push('/')">返回首页</el-button>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useExamRecordStore } from './store'

const router = useRouter()
const store = useExamRecordStore()
onMounted(() => store.load())

function remove(id) {
  store.removeRecord(id)
}

function viewDetail(id) {
  router.push(`/records/${id}`)
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}
</script>

<style scoped>
.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
}
.info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.actions {
  display: flex;
  gap: 8px;
}
</style>