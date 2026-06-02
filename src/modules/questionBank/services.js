import { storage } from '@/common/utils/storage'

//自动适配开发/生产环境的 base 路径
const REMOTE_URL = import.meta.env.BASE_URL + 'questions.json'
const CACHE_KEY = 'cachedQuestions'

export async function fetchRemote() {
  const response = await fetch(REMOTE_URL)
  if (!response.ok) throw new Error('题库下载失败')
  return await response.json()
}

export async function loadQuestions() {
  try {
    const data = await fetchRemote()   // 从 /questions.json 获取
    storage.set(CACHE_KEY, data)
    return data
  } catch (error) {
    const cached = storage.get(CACHE_KEY)
    return cached && cached.length > 0 ? cached : []
  }
}