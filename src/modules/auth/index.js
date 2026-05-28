export { useAuthStore } from './store'
export { default as LoginPage } from './LoginPage.vue'
export { default as UserCenter } from './UserCenter.vue'

export const authRoutes = [
  { path: '/login', component: () => import('./LoginPage.vue') },
  { path: '/user', component: () => import('./UserCenter.vue') }
]