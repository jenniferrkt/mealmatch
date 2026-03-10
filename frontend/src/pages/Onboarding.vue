<template>
  <div class="max-w-2xl mx-auto px-4 py-10">
    <h1 class="text-2xl font-bold text-gray-900">Tell us what you like</h1>
    <p class="text-sm text-gray-500 mt-1">These preferences let us surface recipes you will actually enjoy.</p>

    <form class="mt-8 space-y-6" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium text-gray-700">Diet</label>
        <select v-model="diet" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent">
          <option value="omnivore">Omnivore</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="vegan">Vegan</option>
          <option value="pescatarian">Pescatarian</option>
          <option value="keto">Keto</option>
        </select>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Ingredients / tags you love</label>
          <input v-model="likesInput" type="text" placeholder="e.g. spicy, pasta" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent" />
          <p class="mt-1 text-xs text-gray-500">Separate with commas.</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Things to avoid</label>
          <input v-model="dislikesInput" type="text" placeholder="e.g. seafood, dairy" class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent" />
          <p class="mt-1 text-xs text-gray-500">Separate with commas.</p>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700">Calorie target (kcal / meal)</label>
        <input v-model.number="kcalTarget" type="number" min="200" max="1200" step="50" class="mt-1 w-44 rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent" />
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button type="submit" class="inline-flex items-center justify-center rounded-md bg-accent px-5 py-2 text-white font-medium hover:bg-accent/90">
          Save &amp; start swiping
        </button>
        <router-link v-if="canSkip" to="/swipe" class="text-sm text-gray-500 hover:text-accent">Skip (prefs already saved)</router-link>
        <button type="button" class="text-sm text-gray-400 hover:text-accent underline" @click="onReset">
          Reset app data
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePreferencesStore } from '../stores/preferences.js'
import { useSwipesStore } from '../stores/swipes.js'
import { useFavoritesStore } from '../stores/favorites.js'

const router = useRouter()
const route = useRoute()

const prefs = usePreferencesStore()
const swipes = useSwipesStore()
const favorites = useFavoritesStore()
prefs.load()
swipes.load()
favorites.load()

const diet = ref(prefs.diet)
const likesInput = ref(prefs.likes.join(', '))
const dislikesInput = ref(prefs.dislikes.join(', '))
const kcalTarget = ref(prefs.kcalTarget)

const canSkip = computed(() => prefs.completed)

function normalizeList(value) {
  return value
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

function onSubmit() {
  prefs.setPrefs({
    diet: diet.value,
    likes: normalizeList(likesInput.value),
    dislikes: normalizeList(dislikesInput.value),
    kcalTarget: kcalTarget.value || 600,
  })
  const redirect = route.query.redirect || '/swipe'
  router.push(String(redirect))
}

function onReset() {
  prefs.reset()
  swipes.clear()
  favorites.clear()
  diet.value = prefs.diet
  likesInput.value = ''
  dislikesInput.value = ''
  kcalTarget.value = prefs.kcalTarget
  alert('Preferences, swipes and favorites have been reset.')
}
</script>
