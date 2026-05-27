export { useExamStore } from './store'
export { default as ExamPage } from './ExamPage.vue'

export const examRoutes = [
  { path: '/exam', component: () => import('./ExamPage.vue') }
]
