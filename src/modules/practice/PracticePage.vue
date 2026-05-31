<template>
  <div>
    <!-- 顶部栏：第一行按钮，第二行进度 -->
    <div class="header">
      <div class="header-top">
        <el-button
          @click="toggleCollect"
          :type="isCollected ? 'warning' : 'default'"
          size="small"
        >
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

      <!-- 题目序号 + 标题 -->
      <h3>{{ store.currentIndex + 1 }}. {{ displayTitle }}</h3>

      <!-- 判断题 -->
      <div v-if="store.currentQuestion.type === '判断'">
        <el-radio-group
          v-model="selectedAnswer"
          :disabled="answerLocked"
          @change="submitAnswer"
        >
          <el-radio value="对">对</el-radio>
          <el-radio value="错">错</el-radio>
        </el-radio-group>
      </div>

      <!-- 单选题 -->
      <div v-else-if="store.currentQuestion.type === '单选'">
        <el-radio-group
          v-model="selectedAnswer"
          :disabled="answerLocked"
          @change="submitAnswer"
        >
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
      <div v-else-if="store.currentQuestion.type === '多选'">
        <el-checkbox-group
          v-model="selectedMulti"
          :disabled="answerLocked"
        >
          <el-checkbox
            v-for="(opt, letter) in options"
            :key="letter"
            :value="letter"
          >
            {{ letter }}. {{ opt }}
          </el-checkbox>
        </el-checkbox-group>
        <el-button
          type="primary"
          @click="submitMulti"
          class="submit-multi-btn"
          :disabled="answerLocked"
        >
          提交答案
        </el-button>
      </div>

      <!-- 答题结果与解析 -->
      <div v-if="showResult" class="result">
        <p v-if="isCorrect">✅ 回答正确</p>
        <p v-else>
          ❌ 回答错误，正确答案：{{ store.currentQuestion.ans }}
        </p>
        <p>解析：{{ store.currentQuestion.analy }}</p>
      </div>

      <!-- 导航按钮 -->
      <div class="nav">
        <el-button
          @click="prevQuestion"
          :disabled="store.currentIndex === 0"
        >
          上一题
        </el-button>
        <el-button
          @click="nextQuestion"
          :disabled="store.currentIndex === store.total - 1"
        >
          下一题
        </el-button>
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
import { useRouter } from 'vue-router'
import { usePracticeStore } from './store'
import { useErrorBookStore } from '@/modules/errorBook'
import { useCollectionStore } from '@/modules/collection'
import { ElMessage } from 'element-plus'   // ★ 这一行必须存在
const router = useRouter()
const store = usePracticeStore()
const errorStore = useErrorBookStore()
const collectionStore = useCollectionStore()

const selectedAnswer = ref('')
const selectedMulti = ref([])
const showResult = ref(false)
const isCorrect = ref(false)
const answerLocked = ref(false)

// 选项映射 { A: '选项内容', ... }
const options = computed(() => {
  const q = store.currentQuestion
  if (!q) return {}
  const map = {}
  for (let l of ['A', 'B', 'C', 'D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
})

// 去除题库自带编号的显示标题
const displayTitle = computed(() => {
  const q = store.currentQuestion
  if (!q) return ''
  return q.title.replace(/^\d+\.\s*/, '')
})

// 当前题目是否已收藏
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

// 处理正确答案（可能涉及错题重练自动移除）
function handleCorrectAnswer() {
  if (store.context === 'wrong') {
    // 从错题本删除
    errorStore.removeError(store.currentQuestion.id)
    // 从当前列表移除
    const isEmpty = store.removeCurrentQuestion()
    if (isEmpty) {
      ElMessage.success('🎉 错题已全部清除！')
      setTimeout(() => router.push('/error'), 1500)
      return
    }
    // 重新渲染当前题目（已跳转到下一题或保持在当前位置）
    resetState()
    return
  }
  // 普通模式或收藏练习：显示结果
  showResult.value = true
  answerLocked.value = true
}

function submitAnswer() {
  if (store.currentQuestion.type === '多选' || answerLocked.value) return
  const correct = check(selectedAnswer.value)
  isCorrect.value = correct
  if (correct) {
    handleCorrectAnswer()
    if (store.context === 'wrong') return  // 错题重练已自行处理界面
    // 非错题上下文：显示结果
    showResult.value = true
    answerLocked.value = true
  } else {
    showResult.value = true
    answerLocked.value = true
    errorStore.addError(store.currentQuestion)
  }
}

function submitMulti() {
  if (answerLocked.value) return
  const ans = selectedMulti.value.sort().join('')
  const correct = check(ans)
  isCorrect.value = correct
  if (correct) {
    handleCorrectAnswer()
    if (store.context === 'wrong') return
    showResult.value = true
    answerLocked.value = true
  } else {
    showResult.value = true
    answerLocked.value = true
    errorStore.addError(store.currentQuestion)
  }
}

// 收藏切换
function toggleCollect() {
  if (!store.currentQuestion) return
  collectionStore.toggle(store.currentQuestion)
}

// 重置答题状态
function resetState() {
  selectedAnswer.value = ''
  selectedMulti.value = []
  showResult.value = false
  isCorrect.value = false
  answerLocked.value = false
}

// 导航时重置状态并保存进度
function prevQuestion() {
  store.prev()
  resetState()
}
function nextQuestion() {
  store.next()
  resetState()
}

// 监听题目索引变化（自动保存进度）
watch(() => store.currentIndex, () => {
  resetState()
  store.saveProgress()
})

onMounted(() => {
  collectionStore.load()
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
</style>