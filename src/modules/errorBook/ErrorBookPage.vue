<template>
  <div>
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
      <h3 style="margin:0">错题本 ({{ store.errors.length }})</h3>
      <el-button @click="$router.push('/')" size="small">返回</el-button>
    </div>

    <div v-if="store.errors.length === 0" style="text-align:center;padding:40px;color:#999">暂无错题</div>

    <!-- 单列简洁列表 -->
    <div
      v-for="(q, idx) in store.errors"
      :key="q.id"
      class="error-row"
      @click="showDetail(q)"
    >
      <span class="row-index">{{ idx + 1 }}</span>
      <span class="row-title">{{ q.title.replace(/^\d+\.\s*/, '') }}</span>
      <el-button size="small" type="danger" @click.stop="remove(q.id)">删除</el-button>
    </div>

    <div style="margin-top: 16px; display: flex; gap: 8px;">
      <el-button @click="startPractice" size="small">重练</el-button>
      <el-button @click="$router.push('/')" size="small">返回首页</el-button>
    </div>

    <!-- 题目详情对话框 -->
    <el-dialog v-model="dialogVisible" title="题目详情" width="90%" :close-on-click-modal="false">
      <div v-if="selectedQuestion">
        <div class="detail-type">{{ selectedQuestion.type }}题</div>
        <h3 class="detail-title">{{ selectedQuestion.title.replace(/^\d+\.\s*/, '') }}</h3>
        <div class="detail-options">
          <div
            v-for="(opt, letter) in getOptions(selectedQuestion)"
            :key="letter"
            class="detail-option"
            :class="{ 'correct-answer': selectedQuestion.ans.includes(letter) }"
          >
            <span class="option-letter">{{ letter }}.</span> {{ opt }}
          </div>
        </div>
        <div class="detail-answer">
          <strong>正确答案：</strong>{{ selectedQuestion.ans }}
        </div>
        <div class="detail-analy" v-if="selectedQuestion.analy">
          <strong>解析：</strong>{{ selectedQuestion.analy }}
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useErrorBookStore } from './store'           // 错题本 store
import { usePracticeStore } from '@/modules/practice' // 练习 store（用于重练）

const store = useErrorBookStore()
const router = useRouter()
const dialogVisible = ref(false)
const selectedQuestion = ref(null)

onMounted(() => store.loadErrors())

function remove(id) { store.removeError(id) }

function startPractice() {
  const practiceStore = usePracticeStore()
  // 传入 'wrong' 上下文，以实现答对自动移除
  practiceStore.start('order', [...store.errors], false, 'wrong')
  router.push('/practice')
}

function showDetail(q) {
  selectedQuestion.value = q
  dialogVisible.value = true
}

function getOptions(q) {
  if (q.type === '判断') return { '对': '对', '错': '错' }
  const map = {}
  for (let l of ['A', 'B', 'C', 'D']) {
    if (q[`opt${l}`]) map[l] = q[`opt${l}`]
  }
  return map
}
</script>

<style scoped>
.error-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: white;
  border-radius: 10px;
  margin-bottom: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: background 0.2s;
}
.error-row:hover {
  background: #f8fafc;
}
.row-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #5f7ceb;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  flex-shrink: 0;
}
.row-title {
  flex: 1;
  font-size: 15px;
  line-height: 1.4;
}

/* 详情弹窗样式 */
.detail-type {
  font-weight: bold;
  font-size: 1.2em;
  margin-bottom: 12px;
  color: #666;
}
.detail-title {
  font-size: 1.3em;
  margin-bottom: 20px;
  line-height: 1.5;
}
.detail-options {
  margin: 16px 0;
}
.detail-option {
  padding: 10px 14px;
  margin: 8px 0;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #eee;
  display: flex;
  align-items: center;
}
.detail-option.correct-answer {
  background: #f0fdf4;
  border-color: #4caf50;
  font-weight: 500;
}
.option-letter {
  font-weight: bold;
  margin-right: 8px;
  width: 20px;
}
.detail-answer {
  margin: 16px 0;
  font-size: 1.1em;
}
.detail-analy {
  margin-top: 12px;
  padding: 12px;
  background: #f0f7ff;
  border-radius: 8px;
  color: #333;
}
</style>