<template>
  <div class="import-page">
    <h2>题库导入</h2>
    <p>支持 Excel (.xlsx) 或 CSV 文件，请按模板格式准备数据。</p>

    <!-- 下载模板按钮 -->
    <el-button @click="downloadTemplate" style="margin-bottom: 20px;">📥 下载模板</el-button>

    <el-upload
      drag
      :auto-upload="false"
      :on-change="handleFileChange"
      :limit="1"
      accept=".xlsx,.csv"
      style="margin:20px 0"
    >
      <div style="font-size: 40px; margin-bottom: 8px;">📁</div>
      <div>点击或拖拽文件到这里</div>
    </el-upload>

    <div v-if="preview.length">
      <h4>预览（前 5 道）</h4>
      <div v-for="(q, i) in preview.slice(0, 5)" :key="i" class="preview-item">
        {{ i + 1 }}. [{{ q.type }}] {{ q.title }}
      </div>
      <p style="margin:10px 0">共解析 {{ preview.length }} 道题目</p>
      <el-button type="primary" @click="confirmImport">确认导入</el-button>
    </div>

    <el-button @click="$router.push('/')" style="margin-top:20px">返回首页</el-button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionBankStore } from '@/modules/questionBank'
import { useAuthStore } from '@/modules/auth'
import { parseExcel, mergeQuestions } from './importService'
import { ElMessage } from 'element-plus'

const router = useRouter()
const bankStore = useQuestionBankStore()
const authStore = useAuthStore()
const preview = ref([])
let parsedQuestions = []

// 权限检查：仅管理员可访问
onMounted(() => {
  if (!authStore.isAdmin) {
    ElMessage.error('只有管理员才能访问该页面')
    router.push('/')
  }
})

async function handleFileChange(file) {
  try {
    parsedQuestions = await parseExcel(file.raw)
    preview.value = parsedQuestions
    if (parsedQuestions.length === 0) {
      ElMessage.warning('未解析到有效题目，请检查格式')
    }
  } catch (err) {
    ElMessage.error('文件解析失败：' + err.message)
  }
}

function confirmImport() {
  const existing = bankStore.questions
  const { merged, addedCount, skippedCount } = mergeQuestions(existing, parsedQuestions)
  bankStore.questions = merged
  localStorage.setItem('cachedQuestions', JSON.stringify(merged))
  localStorage.removeItem('examDeleted')        // 清除删除标记
  localStorage.setItem('examImported', 'true')  // 保护导入的题库
  ElMessage.success(`成功导入 ${addedCount} 道题目，跳过 ${skippedCount} 道重复题`)
  router.push('/')
}

function downloadTemplate() {
  const headers = ['题型', '题目', '选项A', '选项B', '选项C', '选项D', '正确答案', '解析']
  const examples = [
    ['单选', '我国的安全电压是多少？', '12V', '24V', '36V', '48V', 'C', '干燥36V，潮湿24V'],
    ['多选', '下列哪些属于安全色？', '红', '蓝', '黄', '绿', 'ABCD', '国家标准安全色为红、蓝、黄、绿'],
    ['判断', '绝缘手套可以直接接触高压电。', '', '', '', '', '错', '绝缘手套只能作为辅助安全用具']
  ]
  const csvContent = [headers.join(','), ...examples.map(row => row.join(','))].join('\n')
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = '题库导入模板.csv'
  link.click()
}
</script>

<style scoped>
.import-page { max-width: 600px; margin: 0 auto; padding: 20px; }
.preview-item { padding: 8px; background: #f8fafc; margin: 4px 0; border-radius: 6px; }
</style>