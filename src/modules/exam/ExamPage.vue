<template>
  <div>
    <div v-if="store.finished">
      <h2>考试结束</h2>
      <p>得分：{{ examScore }} / {{ store.questions.length }}</p>
      <p>正确率：{{ ((examScore / store.questions.length) * 100).toFixed(1) }}%</p>
      <el-button @click="$router.push('/')">返回首页</el-button>
    </div>
    <div v-else>
      <div class="exam-header">
        <span>剩余时间：{{ formatTime(store.remainingSeconds) }}</span>
        <span>{{ store.currentIndex + 1 }} / {{ store.questions.length }}</span>
      </div>
      <div v-if="currentQ">
        <h3>{{ currentQ.title }}</h3>
        <div v-if="currentQ.type === '判断'">
          <el-radio-group v-model="currentAns" @change="saveAnswer">
            <el-radio label="对">对</el-radio>
            <el-radio label="错">错</el-radio>
          </el-radio-group>
        </div>
        <div v-else-if="currentQ.type === '单选'">
          <el-radio-group v-model="currentAns" @change="saveAnswer">
            <el-radio v-for="(opt, letter) in options" :key="letter" :label="letter">{{ letter }}. {{ opt }}</el-radio>
          </el-radio-group>
        </div>
        <div v-else-if="currentQ.type === '多选'">
          <el-checkbox-group v-model="multiAns" @change="saveMulti">
            <el-checkbox v-for="(opt, letter) in options" :key="letter" :label="letter">{{ letter }}. {{ opt }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div class="nav">
        <el-button @click="prev" :disabled="store.currentIndex === 0">上一题</el-button>
        <el-button @click="next" :disabled="store.currentIndex === store.questions.length - 1">下一题</el-button>
        <el-button type="danger" @click="finishExam">交卷</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useExamStore } from './store'

const store = useExamStore()
const examScore = ref(0)
const currentAns = ref('')
const multiAns = ref([])

const currentQ = computed(() => store.questions[store.currentIndex])
const options = computed(() => {
  const q = currentQ.value
  if (!q) return {}
  const map = {}
  for (let l of ['A','B','C','D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
})

function loadCurrentAnswer() {
  const ans = store.answers[store.currentIndex] || ''
  if (currentQ.value?.type === '多选') {
    multiAns.value = ans ? ans.split('') : []
    currentAns.value = ''
  } else {
    currentAns.value = ans
    multiAns.value = []
  }
}

function saveAnswer() { store.answers[store.currentIndex] = currentAns.value }
function saveMulti() { store.answers[store.currentIndex] = multiAns.value.sort().join('') }
function prev() { if (store.currentIndex > 0) { store.currentIndex--; loadCurrentAnswer() } }
function next() { if (store.currentIndex < store.questions.length - 1) { store.currentIndex++; loadCurrentAnswer() } }
import { useExamRecordStore } from '@/modules/examRecord'

function finishExam() {
  const result = store.submit()
  examScore.value = result.score

  // 保存考试记录
  const recordStore = useExamRecordStore()
  recordStore.load()
  const timeTaken = 90 * 60 - store.remainingSeconds  // 总时间减去剩余时间 = 实际用时
  recordStore.addRecord({
    score: result.score,
    total: store.questions.length,
    timeTaken
  })
}
function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2,'0')
  const s = (sec % 60).toString().padStart(2,'0')
  return `${m}:${s}`
}

onMounted(() => { store.start(); loadCurrentAnswer() })
onBeforeUnmount(() => store.stopTimer())
</script>