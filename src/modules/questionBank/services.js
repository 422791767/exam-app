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
  // 检查是否已被一键删除
  if (localStorage.getItem('examDeleted') === 'true') {
    return []
  }

  try {
    const data = await fetchRemote()
    storage.set(CACHE_KEY, data)
    return data
  } catch (remoteError) {
    const cached = storage.get(CACHE_KEY)
    return cached && cached.length > 0 ? cached : []
  }
  // 1. 远程
  try {
    const data = await fetchRemote();
    storage.set(CACHE_KEY, data);
    return data;
  } catch (e) {
    console.warn("远程失败，尝试缓存...");
  }
  // 2. 缓存
  const cached = storage.get(CACHE_KEY);
  if (cached && cached.length > 0) return cached;
  // 3. 本地文件
  try {
    const res = await fetch(LOCAL_FALLBACK);
    if (res.ok) {
      const data = await res.json();
      storage.set(CACHE_KEY, data);
      return data;
    }
  } catch (e) {}
  return [];
}
