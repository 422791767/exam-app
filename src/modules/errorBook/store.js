import { defineStore } from 'pinia'
import { storage } from '@/common/utils/storage'
import { useAuthStore } from '@/modules/auth'

export const useErrorBookStore = defineStore('errorBook', {
  state: () => ({
    errors: []   // 注意：之前可能叫 errorList，这里统一为 errors
  }),

  actions: {
    // 加载当前用户的错题
    loadErrors() {
      const auth = useAuthStore()
      const key = auth.isLoggedIn ? `errorBook_${auth.username}` : 'errorBook'
      this.errors = storage.get(key) || []
    },

    addError(question) {
      if (!question || !question.id) return
      if (!this.errors.find(q => q.id === question.id)) {
        this.errors.push(question)
        this.saveErrors()
      }
    },

    removeError(id) {
      this.errors = this.errors.filter(q => q.id !== id)
      this.saveErrors()
    },

    saveErrors() {
      const auth = useAuthStore()
      const key = auth.isLoggedIn ? `errorBook_${auth.username}` : 'errorBook'
      storage.set(key, this.errors)
    }
  }
})