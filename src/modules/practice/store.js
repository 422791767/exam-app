import { defineStore } from 'pinia'
import { useQuestionBankStore } from '@/modules/questionBank'
import { storage } from '@/common/utils/storage'
import { useAuthStore } from '@/modules/auth'

export const usePracticeStore = defineStore('practice', {
  state: () => ({
    mode: 'order',
    currentIndex: 0,
    list: [],
    isFullList: false   // 新增：标记是否为全量题库（非自定义列表）
  }),

  getters: {
    currentQuestion: (state) => state.list[state.currentIndex] || null,
    total: (state) => state.list.length
  },

  actions: {
    start(mode = 'order', customList = null, resume = false) {
      const bank = useQuestionBankStore()
      this.mode = mode

      if (customList) {
        this.list = customList
        this.isFullList = false   // 自定义列表不保存进度
      } else {
        this.list = mode === 'random'
          ? [...bank.questions].sort(() => Math.random() - 0.5)
          : [...bank.questions]
        this.isFullList = (mode === 'order')   // 只有顺序全量题库才保存进度
      }

      if (mode === 'order' && !customList && resume) {
        const saved = this.loadProgress()
        if (saved && saved.listLength === this.list.length) {
          this.currentIndex = saved.index || 0
          return
        }
      }
      this.currentIndex = 0
    },

    next() {
      if (this.currentIndex < this.total - 1) this.currentIndex++
    },
    prev() {
      if (this.currentIndex > 0) this.currentIndex--
    },

    getProgressKey() {
      const auth = useAuthStore()
      return auth.isLoggedIn ? `practiceProgress_${auth.username}` : 'practiceProgress'
    },

    saveProgress() {
      // 只保存顺序全量题库的进度
      if (this.mode !== 'order' || !this.isFullList) return
      storage.set(this.getProgressKey(), {
        index: this.currentIndex,
        listLength: this.total
      })
    },

    loadProgress() {
      return storage.get(this.getProgressKey()) || null
    }
  }
})