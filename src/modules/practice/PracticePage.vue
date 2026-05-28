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
  <!-- 新增题型标识 -->
 <div class="question-type">
  <span class="type-label">{{ store.currentQuestion.type }}题</span>
</div>

  <h3>{{ store.currentQuestion.title }}</h3>
  <!-- 其余选项、结果等不变 -->

      <!-- 判断题 -->
      <div v-if="store.currentQuestion.type === '判断'">
        <el-radio-group v-model="selectedAnswer" @change="submitAnswer">
          <el-radio label="对">对</el-radio>
          <el-radio label="错">错</el-radio>
        </el-radio-group>
      </div>

      <!-- 单选题 -->
      <div v-else-if="store.currentQuestion.type === '单选'">
        <el-radio-group v-model="selectedAnswer" @change="submitAnswer">
          <el-radio v-for="(opt, letter) in options" :key="letter" :label="letter">
            {{ letter }}. {{ opt }}
          </el-radio>
        </el-radio-group>
      </div>

      <!-- 多选题 -->
      <div v-else-if="store.currentQuestion.type === '多选'">
        <el-checkbox-group v-model="selectedMulti">
          <el-checkbox v-for="(opt, letter) in options" :key="letter" :label="letter">
            {{ letter }}. {{ opt }}
          </el-checkbox>
        </el-checkbox-group>
        <el-button type="primary" @click="submitMulti" style="margin-top:10px">提交答案</el-button>
      </div>

      <!-- 答题结果与解析 -->
      <div v-if="showResult" class="result">
        <p v-if="isCorrect">✅ 回答正确</p>
        <p v-else>❌ 回答错误，正确答案：{{ store.currentQuestion.ans }}</p>
        <p>解析：{{ store.currentQuestion.analy }}</p>
      </div>

      <!-- 上一题 / 下一题导航 -->
      <div class="nav">
        <el-button @click="store.prev()" :disabled="store.currentIndex === 0">上一题</el-button>
        <el-button @click="store.next()" :disabled="store.currentIndex === store.total - 1">下一题</el-button>
      </div>
    </div>

    <!-- 无题目时的提示 -->
    <div v-else>
      <p>暂无题目，请先导入题库。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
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

const options = computed(() => {
  const q = store.currentQuestion
  if (!q) return {}
  const map = {}
  for (let l of ['A','B','C','D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
})

const isCollected = computed(() => {
  if (!store.currentQuestion) return false
  return collectionStore.isCollected(store.currentQuestion.id)
})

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
  if (store.currentQuestion.type === '多选') return
  const correct = check(selectedAnswer.value)
  isCorrect.value = correct
  showResult.value = true
  if (!correct) errorStore.addError(store.currentQuestion)
}

function submitMulti() {
  const ans = selectedMulti.value.sort().join('')
  const correct = check(ans)
  isCorrect.value = correct
  showResult.value = true
  if (!correct) errorStore.addError(store.currentQuestion)
}

function toggleCollect() {
  if (!store.currentQuestion) return
  collectionStore.toggle(store.currentQuestion)
}

onMounted(() => {
  collectionStore.load() // 确保收藏数据已加载
})
</script>

<style scoped>
/* 保留你原有的样式，在末尾追加以下内容 */
.fixed-collect-btn {
  position: fixed;
  right: 24px;
  bottom: 40px;
  z-index: 1000;
}
.fixed-collect-btn .el-button {
  width: 56px;
  height: 56px;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.type-label {
  color: #000;
  font-weight: bold;
  font-size: 1.3em;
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

.el-radio-group, .el-checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;   /* 强制左对齐 */
}


</style>