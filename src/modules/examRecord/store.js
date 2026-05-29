import { defineStore } from 'pinia'
import { storage } from '@/common/utils/storage'
import { useAuthStore } from '@/modules/auth'

export const useExamRecordStore = defineStore('examRecord', {
  state: () => ({
    records: []
  }),

  actions: {
    load() {
      const auth = useAuthStore()
      const key = auth.isLoggedIn ? `examRecords_${auth.username}` : 'examRecords'
      this.records = storage.get(key) || []
    },

    // 新增：questionsSnapshot 保存考试时的题目列表，answers 保存用户答案映射
    addRecord({ score, total, timeTaken, questions, answers }) {
      const record = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        date: new Date().toLocaleString(),
        score,
        total,
        rate: ((score / total) * 100).toFixed(1),
        timeTaken,
        questions,   // 题目快照数组
        answers      // 用户答案对象 { 题目index: 'A' }
      }
      this.records.unshift(record)
      this.save()
    },

    removeRecord(id) {
      this.records = this.records.filter(r => r.id !== id)
      this.save()
    },

    save() {
      const auth = useAuthStore()
      const key = auth.isLoggedIn ? `examRecords_${auth.username}` : 'examRecords'
      storage.set(key, this.records)
    }
  }
})