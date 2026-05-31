import * as XLSX from 'xlsx'

// 将上传的文件解析为题目数组
export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(sheet)
        const questions = rows.map(row => normalizeQuestion(row)).filter(q => q)
        resolve(questions)
      } catch (err) {
        reject(err)
      }
    }
    reader.readAsArrayBuffer(file)
  })
}

function normalizeQuestion(row) {
  const type = String(row['题型'] || row['type'] || '').trim()
  const title = String(row['题目'] || row['title'] || '').trim()
  if (!title || !type) return null

  let optA, optB, optC, optD
  if (type === '判断' || type === 'judge') {
    optA = '对'
    optB = '错'
  } else {
    optA = String(row['选项A'] || row['optA'] || '').trim()
    optB = String(row['选项B'] || row['optB'] || '').trim()
    optC = String(row['选项C'] || row['optC'] || '').trim()
    optD = String(row['选项D'] || row['optD'] || '').trim()
  }

  const ans = String(row['正确答案'] || row['ans'] || '').trim()
  const analy = String(row['解析'] || row['analy'] || '').trim()

  return {
    id: 'imp_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    type: type === '判断' || type === 'judge' ? '判断' : (type === '多选' || type === 'multi' ? '多选' : '单选'),
    title,
    optA, optB, optC, optD,
    ans,
    analy
  }
}

// 合并题目并去重（基于 title + ans）
export function mergeQuestions(existingList, newList) {
  const seen = new Set(existingList.map(q => q.title + '|||' + q.ans))
  const added = []
  const skipped = []
  newList.forEach(q => {
    const key = q.title + '|||' + q.ans
    if (seen.has(key)) {
      skipped.push(q)
    } else {
      seen.add(key)
      added.push(q)
    }
  })
  return { merged: [...existingList, ...added], addedCount: added.length, skippedCount: skipped.length }
}