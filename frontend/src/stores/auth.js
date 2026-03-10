import { defineStore } from 'pinia'
import http from '../lib/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, loading: false, error: null }),
  actions: {
    async fetchMe() {
      try {
        const { data } = await http.get('/auth/me')
        this.user = data
      } catch {
        this.user = null
      }
    },
    async login({ email, password }) {
      this.loading = true
      this.error = null
      try {
        await http.post('/auth/login', { email, password })
        await this.fetchMe()
      } catch (e) {
        this.error = 'Invalid credentials'
        throw e
      } finally {
        this.loading = false
      }
    },
    async register({ name, email, password, dob }) {
      this.loading = true
      this.error = null
      try {
        await http.post('/auth/register', { name, email, password, dob })
        await this.fetchMe()
      } catch (e) {
        this.error = 'Could not register'
        throw e
      } finally {
        this.loading = false
      }
    },
    async logout() {
      await http.post('/auth/logout')
      this.user = null
    },
  },
})

