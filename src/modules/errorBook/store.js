import { defineStore } from 'pinia'
import { storage } from '@/common/utils/storage'

export const useErrorBookStore = defineStore('errorBook', {
  state: () => ({
    errors: storage.get('errorBook') || []
  }),
  actions: {
    addError(question) {
      if (!this.errors.find(q => q.id === question.id)) {
        this.errors.push(question)
        this.save()
      }
    },
    removeError(id) {
      this.errors = this.errors.filter(q => q.id !== id)
      this.save()
    },
    save() {
      storage.set('errorBook', this.errors)
    }
  }
})