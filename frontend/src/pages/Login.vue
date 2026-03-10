<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const apiError = ref('')

const emailEl = ref(null)

onMounted(() => {
  emailEl.value?.focus()
})

function isValidEmail(v) {
  return /.+@.+\..+/.test(v)
}

async function onSubmit() {
  apiError.value = ''

  if (!isValidEmail(email.value)) {
    apiError.value = 'Email invalide'
    emailEl.value?.focus()
    return
  }
  if ((password.value || '').length < 6) {
    apiError.value = 'Mot de passe : 6 caracteres minimum'
    return
  }

  loading.value = true
  try {
    const auth = useAuthStore()
    await auth.login({ email: email.value, password: password.value })
    router.push('/recipes')
  } catch (err) {
    if (err.response?.status === 401) {
      apiError.value = 'Email ou mot de passe incorrect.'
    } else {
      apiError.value = 'Connexion impossible. Reessaie plus tard.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-[calc(100vh-3.5rem)] flex items-center justify-center  p-4">
    <div class="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h1 class="text-2xl font-bold text-gray-900">Sign in</h1>
      <p class="text-sm text-gray-500 mt-1">Enter your email and password.</p>

      <form class="mt-6 space-y-4" @submit.prevent="onSubmit" novalidate>
        <div v-if="apiError" class="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {{ apiError }}
        </div>

    <div>
      <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
      <input
        id="email"
        ref="emailEl"
        v-model.trim="email"
        type="email"
        inputmode="email"
        autocomplete="email"
        class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400 
              focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
        placeholder="you@example.com"
      />
    </div>

    <div>
      <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        autocomplete="current-password"
        class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400 
              focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
        placeholder="********"
      />
    </div>


        <button
          type="submit"
          :disabled="loading"
          class="w-full inline-flex items-center justify-center rounded-lg bg-[#A7BF8F] px-4 py-2.5 text-white font-medium hover:bg-[#8EAA79] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg
            v-if="loading"
            class="mr-2 h-4 w-4 animate-spin text-white"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          Sign in
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600">
        Don't have an account?
        <router-link to="/register" class="text-[#A7BF8F] font-semibold hover:underline">Create an account</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
</style>