import { defineStore } from 'pinia'
import * as authApi from '../api/auth'

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('recruitment_user') || 'null')
  } catch {
    return null
  }
}

export function homeForRole(role) {
  return role === 'ADMIN' || role === 'EMPLOYEE' ? '/students' : '/login'
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('recruitment_token') || '',
    user: readUser()
  }),
  getters: {
    role: (state) => state.user?.role || '',
    isAdmin: (state) => state.user?.role === 'ADMIN',
    roleLabel: (state) => {
      const labels = { ADMIN: '管理者', EMPLOYEE: '员工' }
      return labels[state.user?.role] || ''
    }
  },
  actions: {
    async login(credentials) {
      const result = await authApi.login(credentials)
      const user = {
        username: result.username,
        displayName: result.displayName,
        role: result.role
      }
      this.token = result.token
      this.user = user
      localStorage.setItem('recruitment_token', result.token)
      localStorage.setItem('recruitment_user', JSON.stringify(user))
      return user
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('recruitment_token')
      localStorage.removeItem('recruitment_user')
    }
  }
})

