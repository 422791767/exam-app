export { useExamRecordStore } from './store'
export { default as ExamRecordPage } from './ExamRecordPage.vue'
export { default as ExamDetail } from './ExamDetail.vue'   // ★ 新增这一行

export const examRecordRoutes = [
  { path: '/records', component: () => import('./ExamRecordPage.vue') },
  { path: '/records/:id', component: () => import('./ExamDetail.vue') }
]