<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const dob = ref('') // optionnel
const loading = ref(false)
const apiError = ref('')

function isValidEmail(v) {
  return /.+@.+\..+/.test(v)
}

async function onSubmit() {
  apiError.value = ''

  // Validations minimales (MVP)
  if (!name.value.trim()) {
    apiError.value = 'Nom requis'
    return
  }
  if (!isValidEmail(email.value)) {
    apiError.value = 'Email invalide'
    return
  }
  if ((password.value || '').length < 6) {
    apiError.value = 'Mot de passe : 6 caracteres min'
    return
  }
  // DOB optionnel : si tu le gardes, valide un format simple
  // if (dob.value && isNaN(Date.parse(dob.value))) { apiError.value = 'Date invalide'; return }

  loading.value = true
  try {
    const auth = useAuthStore()
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      dob: dob.value,
    })
    router.push('/recipes')
  } catch (err) {
    if (err.response?.status === 409) {
      apiError.value = 'Cet email est deja enregistre. Connecte-toi ou choisis-en un autre.'
    } else {
      apiError.value = "Impossible de creer le compte. Reessaie plus tard."
    }
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div class="min-h-[calc(100vh-3.5rem)] flex items-center justify-center bg-gray-50 p-4">
    <div class="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h1 class="text-2xl font-bold text-gray-900">Create account</h1>
      <p class="text-sm text-gray-500 mt-1">Fill your details to sign up.</p>

      <form class="mt-6 space-y-4" @submit.prevent="onSubmit" novalidate>
        <div v-if="apiError" class="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {{ apiError }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Full name</label>
          <input
            v-model.trim="name"
            type="text"
            autocomplete="name"
            placeholder="Jane Doe"
            class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <input
            v-model.trim="email"
            type="email"
            inputmode="email"
            autocomplete="email"
            placeholder="you@example.com"
            class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Password</label>
          <input
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="********"
            class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
          />
        </div>

        <!-- Optionnel -->
        <div>
          <label class="block text-sm font-medium text-gray-700">Date of birth (optional)</label>
          <input
            v-model="dob"
            type="date"
            autocomplete="bday"
            class="mt-1 block w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-400
                   focus:outline-none focus:ring-2 focus:ring-[#A7BF8F] focus:border-[#A7BF8F] border-[#A7BF8F]"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full inline-flex items-center justify-center rounded-lg bg-[#A7BF8F] px-4 py-2.5 text-white font-medium
                 hover:bg-[#8EAA79] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <svg v-if="loading" class="mr-2 h-4 w-4 animate-spin text-white" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
          Create account
        </button>
      </form>

      <p class="mt-4 text-sm text-gray-600">
        Already have an account?
        <router-link to="/login" class="text-[#A7BF8F] hover:underline">Log in</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
</style>
