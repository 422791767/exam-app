import { storage } from "@/common/utils/storage";

const REMOTE_URL = '/questions.json'; // 代表 public 目录下的文件
const LOCAL_FALLBACK = "/questions.json";
const CACHE_KEY = "cachedQuestions";

export async function fetchRemote() {
  const response = await fetch(REMOTE_URL);
  if (!response.ok) throw new Error("远程下载失败");
  return await response.json();
}

export async function loadQuestions() {
  // 检查是否一键删除了题库
  if (localStorage.getItem('examDeleted') === 'true') {
    return []
  }

  // 检查是否为用户导入的自定义题库
  const imported = localStorage.getItem('examImported') === 'true'
  const cached = storage.get(CACHE_KEY)

  if (imported && cached && cached.length > 0) {
    // 用户已导入自定义题库，直接使用缓存，不自动更新
    return cached
  }

  // 默认逻辑：优先使用远程最新题库，失败时用缓存
  try {
    const data = await fetchRemote()
    storage.set(CACHE_KEY, data)
    return data
  } catch (error) {
    return cached && cached.length > 0 ? cached : []
  }
}
