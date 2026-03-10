<script setup>
import Navbar from './components/Navbar.vue'
import router from './router'
import { useRoute } from 'vue-router'
const route = useRoute()

</script>


<template>
  <!-- Fullscreen background behind the whole app -->
  <div class="fixed inset-0 -z-10 bg-gradient-to-b from-[#fff9f2] via-[#f8f1ea] to-[#fff9f2]" />

  <!-- Foreground content -->
  <div class="min-h-screen">
    <Navbar />
    <RouterView />
  </div>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
