import { defineStore } from 'pinia'

const KEY = 'mealmatch:prefs'

const defaultState = () => ({
  diet: 'omnivore',
  likes: [],
  dislikes: [],
  kcalTarget: 600,
  completed: false,
})

export const usePreferencesStore = defineStore('preferences', {
  state: () => defaultState(),
  actions: {
    load() {
      try {
        const raw = localStorage.getItem(KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          this.$patch({
            diet: parsed.diet || 'omnivore',
            likes: parsed.likes || [],
            dislikes: parsed.dislikes || [],
            kcalTarget: parsed.kcalTarget ?? 600,
            completed: !!parsed.completed,
          })
        }
      } catch (e) {
        console.warn('prefs load failed', e)
      }
    },
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify({
          diet: this.diet,
          likes: this.likes,
          dislikes: this.dislikes,
          kcalTarget: this.kcalTarget,
          completed: this.completed,
        }))
      } catch (e) {
        console.warn('prefs save failed', e)
      }
    },
    setPrefs(payload) {
      this.diet = payload.diet || 'omnivore'
      this.likes = payload.likes || []
      this.dislikes = payload.dislikes || []
      this.kcalTarget = payload.kcalTarget ?? 600
      this.completed = true
      this.save()
    },
    reset() {
      this.$patch(defaultState())
      this.save()
    },
  },
})
