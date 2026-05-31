import { defineStore } from 'pinia'
import { storage } from '@/common/utils/storage'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: storage.get('currentUser') || null,
    users: storage.get('users') || {},
    adminPassword: storage.get('adminPassword') || 'admin'  // 管理员密码，默认 admin
  }),

  getters: {
    isLoggedIn: (state) => state.currentUser !== null,
    username: (state) => state.currentUser?.username || '',
    // 是否为管理员
    isAdmin: (state) => state.currentUser?.username === 'admin'
  },

  actions: {
    // 初始化：确保存在管理员账户
    initAdmin() {
      if (!this.users['admin']) {
        this.users['admin'] = this.adminPassword
        this.saveUsers()
      }
    },

    // 注册（禁止注册 admin）
    register(username, password) {
      if (username.toLowerCase() === 'admin') {
        return { success: false, msg: '该用户名已被保留' }
      }
      if (!username || !password) return { success: false, msg: '用户名和密码不能为空' }
      if (this.users[username]) return { success: false, msg: '用户名已存在' }
      this.users[username] = password
      this.saveUsers()
      return { success: true }
    },

    // 登录
    login(username, password) {
      const storedPassword = this.users[username]
      if (!storedPassword) return { success: false, msg: '用户不存在' }
      if (storedPassword !== password) return { success: false, msg: '密码错误' }
      this.currentUser = { username }
      storage.set('currentUser', this.currentUser)
      return { success: true }
    },

    // 登出
    logout() {
      this.currentUser = null
      storage.remove('currentUser')
    },

    // 修改管理员密码（仅管理员可调用）
    changeAdminPassword(oldPassword, newPassword) {
      if (this.users['admin'] !== oldPassword) {
        return { success: false, msg: '原密码错误' }
      }
      this.users['admin'] = newPassword
      this.adminPassword = newPassword
      this.saveUsers()
      storage.set('adminPassword', newPassword)
      return { success: true }
    },

    // 保存所有用户数据
    saveUsers() {
      storage.set('users', this.users)
    }
  }
})