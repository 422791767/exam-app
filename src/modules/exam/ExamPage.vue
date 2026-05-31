<template>
  <div>
    <!-- 考试结束界面 -->
    <div v-if="store.finished">
      <h2>考试结束</h2>
      <p>得分：{{ examScore }} / {{ store.questions.length }}</p>
      <p>正确率：{{ ((examScore / store.questions.length) * 100).toFixed(1) }}%</p>
      <div style="margin-top: 20px;">
        <el-button type="success" @click="goToDetail">查看详情</el-button>
        <el-button @click="$router.push('/')">返回首页</el-button>
      </div>
    </div>

    <!-- 考试进行中 -->
    <div v-else>
      <div class="exam-header">
        <span>剩余时间：{{ formatTime(store.remainingSeconds) }}</span>
        <span>{{ store.currentIndex + 1 }} / {{ store.questions.length }}</span>
      </div>

      <div v-if="currentQ">
        <!-- 题型标签 -->
        <div class="question-type">
          <span class="type-label">{{ currentQ.type }}题</span>
        </div>

        <h3>{{ store.currentIndex + 1 }}. {{ displayExamTitle }}</h3>

        <!-- 判断题 -->
        <div v-if="currentQ.type === '判断'">
          <el-radio-group v-model="currentAns" @change="saveAnswer">
            <el-radio value="对">对</el-radio>
            <el-radio value="错">错</el-radio>
          </el-radio-group>
        </div>

        <!-- 单选题 -->
        <div v-else-if="currentQ.type === '单选'">
          <el-radio-group v-model="currentAns" @change="saveAnswer">
            <el-radio v-for="(opt, letter) in options" :key="letter" :value="letter">
              {{ letter }}. {{ opt }}
            </el-radio>
          </el-radio-group>
        </div>

        <!-- 多选题 -->
        <div v-else-if="currentQ.type === '多选'">
          <el-checkbox-group v-model="multiAns" @change="saveMulti">
            <el-checkbox v-for="(opt, letter) in options" :key="letter" :value="letter">
              {{ letter }}. {{ opt }}
            </el-checkbox>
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
import { useRouter } from 'vue-router'
import { useExamStore } from './store'
import { useExamRecordStore } from '@/modules/examRecord'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const store = useExamStore()
const examScore = ref(0)
const currentAns = ref('')
const multiAns = ref([])
const lastRecordId = ref(null)

const currentQ = computed(() => store.questions[store.currentIndex])
const options = computed(() => {
  const q = currentQ.value
  if (!q) return {}
  const map = {}
  for (let l of ['A', 'B', 'C', 'D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
})

// 去除题库自带编号
const displayExamTitle = computed(() => {
  const q = currentQ.value
  if (!q) return ''
  return q.title.replace(/^\d+\.\s*/, '')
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

function saveAnswer() {
  store.answers[store.currentIndex] = currentAns.value
}
function saveMulti() {
  store.answers[store.currentIndex] = multiAns.value.sort().join('')
}

function prev() {
  if (store.currentIndex > 0) {
    store.currentIndex--
    loadCurrentAnswer()
  }
}
function next() {
  if (store.currentIndex < store.questions.length - 1) {
    store.currentIndex++
    loadCurrentAnswer()
  }
}

function saveCurrentToStore() {
  const idx = store.currentIndex
  if (store.questions[idx]?.type === '多选') {
    store.answers[idx] = multiAns.value.sort().join('')
  } else {
    store.answers[idx] = currentAns.value
  }
}

function finishExam() {
  // 保存当前题目答案
  saveCurrentToStore()
  // 补全未作答题目
  for (let i = 0; i < store.questions.length; i++) {
    if (store.answers[i] === undefined || store.answers[i] === null) {
      store.answers[i] = ''
    } else {
      store.answers[i] = String(store.answers[i]).trim()
    }
  }

  const result = store.submit()
  examScore.value = result.score

  const recordStore = useExamRecordStore()
  recordStore.load()
  const timeTaken = store.totalSeconds - store.remainingSeconds
  recordStore.addRecord({
    score: result.score,
    total: store.questions.length,
    timeTaken,
    questions: store.questions,
    answers: { ...store.answers }
  })

  if (recordStore.records.length > 0) {
    lastRecordId.value = recordStore.records[0].id
  }
}

function goToDetail() {
  if (lastRecordId.value) {
    router.push(`/records/${lastRecordId.value}`)
  }
}

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0')
  const s = (sec % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

onMounted(async () => {
  let minutes = 90
  let count = 100

  try {
    const res1 = await ElMessageBox.prompt(
      '请输入考试时长（分钟）',
      '考试设置 - 时长',
      {
        confirmButtonText: '下一步',
        cancelButtonText: '取消',
        inputValue: '90',
        inputPattern: /^\d+$/,
        inputErrorMessage: '请输入有效的数字',
        inputValidator: (value) => {
          const num = parseInt(value)
          if (isNaN(num) || num < 1) return '考试时间不能少于 1 分钟'
          return true
        }
      }
    )
    minutes = parseInt(res1.value) || 90
  } catch {
    router.push('/')
    return
  }

  try {
    const res2 = await ElMessageBox.prompt(
      '请输入考题数量（道）',
      '考试设置 - 题数',
      {
        confirmButtonText: '开始考试',
        cancelButtonText: '取消',
        inputValue: '100',
        inputPattern: /^\d+$/,
        inputErrorMessage: '请输入有效的数字',
        inputValidator: (value) => {
          const num = parseInt(value)
          if (isNaN(num) || num < 1) return '考题数量不能少于 1 道'
          return true
        }
      }
    )
    count = parseInt(res2.value) || 100
  } catch {
    router.push('/')
    return
  }

  store.start(count, minutes)
  loadCurrentAnswer()
})

onBeforeUnmount(() => store.stopTimer())
</script>

<style scoped>
/* 题目标题加大 */
h3 {
  font-size: 1.5em;
  line-height: 1.5;
  margin-bottom: 28px;
}

/* 题型标签 */
.type-label {
  font-size: 1.2em;
  margin-bottom: 10px;
}

/* 单选/多选选项文字 */
.el-radio, .el-checkbox {
  font-size: 16px;
  padding: 12px 18px;
  margin-bottom: 4px;
}

/* 导航按钮区域间距 */
.nav {
  margin-top: 30px;
}

.record-item .info {
  font-size: 15px;
}
.question-title {
  font-size: 16px;
}
</style>