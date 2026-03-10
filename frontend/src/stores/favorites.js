import { defineStore } from 'pinia'

const KEY = 'mealmatch:favorites'

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({ ids: new Set() }),
  actions: {
    load() {
      try {
        const raw = localStorage.getItem(KEY)
        if (raw) this.ids = new Set(JSON.parse(raw))
      } catch {}
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify([...this.ids])) } catch {}
    },
    toggle(id) {
      if (this.ids.has(id)) this.ids.delete(id)
      else this.ids.add(id)
      this.save()
    },
    add(id) {
      if (!this.ids.has(id)) {
        this.ids.add(id)
        this.save()
      }
    },
    remove(id) {
      if (this.ids.delete(id)) this.save()
    },
    isFav(id) { return this.ids.has(id) },
    clear() { this.ids.clear(); this.save() },
  },
})
