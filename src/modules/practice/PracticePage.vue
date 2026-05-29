<template>
  <div>
    <!-- 顶部栏：第一行按钮，第二行进度 -->
    <div class="header">
      <div class="header-top">
        <el-button @click="toggleCollect" :type="isCollected ? 'warning' : 'default'" size="small">
          {{ isCollected ? '取消收藏' : '收藏' }}
        </el-button>
        <el-button @click="$router.push('/')">返回</el-button>
      </div>
      <div class="header-bottom">
        <span>题目 {{ store.currentIndex + 1 }} / {{ store.total }}</span>
      </div>
    </div>

    <!-- 题目内容 -->
    <div v-if="store.currentQuestion">
      <!-- 题型标识 -->
      <div class="question-type">
        <span class="type-label">{{ store.currentQuestion.type }}题</span>
      </div>

      <h3>{{ store.currentQuestion.title }}</h3>

      <!-- 判断题 -->
      <div v-if="store.currentQuestion.type === '判断'">
        <el-radio-group v-model="selectedAnswer" :disabled="answerLocked" @change="submitAnswer">
          <el-radio value="对">对</el-radio>
          <el-radio value="错">错</el-radio>
        </el-radio-group>
      </div>

      <!-- 单选题 -->
      <div v-else-if="store.currentQuestion.type === '单选'">
        <el-radio-group v-model="selectedAnswer" :disabled="answerLocked" @change="submitAnswer">
          <el-radio v-for="(opt, letter) in options" :key="letter" :value="letter">
            {{ letter }}. {{ opt }}
          </el-radio>
        </el-radio-group>
      </div>

      <!-- 多选题 -->
      <div v-else-if="store.currentQuestion.type === '多选'">
        <el-checkbox-group v-model="selectedMulti" :disabled="answerLocked">
          <el-checkbox v-for="(opt, letter) in options" :key="letter" :value="letter">
            {{ letter }}. {{ opt }}
          </el-checkbox>
        </el-checkbox-group>
        <el-button type="primary" @click="submitMulti" class="submit-multi-btn"
          :disabled="answerLocked">提交答案</el-button>
      </div>

      <!-- 答题结果与解析 -->
      <div v-if="showResult" class="result">
        <p v-if="isCorrect">✅ 回答正确</p>
        <p v-else>❌ 回答错误，正确答案：{{ store.currentQuestion.ans }}</p>
        <p>解析：{{ store.currentQuestion.analy }}</p>
      </div>

      <!-- 导航按钮 -->
      <div class="nav">
        <el-button @click="prevQuestion" :disabled="store.currentIndex === 0">上一题</el-button>
        <el-button @click="nextQuestion" :disabled="store.currentIndex === store.total - 1">下一题</el-button>
      </div>
    </div>

    <!-- 无题目时的提示 -->
    <div v-else>
      <p>暂无题目，请先导入题库。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { usePracticeStore } from './store'
import { useErrorBookStore } from '@/modules/errorBook'
import { useCollectionStore } from '@/modules/collection'

const store = usePracticeStore()
const errorStore = useErrorBookStore()
const collectionStore = useCollectionStore()

const selectedAnswer = ref('')
const selectedMulti = ref([])
const showResult = ref(false)
const isCorrect = ref(false)
const answerLocked = ref(false)   // 防止答题后修改选项

const options = computed(() => {
  const q = store.currentQuestion
  if (!q) return {}
  const map = {}
  for (let l of ['A', 'B', 'C', 'D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
})

const isCollected = computed(() => {
  if (!store.currentQuestion) return false
  return collectionStore.isCollected(store.currentQuestion.id)
})

// 判断答案是否正确
function check(userAns) {
  const q = store.currentQuestion
  if (!userAns) return false
  if (q.type === '判断') return q.ans === userAns
  if (q.type === '多选') {
    const correct = q.ans.split('').sort().join('')
    const user = userAns.split('').sort().join('')
    return correct === user
  }
  return q.ans === userAns
}

function submitAnswer() {
  if (store.currentQuestion.type === '多选' || answerLocked.value) return
  const correct = check(selectedAnswer.value)
  isCorrect.value = correct
  showResult.value = true
  answerLocked.value = true
  if (!correct) errorStore.addError(store.currentQuestion)
}

function submitMulti() {
  if (answerLocked.value) return
  const ans = selectedMulti.value.sort().join('')
  const correct = check(ans)
  isCorrect.value = correct
  showResult.value = true
  answerLocked.value = true
  if (!correct) errorStore.addError(store.currentQuestion)
}

function toggleCollect() {
  console.log('收藏按钮被点击了')  // ← 加这行
  if (!store.currentQuestion) {
    console.log('当前没有题目')
    return
  }
  console.log('当前题目ID:', store.currentQuestion.id)
  collectionStore.toggle(store.currentQuestion)
  console.log('收藏状态已切换，当前收藏数:', collectionStore.items.length)
}

// 重置题目状态（切换题目时调用）
function resetState() {
  selectedAnswer.value = ''
  selectedMulti.value = []
  showResult.value = false
  isCorrect.value = false
  answerLocked.value = false
}

// 上一题/下一题（带状态重置）
function prevQuestion() {
  store.prev()
  resetState()
}
function nextQuestion() {
  store.next()
  resetState()
}

// 监听题目索引变化，确保界面刷新（备用，目前手动重置已足够）
watch(() => store.currentIndex, () => {
  // 额外安全措施：确保旧状态被清除
  resetState()
  store.saveProgress()    // 新增自动保存
})

onMounted(() => {
  collectionStore.load()
  // 初始化时保证状态干净
  resetState()
})
</script>

<style scoped>
.header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-bottom {
  text-align: center;
  font-size: 16px;
  color: #666;
}

/* 题型标签 */
.question-type {
  margin-bottom: 12px;
}

.type-label {
  color: #000;
  font-weight: bold;
  font-size: 1.3em;
}

/* 题目标题 */
h3 {
  font-size: 1.4em;
  margin-bottom: 24px;
  line-height: 1.4;
}

/* 选项组 */
.el-radio-group,
.el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
}

/* 提交答案按钮 */
.submit-multi-btn {
  margin-top: 12px;
  width: 100%;
}

/* 结果解析区域 */
.result {
  margin-top: 20px;
  padding: 16px;
  border-radius: 14px;
  background: #f8fafc;
  border-left: 4px solid #5f7ceb;
}

/* 导航按钮 */
.nav {
  margin-top: 24px;
  display: flex;
  justify-content: space-between;
}

/* 收藏按钮大小调整 */
.header-top .el-button {
  min-width: 88px;
}

/* 其他原有样式可保留 */
</style>