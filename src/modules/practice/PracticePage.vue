<template>
  <el-button 
  @click="toggleCollect" 
  :type="isCollected ? 'warning' : 'default'"
  size="small"
>
  {{ isCollected ? '取消收藏' : '收藏' }}
</el-button>
  
  <div>
    <div class="header">
      <span>题目 {{ store.currentIndex + 1 }} / {{ store.total }}</span>
      <el-button @click="$router.push('/')">返回</el-button>
    </div>

    <div v-if="store.currentQuestion">
      <h3>{{ store.currentQuestion.title }}</h3>

      <div v-if="store.currentQuestion.type === '判断'">
        <el-radio-group v-model="selectedAnswer" @change="submitAnswer">
          <el-radio label="对">对</el-radio>
          <el-radio label="错">错</el-radio>
        </el-radio-group>
      </div>

      <div v-else-if="store.currentQuestion.type === '单选'">
        <el-radio-group v-model="selectedAnswer" @change="submitAnswer">
          <el-radio v-for="(opt, letter) in options" :key="letter" :label="letter">
            {{ letter }}. {{ opt }}
          </el-radio>
        </el-radio-group>
      </div>

      <div v-else-if="store.currentQuestion.type === '多选'">
        <el-checkbox-group v-model="selectedMulti">
          <el-checkbox v-for="(opt, letter) in options" :key="letter" :label="letter">
            {{ letter }}. {{ opt }}
          </el-checkbox>
        </el-checkbox-group>
        <el-button type="primary" @click="submitMulti" style="margin-top:10px">提交答案</el-button>
      </div>

      <div v-if="showResult" class="result">
        <p v-if="isCorrect">✅ 回答正确</p>
        <p v-else>❌ 回答错误，正确答案：{{ store.currentQuestion.ans }}</p>
        <p>解析：{{ store.currentQuestion.analy }}</p>
      </div>

      <div class="nav">
        <el-button @click="store.prev()" :disabled="store.currentIndex === 0">上一题</el-button>
        <el-button @click="store.next()" :disabled="store.currentIndex === store.total - 1">下一题</el-button>
      </div>
    </div>
    <div v-else>
      <p>暂无题目，请先导入题库。</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { usePracticeStore } from './store'
import { useErrorBookStore } from '@/modules/errorBook'

const store = usePracticeStore()
const errorStore = useErrorBookStore()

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

import { useCollectionStore } from '@/modules/collection'

const collectionStore = useCollectionStore()

// 判断当前题目是否已收藏
const isCollected = computed(() => {
  if (!store.currentQuestion) return false
  return collectionStore.isCollected(store.currentQuestion.id)
})

function toggleCollect() {
  if (!store.currentQuestion) return
  collectionStore.toggle(store.currentQuestion)
}

</script>