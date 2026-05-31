import { defineStore } from 'pinia'
import { useQuestionBankStore } from '@/modules/questionBank'
import { storage } from '@/common/utils/storage'
import { useAuthStore } from '@/modules/auth'

export const usePracticeStore = defineStore('practice', {
  state: () => ({
    mode: 'order',
    currentIndex: 0,
    list: [],
    isFullList: false,
    context: 'normal'   // ★ 新增：记录练习来源（'normal' | 'wrong' | 'collect'）
  }),

  getters: {
    currentQuestion: (state) => state.list[state.currentIndex] || null,
    total: (state) => state.list.length
  },

  actions: {
    // ★ 修改 start 方法，增加 context 参数
    start(mode = 'order', customList = null, resume = false, context = 'normal') {
      const bank = useQuestionBankStore()
      this.mode = mode
      this.context = context   // 设置上下文

      if (customList) {
        this.list = customList
        this.isFullList = false
      } else {
        this.list = mode === 'random'
          ? [...bank.questions].sort(() => Math.random() - 0.5)
          : [...bank.questions]
        this.isFullList = (mode === 'order')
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

    // 移除当前题目（答对后调用）
    removeCurrentQuestion() {
      if (this.list.length === 0) return true
      this.list.splice(this.currentIndex, 1)
      if (this.currentIndex >= this.list.length) {
        this.currentIndex = Math.max(0, this.list.length - 1)
      }
      return this.list.length === 0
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