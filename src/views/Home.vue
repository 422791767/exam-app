<template>
  <div class="home">
    <h2>电工考试助手</h2>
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
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionBankStore } from '@/modules/questionBank'
import { useErrorBookStore } from '@/modules/errorBook'
import { usePracticeStore } from '@/modules/practice'

const router = useRouter()
const bankStore = useQuestionBankStore()
const errorStore = useErrorBookStore()
const practiceStore = usePracticeStore()

onMounted(async () => {
  await bankStore.init()
})

function goPractice(mode) {
  // 顺序练习时传入 resume = true，随机练习不恢复
  practiceStore.start(mode, null, mode === 'order')
  router.push('/practice')
}
</script>