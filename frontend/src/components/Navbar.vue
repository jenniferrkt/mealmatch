<template>
  <nav class="sticky top-0 z-40 px-4">
  <div class="max-w-5xl mx-auto rounded-full border border-white/30 bg-white/70 backdrop-blur-xl shadow-lg shadow-black/5 px-5"> 
    <div class="h-14 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-2">
          <img src="/logo.png" alt="MealMatch" class="h-25 w-25 rounded-lg object-cover " />
          <span class="text-base font-semibold text-gray-900 tracking-tight">MealMatch</span>
        </router-link>

        <div class="flex items-center gap-1">
          <router-link to="/" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152]/10 text-[#D78152]' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Home
            </a>
          </router-link>

          <router-link to="/recipes" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152]/10 text-[#D78152]' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Recipes
            </a>
          </router-link>

          <router-link to="/favorites" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152]/10 text-[#D78152]' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Favorites
            </a>
          </router-link>

          <router-link to="/swipe" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152]/10 text-[#D78152]' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Swipe
            </a>
          </router-link>

          <router-link to="/login" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152] text-white' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Login
            </a>
          </router-link>

          <router-link to="/register" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152] text-white' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Register
            </a>
          </router-link>
          <router-link to="/scan" v-slot="{ href, navigate, isActive }">
            <a :href="href" @click="navigate" :aria-current="isActive ? 'page' : undefined"
               class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
               :class="isActive ? 'bg-[#D78152]/10 text-[#D78152]' : 'text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10'">
              Scan
            </a>
          </router-link>

          <a href="https://supabase.com" target="_blank" rel="noreferrer"
             class="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-[#D78152] hover:bg-[#D78152]/10 transition-colors">
            Supabase
          </a>
        </div>
      </div>
    </div>
  </nav>
</template>
