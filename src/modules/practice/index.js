export { usePracticeStore } from './store'
export { default as PracticePage } from './PracticePage.vue'

export const practiceRoutes = [
  { path: '/practice', component: () => import('./PracticePage.vue') }
]