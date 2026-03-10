import { createRouter, createWebHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import Recipes from '../pages/Recipes.vue'
import RecipeDetail from '../pages/RecipeDetail.vue'
import Favorites from '../pages/Favorites.vue'
import Onboarding from '../pages/Onboarding.vue'
import Swipe from '../pages/Swipe.vue'
import Scan from '../pages/Scan.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', component: Register },
    { path: '/recipes', name: 'recipes', component: Recipes },
    { path: '/recipes/:id', name: 'recipe-detail', component: RecipeDetail },
    { path: '/favorites', name: 'favorites', component: Favorites },
    { path: '/onboarding', name: 'onboarding', component: Onboarding },
    { path: '/swipe', name: 'swipe', component: Swipe, meta: { requiresPrefs: true } },
    { path: '/scan', component: Scan },
  ],
})

router.beforeEach((to) => {
  const needsPrefs = to.matched.some((record) => record.meta.requiresPrefs)
  if (!needsPrefs) return
  const prefsRaw = localStorage.getItem('mealmatch:prefs')
  const completed = prefsRaw ? JSON.parse(prefsRaw).completed : false
  if (!completed) {
    return { path: '/onboarding', query: { redirect: to.fullPath } }
  }
})

export default router
