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
        <h3>{{ currentQ.title }}</h3>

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
            <el-radio
              v-for="(opt, letter) in options"
              :key="letter"
              :value="letter"
            >
              {{ letter }}. {{ opt }}
            </el-radio>
          </el-radio-group>
        </div>

        <!-- 多选题 -->
        <div v-else-if="currentQ.type === '多选'">
          <el-checkbox-group v-model="multiAns" @change="saveMulti">
            <el-checkbox
              v-for="(opt, letter) in options"
              :key="letter"
              :value="letter"
            >
              {{ letter }}. {{ opt }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <div class="nav">
        <el-button @click="prev" :disabled="store.currentIndex === 0">
          上一题
        </el-button>
        <el-button
          @click="next"
          :disabled="store.currentIndex === store.questions.length - 1"
        >
          下一题
        </el-button>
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

// 加载当前题目的已选答案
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

// 切换题目时保存当前答案并加载新题
function prev() {
  if (store.currentIndex > 0) {
    // 保存当前答案
    saveCurrentToStore()
    store.currentIndex--
    loadCurrentAnswer()
  }
}
function next() {
  if (store.currentIndex < store.questions.length - 1) {
    saveCurrentToStore()
    store.currentIndex++
    loadCurrentAnswer()
  }
}

// 将当前选择的答案存入 store（不区分题型）
function saveCurrentToStore() {
  const idx = store.currentIndex
  if (store.questions[idx]?.type === '多选') {
    store.answers[idx] = multiAns.value.sort().join('')
  } else {
    store.answers[idx] = currentAns.value
  }
}

// 交卷前的核心：强制补全所有题目答案，确保无遗漏
function finishExam() {
  // 1. 保存正在看的题目
  saveCurrentToStore()

  // 2. 遍历所有题目，将未保存的答案设为空字符串
  for (let i = 0; i < store.questions.length; i++) {
    if (store.answers[i] === undefined || store.answers[i] === null) {
      store.answers[i] = ''
    } else {
      // 去除前后空格，统一格式
      store.answers[i] = String(store.answers[i]).trim()
    }
  }

  // 3. 提交评分
  const result = store.submit()
  examScore.value = result.score

  // 4. 保存考试记录（含完整答案）
  const recordStore = useExamRecordStore()
  recordStore.load()
  const timeTaken = store.totalSeconds - store.remainingSeconds
  recordStore.addRecord({
    score: result.score,
    total: store.questions.length,
    timeTaken,
    questions: store.questions,
    answers: { ...store.answers }   // 拷贝补全后的答案对象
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

onMounted(() => {
  store.start()
  loadCurrentAnswer()
})
onBeforeUnmount(() => store.stopTimer())
</script>