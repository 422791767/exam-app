export { useErrorBookStore } from './store'
export { default as ErrorBookPage } from './ErrorBookPage.vue'

export const errorBookRoutes = [
  { path: '/error', component: () => import('./ErrorBookPage.vue') }
]