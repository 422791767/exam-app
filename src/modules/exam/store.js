import { defineStore } from 'pinia'
import { useQuestionBankStore } from '@/modules/questionBank'
import { useErrorBookStore } from '@/modules/errorBook'

export const useExamStore = defineStore('exam', {
  state: () => ({
    questions: [],
    answers: {},
    currentIndex: 0,
    remainingSeconds: 0,
    totalSeconds: 0,
    finished: false,
    timer: null
  }),

  actions: {
    // 开始考试，可自定义题数和时长（分钟）
    start(count = 100, minutes = 90) {
      const bank = useQuestionBankStore()
      const shuffled = [...bank.questions].sort(() => Math.random() - 0.5)
      this.questions = shuffled.slice(0, Math.min(count, bank.questions.length))
      this.currentIndex = 0
      this.answers = {}
      this.finished = false
      this.startTimer(minutes * 60)   // 使用自定义分钟数
    },

    startTimer(seconds) {
      this.totalSeconds = seconds
      this.remainingSeconds = seconds
      clearInterval(this.timer)
      this.timer = setInterval(() => {
        if (this.remainingSeconds > 0) {
          this.remainingSeconds--
        } else {
          this.submit()
        }
      }, 1000)
    },

    stopTimer() {
      clearInterval(this.timer)
    },

    submit() {
      this.stopTimer()
      this.finished = true
      let score = 0
      const errorStore = useErrorBookStore()
      this.questions.forEach((q, idx) => {
        const userAns = this.answers[idx] || ''
        if (this.isCorrect(q, userAns)) score++
        else errorStore.addError(q)
      })
      return { score, total: this.questions.length }
    },

    isCorrect(q, userAns) {
      if (!userAns) return false
      if (q.type === '判断') return q.ans === userAns
      if (q.type === '多选') {
        const correct = q.ans.split('').sort().join('')
        const user = userAns.split('').sort().join('')
        return correct === user
      }
      return q.ans === userAns
    }
  }
})