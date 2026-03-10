import { defineStore } from 'pinia'

const KEY = 'mealmatch:swipes'

export const useSwipesStore = defineStore('swipes', {
  state: () => ({ likes: new Set(), dislikes: new Set() }),
  actions: {
    load() {
      try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return
        const parsed = JSON.parse(raw)
        this.likes = new Set(parsed.likes || [])
        this.dislikes = new Set(parsed.dislikes || [])
      } catch (e) {
        console.warn('swipes load failed', e)
      }
    },
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          likes: [...this.likes],
          dislikes: [...this.dislikes],
        }))
      } catch (e) {
        console.warn('swipes save failed', e)
      }
    },
    decide(id, decision) {
      this.likes.delete(id)
      this.dislikes.delete(id)
      if (decision === 'like') this.likes.add(id)
      else if (decision === 'dislike') this.dislikes.add(id)
      this.save()
    },
    hasDecision(id) {
      return this.likes.has(id) || this.dislikes.has(id)
    },
    clear() {
      this.likes = new Set()
      this.dislikes = new Set()
      try {
        localStorage.removeItem(KEY)
      } catch (e) {
        console.warn('swipes clear failed', e)
      }
    },
  },
})
