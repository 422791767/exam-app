<template>
    <div class="import-page">
        <h2>题库导入</h2>
        <p>支持 Excel (.xlsx) 或 CSV 文件。格式请参考模板。</p>
        <el-upload drag :auto-upload="false" :on-change="handleFileChange" :limit="1" accept=".xlsx,.csv"
            style="margin:20px 0">
            <el-icon :size="40"><upload-filled /></el-icon>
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
        <el-button @click="downloadTemplate" style="margin-right:10px">下载模板</el-button>
        <el-button @click="$router.push('/')" style="margin-top:20px">返回首页</el-button>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionBankStore } from '@/modules/questionBank'
import { parseExcel } from './importService'
import { ElMessage } from 'element-plus'

const router = useRouter()
const bankStore = useQuestionBankStore()
const preview = ref([])
let parsedQuestions = []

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
    // 追加到题库Store（内存中）
    bankStore.questions.push(...parsedQuestions)
    // 更新本地缓存
    const all = JSON.parse(localStorage.getItem('cachedQuestions') || '[]')
    const merged = all.concat(parsedQuestions)
    localStorage.setItem('cachedQuestions', JSON.stringify(merged))
    ElMessage.success(`成功导入 ${parsedQuestions.length} 道题目！`)
    // 跳转回首页
    router.push('/')
}
function downloadTemplate() {
  // 定义列头
  const headers = ['题型', '题目', '选项A', '选项B', '选项C', '选项D', '正确答案', '解析']
  // 示例数据（可选，方便用户理解）
  const example = ['单选', '我国的安全电压是多少？', '12V', '24V', '36V', '48V', 'C', '干燥36V，潮湿24V']
  // 转成 CSV 字符串
  const csvContent = [headers.join(','), example.join(',')].join('\n')
  // 生成 Blob 并触发下载
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }) // \uFEFF 解决中文乱码
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = '题库导入模板.csv'
  link.click()
}
</script>

<style scoped>
.import-page {
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
}

.preview-item {
    padding: 8px;
    background: #f8fafc;
    margin: 4px 0;
    border-radius: 6px;
}
</style>