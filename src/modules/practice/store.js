import { defineStore } from 'pinia'
import { useQuestionBankStore } from '@/modules/questionBank'

export const usePracticeStore = defineStore('practice', {
  state: () => ({
    mode: 'order',
    currentIndex: 0,
    list: []
  }),
  getters: {
    currentQuestion: (state) => state.list[state.currentIndex] || null,
    total: (state) => state.list.length
  },
  actions: {
    start(mode = 'order', customList = null) {
      const bank = useQuestionBankStore()
      this.mode = mode
      if (customList) {
        this.list = customList
      } else {
        this.list = mode === 'random' 
          ? [...bank.questions].sort(() => Math.random() - 0.5)
          : [...bank.questions]
      }
      this.currentIndex = 0
    },
    next() {
      if (this.currentIndex < this.total - 1) this.currentIndex++
    },
    prev() {
      if (this.currentIndex > 0) this.currentIndex--
    }
  }
})