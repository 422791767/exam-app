import { defineStore } from 'pinia'
import { storage } from '@/common/utils/storage'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: storage.get('currentUser') || null,
    users: storage.get('users') || {}
  }),
  getters: {
    isLoggedIn: (state) => state.currentUser !== null,
    username: (state) => state.currentUser?.username || ''
  },
  actions: {
    register(username, password) {
      if (!username || !password) return { success: false, msg: '用户名和密码不能为空' }
      if (this.users[username]) return { success: false, msg: '用户名已存在' }
      this.users[username] = password
      this.saveUsers()
      return { success: true }
    },
    login(username, password) {
      const storedPassword = this.users[username]
      if (!storedPassword) return { success: false, msg: '用户不存在' }
      if (storedPassword !== password) return { success: false, msg: '密码错误' }
      this.currentUser = { username }
      storage.set('currentUser', this.currentUser)
      return { success: true }
    },
    logout() {
      this.currentUser = null
      storage.remove('currentUser')
    },
    deleteUser(username) {
      delete this.users[username]
      this.saveUsers()
      storage.remove(`errorBook_${username}`)
      storage.remove(`collect_${username}`)
      if (this.currentUser?.username === username) {
        this.logout()
      }
    },
    saveUsers() {
      storage.set('users', this.users)
    }
  }
})