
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

    addRecord({ score, total, timeTaken }) {
      const record = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        date: new Date().toLocaleString(),
        score,
        total,
        rate: ((score / total) * 100).toFixed(1),
        timeTaken  // 用时秒数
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