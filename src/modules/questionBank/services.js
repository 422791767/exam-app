import { storage } from "@/common/utils/storage";

// 本地题库文件（开发测试用，秒加载）
const QUESTION_URL =
  "https://raw.giteeusercontent.com/lianjv/exam-app/raw/main/public/questions.json?metadata=eyJyIjoibWFpbiIsImZwIjoicHVibGljL3F1ZXN0aW9ucy5qc29uIiwidWlkIjoxNzExNTEyOSwicGlkIjo0ODAzMjk0OCwic3RvIjoiZ2l0LXNoYXJkaW5nLXN0by0xMHQtMDY3IiwicnAiOiJyZXBvcy9lZi9iOS9lZmI5ODgzYjFjNDMyNjFhMjU2N2U1Mzg5ZDUzOTk0NzQ2MjQ5NDYwMjA4MjQwYzc1YmFlN2QyYTM0MTA5MTgyLmdpdCIsImlzcCI6dHJ1ZSwiZXhwaXJlX2F0IjoxNzc5ODc5MDAwfQ&signature=lHilgOMYzzKPmauX1OZy2QqeFKHZWR0wMDuTmcpHmZQ";
const CACHE_KEY = "cachedQuestions";

export async function fetchRemote() {
  const response = await fetch(QUESTION_URL);
  if (!response.ok) throw new Error("题库下载失败");
  return await response.json();
}

export async function loadQuestions() {
  const cached = storage.get(CACHE_KEY);
  if (cached) {
    // 后台异步更新（若以后换成远程链接，这里会自动更新缓存）
    fetchRemote()
      .then((data) => storage.set(CACHE_KEY, data))
      .catch(() => {});
    return cached;
  }
  const data = await fetchRemote();
  storage.set(CACHE_KEY, data);
  return data;
}
