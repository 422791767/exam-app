import { storage } from '@/common/utils/storage'

// 本地题库文件（开发测试用，秒加载）
const QUESTION_URL = '/questions.json'
const CACHE_KEY = 'cachedQuestions'

export async function fetchRemote() {
  const response = await fetch(QUESTION_URL)
  if (!response.ok) throw new Error('题库下载失败')
  return await response.json()
}

export async function loadQuestions() {
  const cached = storage.get(CACHE_KEY)
  if (cached) {
    // 后台异步更新（若以后换成远程链接，这里会自动更新缓存）
    fetchRemote().then(data => storage.set(CACHE_KEY, data)).catch(() => {})
    return cached
  }
  const data = await fetchRemote()
  storage.set(CACHE_KEY, data)
  return data
}