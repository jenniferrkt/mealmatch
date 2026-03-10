<script setup>
import { ref, onMounted, watch } from 'vue'
import { useFavoritesStore } from '../stores/favorites.js'
import { fetchRecipes } from '../lib/recipes.js'

const fav = useFavoritesStore()
fav.load()

const items = ref([])
const loading = ref(true)
const error = ref('')
const skeletons = Array.from({ length: 6 }, (_, i) => i)

const loadFavorites = async () => {
  loading.value = true
  error.value = ''
  try {
    const ids = [...fav.ids]
    if (!ids.length) {
      items.value = []
      return
    }
    const data = await fetchRecipes({ ids: ids.join(',') })
    items.value = data.items
  } catch (e) {
    error.value = e?.message || 'Unable to load favorites'
  } finally {
    loading.value = false
  }
}

onMounted(loadFavorites)

watch(
  () => fav.ids.size,
  () => {
    if (!loading.value) loadFavorites()
  }
)

const getCalories = (recipe) => recipe?.calories ?? 0
const formatGram = (value) => (value ?? '-') + (value != null ? ' g' : '')
const toggle = (id) => {
  fav.toggle(id)
  loadFavorites()
}
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-bold text-gray-900">Favorites</h1>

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
      <div v-if="items.length === 0" class="col-span-full text-center text-gray-500 py-12 border border-dashed rounded-lg">
        No favorites yet. Mark recipes and they'll show up here.
        <div class="mt-4">
          <router-link to="/recipes" class="text-[#A7BF8F] font-semibold hover:underline">Browse recipes</router-link>
        </div>
      </div>

      <article
        v-for="r in items"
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
          <button
            @click="toggle(r.id)"
            class="favorite-btn inline-flex items-center justify-center rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-accent/10 hover:text-accent"
          >
            Remove Favorite
          </button>
        </div>
      </article>
    </div>
  </div>
</template>
