export { useExamRecordStore } from './store'
export { default as ExamRecordPage } from './ExamRecordPage.vue'

export const examRecordRoutes = [
  { path: '/records', component: () => import('./ExamRecordPage.vue') }
]