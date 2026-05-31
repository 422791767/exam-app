<template>
  <div>
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
      <el-button @click="$router.push('/records')" size="small">返回</el-button>
      <h3 style="margin:0">考试详情</h3>
    </div>

    <div v-if="record" class="card">
      <p>考试时间：{{ record.date }}</p>
      <p>得分：{{ record.score }} / {{ record.total }} ({{ record.rate }}%)</p>
      <p>用时：{{ formatTime(record.timeTaken) }}</p>
    </div>

    <div v-if="record">
      <div v-for="(q, idx) in record.questions" :key="q.id || idx" class="question-item">
        <div class="question-header">
          <span>[{{ q.type }}] 第{{ idx + 1 }}题</span>
          <span :style="{ color: checkCorrect(q, idx) ? 'green' : 'red' }">
            {{ checkCorrect(q, idx) ? '✓ 正确' : '✗ 错误' }}
          </span>
        </div>
        <p class="question-title">{{ q.title }}</p>

        <!-- 显示选项 -->
        <div v-for="(opt, letter) in getOptions(q)" :key="letter" class="option-item"
          :class="{
            'correct-highlight': q.ans.includes(letter),
            'wrong-highlight': !q.ans.includes(letter) && record.answers[idx]?.includes(letter)
          }">
          {{ letter }}. {{ opt }}
          <span v-if="!record.answers[idx] || record.answers[idx].trim() === ''">
            ← 未作答
          </span>
          <span v-else-if="record.answers[idx]?.includes(letter)">
            ← 你的答案
          </span>
        </div>

        <p>正确答案：{{ q.ans }}</p>
        <p>解析：{{ q.analy || '暂无解析' }}</p>
      </div>
    </div>
    <div v-else>
      <p>记录不存在</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useExamRecordStore } from './store'

const route = useRoute()
const recordStore = useExamRecordStore()

const recordId = route.params.id
const record = computed(() => recordStore.records.find(r => r.id === recordId))

onMounted(() => {
  recordStore.load()
})

// 获取选项映射（判断题自动生成"对"、"错"选项）
function getOptions(q) {
  if (q.type === '判断') return { '对': '对', '错': '错' }
  const map = {}
  for (let l of ['A', 'B', 'C', 'D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
}

function checkCorrect(q, idx) {
  const userAns = record.value?.answers[idx]
  if (!userAns || userAns.trim() === '') {
    return false
  }
  return isAnswerCorrect(q, userAns)
}

function isAnswerCorrect(q, userAns) {
  if (!userAns) return false
  const correctAns = (q.ans || '').trim()
  const userAnswer = userAns.trim()

  if (q.type === '判断') {
    return correctAns === userAnswer
  }
  if (q.type === '多选') {
    // 多选答案按字母排序后比较，去除空格
    const correct = correctAns.split('').filter(c => c !== ' ').sort().join('')
    const user = userAnswer.split('').filter(c => c !== ' ').sort().join('')
    return correct === user && correct.length > 0
  }
  // 单选题
  return correctAns === userAnswer
}

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = (sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}
</script>

<style scoped>
.question-item {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-weight: bold;
}
.option-item {
  padding: 8px 12px;
  margin: 4px 0;
  border-radius: 8px;
  border: 1px solid #eee;
}
.correct-highlight {
  background-color: #f0fdf4;
  border-color: #4caf50;
}
.wrong-highlight {
  background-color: #fef2f2;
  border-color: #f44336;
}

.record-item .info {
  font-size: 15px;
}
.question-title {
  font-size: 16px;
}

</style>