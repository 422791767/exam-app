<template>
  <div>
    <h3>错题本 ({{ store.errors.length }})</h3>
    <div v-if="store.errors.length === 0">暂无错题</div>
    <div v-for="(q, idx) in store.errors" :key="q.id" style="margin:10px 0">
      <span>{{ idx + 1 }}. {{ q.title }}</span>
      <el-button size="small" @click="remove(q.id)">删除</el-button>
    </div>
    <el-button @click="startPractice">错题重练</el-button>
  </div>
</template>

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