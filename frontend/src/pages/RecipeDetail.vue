<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchRecipe } from '../lib/recipes.js'
import { useFavoritesStore } from '../stores/favorites.js'

const route = useRoute()
const router = useRouter()
const recipe = ref(null)
const loading = ref(true)
const error = ref('')

const fav = useFavoritesStore()
fav.load()

const loadRecipe = async (id) => {
  loading.value = true
  error.value = ''
  recipe.value = null
  try {
    recipe.value = await fetchRecipe(id)
  } catch (e) {
    error.value = e?.response?.data?.error?.message || e?.message || 'Unable to load recipe'
  } finally {
    loading.value = false
  }
}

onMounted(() => loadRecipe(route.params.id))
watch(
  () => route.params.id,
  (id) => {
    if (id) loadRecipe(id)
  }
)

const calories = () => recipe.value?.calories ?? 0
const formatGram = (value) => (value ?? '-') + (value != null ? ' g' : '')
const toggleFavorite = () => {
  if (!recipe.value) return
  fav.toggle(recipe.value.id)
}
const isFav = () => (recipe.value ? fav.isFav(recipe.value.id) : false)
const goBack = () => router.push('/recipes')
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-10">
    <button @click="goBack" class="text-sm text-accent hover:underline">&larr; Back to recipes</button>

    <div v-if="loading" class="mt-8 text-center text-gray-500">Loading recipe...</div>
    <div v-else-if="error" class="mt-8 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">{{ error }}</div>

    <div v-else-if="recipe" class="mt-8 bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
      <img v-if="recipe.image" :src="recipe.image" :alt="recipe.title" class="h-72 w-full object-cover" />
      <div class="p-6 space-y-6">
        <div class="flex flex-col gap-3">
          <p class="text-xs font-semibold uppercase tracking-wide text-accent">{{ recipe.tags?.join(' · ') }}</p>
          <h1 class="text-3xl font-bold text-gray-900">{{ recipe.title }}</h1>
          <p class="text-gray-600">{{ recipe.description }}</p>
          <div class="flex gap-2 flex-wrap">
            <span class="px-3 py-1 rounded-full bg-accent/10 text-xs font-semibold text-accent">Calories {{ calories() }} kcal</span>
            <span class="px-3 py-1 rounded-full bg-[#9EB789]/10 text-xs font-semibold text-[#486034]">Protein {{ formatGram(recipe.protein) }}</span>
            <span class="px-3 py-1 rounded-full bg-[#F8F7F2] text-xs font-semibold text-[#654321]">Carbs {{ formatGram(recipe.carbs) }}</span>
            <span class="px-3 py-1 rounded-full bg-[#FDF2F8] text-xs font-semibold text-[#9d174d]">Fat {{ formatGram(recipe.fat) }}</span>
          </div>
          <button
            class="self-start inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium"
            :class="isFav() ? 'border-accent text-accent bg-accent/10' : 'border-gray-200 text-gray-700 hover:border-accent hover:text-accent'"
            @click="toggleFavorite"
          >
            {{ isFav() ? 'Remove favorite' : 'Add to favorites' }}
          </button>
        </div>

        <div class="grid md:grid-cols-2 gap-8">
          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-3">Ingredients</h2>
            <ul class="space-y-2 text-sm text-gray-700">
              <li v-for="ingredient in recipe.ingredients" :key="ingredient" class="flex items-start gap-2">
                <span class="mt-1 h-1.5 w-1.5 rounded-full bg-accent"></span>
                <span>{{ ingredient }}</span>
              </li>
            </ul>
          </section>

          <section>
            <h2 class="text-lg font-semibold text-gray-900 mb-3">Steps</h2>
            <ol class="space-y-3 text-sm text-gray-700">
              <li v-for="(step, index) in recipe.steps" :key="step" class="flex gap-3">
                <span class="text-accent font-semibold">{{ index + 1 }}.</span>
                <span>{{ step }}</span>
              </li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
