<template>
  <div class="max-w-3xl mx-auto px-4 py-6 min-h-[calc(100vh-3.5rem)] flex flex-col">
      <div class="flex items-center justify-between">
      <div>
        <p class="text-sm uppercase tracking-wider text-accent font-semibold">MealMatch</p>
        <h1 class="text-3xl font-bold text-gray-900">Swipe your next meal</h1>
        <p class="text-sm text-gray-500">Based on your preferences.</p>
      </div>
      <router-link to="/onboarding" class="text-sm text-accent hover:underline">Edit preferences</router-link>
    </div>

    <div v-if="loading" class="mt-10 text-center text-gray-500">Loading recommendations.</div>
    <div v-else-if="error" class="mt-10 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">{{ error }}</div>

  <div v-else class="mt-6 flex-1 flex flex-col items-center justify-center gap-4">
      <SwipeCard v-if="current" @decision="onDecision">
        <img v-if="current.image" :src="current.image" :alt="current.title" class="h-40 w-full object-cover rounded-xl" />
        <div class="pt-4 space-y-3">
          <p class="text-xs font-semibold uppercase text-accent">{{ current.tags?.slice(0,3).join(' · ') }}</p>
          <h2 class="text-2xl font-bold text-gray-900">{{ current.title }}</h2>
          <p class="text-sm text-gray-500">{{ current.description }}</p>
          <div class="grid grid-cols-3 gap-2 text-center text-xs">
            <div class="p-2 rounded-lg bg-accent/10">
              <p class="text-gray-500">Calories</p>
              <p class="text-base font-semibold text-gray-900">{{ calories(current) }} kcal</p>
            </div>
            <div class="p-2 rounded-lg bg-[#9EB789]/10">
              <p class="text-gray-500">Protein</p>
              <p class="text-base font-semibold text-gray-900">{{ current.protein ?? '-' }} g</p>
            </div>
            <div class="p-2 rounded-lg bg-[#F8F7F2]">
              <p class="text-gray-500">Carbs</p>
              <p class="text-base font-semibold text-gray-900">{{ current.carbs ?? '-' }} g</p>
            </div>
          </div>
        </div>
      </SwipeCard>
      <div v-else class="text-center text-gray-500 border border-dashed rounded-lg px-6 py-12">
        <p>You're all caught up!</p>
        <router-link to="/recipes" class="text-accent hover:underline">Browse the catalog</router-link>
      </div>

      <div v-if="current" class="flex items-center gap-3">
        <button class="swipe-btn swipe-btn--skip" @click="onDecision('dislike')">Skip</button>
        <button class="swipe-btn swipe-btn--like" @click="onDecision('like')">Like</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SwipeCard from '../components/SwipeCard.vue'
import { usePreferencesStore } from '../stores/preferences.js'
import { useSwipesStore } from '../stores/swipes.js'
import { useFavoritesStore } from '../stores/favorites.js'
import { fetchRecipes } from '../lib/recipes.js'

const router = useRouter()
const prefs = usePreferencesStore()
prefs.load()
if (!prefs.completed) {
  router.replace({ path: '/onboarding', query: { redirect: '/swipe' } })
}

const swipes = useSwipesStore()
swipes.load()
const favorites = useFavoritesStore()
favorites.load()

const loading = ref(true)
const error = ref('')
const all = ref([])

onMounted(async () => {
  try {
    const data = await fetchRecipes({ limit: 50 })
    all.value = data.items
  } catch (e) {
    error.value = e?.message || 'Unable to load recommendations'
  } finally {
    loading.value = false
  }
})

const calories = (recipe) => recipe?.calories ?? 0

const recommendations = computed(() => {
  const likes = (prefs.likes || []).map((t) => t.toLowerCase())
  const dislikes = (prefs.dislikes || []).map((t) => t.toLowerCase())
  const diet = prefs.diet
  const target = Number(prefs.kcalTarget) || 600

  const dietScore = (recipe) => {
    const tags = (recipe.tags || []).map((t) => t.toLowerCase())
    if (diet === 'vegetarian') return tags.includes('vegetarian') ? 2 : -3
    if (diet === 'vegan') return tags.includes('vegan') ? 2 : -4
    if (diet === 'pescatarian') return tags.some((t) => t.includes('fish') || t.includes('seafood')) ? 2 : -2
    if (diet === 'keto') return tags.includes('keto') ? 2 : -2
    return 0
  }

  const scoreRecipe = (recipe) => {
    const tags = (recipe.tags || []).map((t) => t.toLowerCase())
    let score = 0
    likes.forEach((tag) => { if (tags.includes(tag)) score += 2 })
    dislikes.forEach((tag) => { if (tags.includes(tag)) score -= 2 })
    score -= Math.abs(calories(recipe) - target) / 150
    score += dietScore(recipe)
    return score
  }

  return all.value
    .filter((recipe) => !swipes.hasDecision(recipe.id))
    .map((recipe) => ({ ...recipe, _score: scoreRecipe(recipe) }))
    .sort((a, b) => b._score - a._score)
})

const current = computed(() => recommendations.value[0] || null)

function onDecision(decision) {
  if (!current.value) return
  const recipeId = current.value.id
  const like = decision === 'like'
  swipes.decide(recipeId, like ? 'like' : 'dislike')
  if (like) favorites.add(recipeId)
  else favorites.remove(recipeId)
}
</script>

<style scoped>
.swipe-btn {
  min-width: 120px;
  padding: 0.75rem 1.5rem;
  border-radius: 999px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.swipe-btn:active { transform: scale(0.97); }
.swipe-btn--skip {
  background: #fee2e2;
  color: #dc2626;
}
.swipe-btn--like {
  background: #d1fae5;
  color: #047857;
}
</style>
