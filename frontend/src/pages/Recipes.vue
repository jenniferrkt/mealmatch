<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useFavoritesStore } from '../stores/favorites.js'
import { fetchRecipes } from '../lib/recipes.js'

const search = ref('')
const maxKcal = ref('')
const loading = ref(true)
const error = ref('')
const recipes = ref([])
const total = ref(0)
const page = ref(1)
const LIMIT = 12
const skeletons = Array.from({ length: LIMIT }, (_, i) => i)

const fav = useFavoritesStore()
fav.load()

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / LIMIT)))
const hasNext = computed(() => page.value < totalPages.value)
const hasPrev = computed(() => page.value > 1)

const loadRecipes = async () => {
  loading.value = true
  error.value = ''
  try {
    const params = { page: page.value, limit: LIMIT }
    if (search.value.trim()) params.search = search.value.trim()
    if (maxKcal.value) params.maxCalories = Number(maxKcal.value)
    const data = await fetchRecipes(params)
    recipes.value = data.items
    total.value = data.total
  } catch (e) {
    error.value = e?.message || 'Unable to load recipes'
  } finally {
    loading.value = false
  }
}

onMounted(loadRecipes)

watch([search, maxKcal], () => {
  page.value = 1
  loadRecipes()
})

const goPrev = () => {
  if (!hasPrev.value) return
  page.value -= 1
  loadRecipes()
}
const goNext = () => {
  if (!hasNext.value) return
  page.value += 1
  loadRecipes()
}

const getCalories = (recipe) => recipe?.calories ?? 0
const formatGram = (value) => (value ?? '-') + (value != null ? ' g' : '')
const toggle = (id) => fav.toggle(id)
const isFav = (id) => fav.isFav(id)
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <div class="flex items-end justify-between gap-4">
      <h1 class="text-2xl font-bold text-gray-900">Recipes</h1>
      <div class="flex items-center gap-2">
        <input
          v-model.trim="search"
          type="search"
          placeholder="Search recipes"
          class="h-10 w-56 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
        />
        <input
          v-model.trim="maxKcal"
          type="number"
          min="0"
          inputmode="numeric"
          placeholder="Max kcal"
          class="h-10 w-32 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
        />
      </div>
    </div>

    <div v-if="loading" class="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div v-for="n in skeletons" :key="n" class="rounded-2xl border border-gray-200 bg-white p-4 space-y-3">
        <div class="h-44 w-full rounded-xl skeleton"></div>
        <div class="h-4 w-2/3 rounded skeleton"></div>
        <div class="h-6 rounded skeleton"></div>
        <div class="grid grid-cols-3 gap-2">
          <div class="h-12 rounded skeleton"></div>
          <div class="h-12 rounded skeleton"></div>
          <div class="h-12 rounded skeleton"></div>
        </div>
        <div class="h-10 rounded skeleton"></div>
      </div>
    </div>
    <div v-else-if="error" class="mt-6 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
      {{ error }}
    </div>

    <div v-else class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div v-if="recipes.length === 0" class="col-span-full text-center text-gray-500 py-12 border border-dashed rounded-lg">
        No recipes match your filters.
      </div>

      <article
        v-for="r in recipes"
        :key="r.id"
        class="recipe-card rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col"
      >
        <img v-if="r.image" :src="r.image" :alt="r.title" class="recipe-card__image h-44 w-full object-cover" loading="lazy" />
        <div class="flex-1 p-4 flex flex-col gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-accent">{{ r.tags?.slice(0, 3).join(' · ') }}</p>
            <h2 class="text-lg font-semibold text-gray-900">{{ r.title }}</h2>
            <p class="text-sm text-gray-500">{{ r.description }}</p>
          </div>
          <div class="grid grid-cols-3 gap-2 text-center text-sm">
            <div class="p-2 rounded-lg bg-accent/10">
              <p class="text-xs uppercase text-gray-500">Calories</p>
              <p class="font-semibold text-gray-900">{{ getCalories(r) }} kcal</p>
            </div>
            <div class="p-2 rounded-lg bg-[#9EB789]/10">
              <p class="text-xs uppercase text-gray-500">Protein</p>
              <p class="font-semibold text-gray-900">{{ formatGram(r.protein) }}</p>
            </div>
            <div class="p-2 rounded-lg bg-[#F8F7F2]">
              <p class="text-xs uppercase text-gray-500">Carbs</p>
              <p class="font-semibold text-gray-900">{{ formatGram(r.carbs) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-auto">
            <button
              @click="toggle(r.id)"
              class="favorite-btn inline-flex flex-1 items-center justify-center rounded-md px-3 py-2 text-sm font-medium"
              :class="isFav(r.id) ? 'favorite-btn--active bg-accent text-white' : 'bg-gray-100 text-gray-700 hover:bg-accent/10 hover:text-accent'"
            >
              {{ isFav(r.id) ? 'Favorited' : 'Add to Favorites' }}
            </button>
            <router-link
              :to="`/recipes/${r.id}`"
              class="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:border-accent hover:text-accent"
            >
              View details
            </router-link>
          </div>
        </div>
      </article>
    </div>

    <div
      v-if="recipes.length && totalPages > 1"
      class="mt-8 flex items-center justify-center gap-3 text-sm text-gray-600"
    >
      <button
        @click="goPrev"
        class="px-3 py-1 rounded border"
        :disabled="!hasPrev"
        :class="hasPrev ? 'hover:border-accent hover:text-accent' : 'opacity-50 cursor-not-allowed'"
      >
        Previous
      </button>
      <span>Page {{ page }} / {{ totalPages }}</span>
      <button
        @click="goNext"
        class="px-3 py-1 rounded border"
        :disabled="!hasNext"
        :class="hasNext ? 'hover:border-accent hover:text-accent' : 'opacity-50 cursor-not-allowed'"
      >
        Next
      </button>
    </div>
  </div>
</template>
