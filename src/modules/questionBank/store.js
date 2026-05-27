import { defineStore } from 'pinia'
import { loadQuestions } from './services'

export const useQuestionBankStore = defineStore('questionBank', {
  state: () => ({
    questions: []
  }),
  actions: {
    async init() {
      this.questions = await loadQuestions()
    }
  }
})