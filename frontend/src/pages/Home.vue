<template>
  <section
    ref="regionRef"
    role="region"
    aria-label="MealMatch hero carousel"
    class="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden text-gray-900"    
    @touchmove="onTouchMove"
  >
    <div class="pointer-events-auto absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
      <h1 class="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-[#2b1a12] [text-wrap:balance]">
        <span class="bg-gradient-to-b from-[#1f3d2d] via-[#2f5f3d] to-[#6fae6f] bg-clip-text text-transparent drop-shadow-[0_20px_40px_rgba(47,95,61,0.45)]">
          MEALMATCH
        </span>
      </h1>
      <p class="mt-4 max-w-2xl text-xl text-white/90  text-white font-semibold px-0 py-0 font-extrabold" >
        The platform that finds the perfect dish based on your tastes, your budget, and the ingredients in your pantry.
      </p>
      <p class="text-sm mt-1 text-white/90 text-white font-semibold px-0 py-0 font-extrabold" >
        Find your next <span class="font-semibold text-[#D97855] font-extrabold">meal match</span>
      </p>
      <div class="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm font-medium">
        <router-link
          to="/register"
          class="rounded-full bg-[#6fae6f] px-6 py-2.5 text-white shadow-lg shadow-[#A7BF8F]/30 transition hover:bg-[#2f5f3d]"
        >
          Get Started
        </router-link>
        <router-link
          to="/login"
          class="rounded-full border border-[#A7BF8F]/20 bg-white/80 px-6 py-2.5 text-[#1f3d2d] shadow hover:bg-white"
        >
          Log In
        </router-link>
      </div>
    </div>

    <div class="absolute inset-x-0 top-0 z-30 flex items-center justify-end px-6 py-5">
      <div class="flex items-center gap-2">
        <button
          :aria-label="isAuto ? 'Mettre en pause la rotation' : 'Lancer la rotation'"
          @click="isAuto = !isAuto"
          class="rounded-full border border-[#d78152]/30 bg-white/80 px-4 py-1.5 text-xs uppercase tracking-wide text-[#b85c31] backdrop-blur hover:bg-white"
        >
          {{ isAuto ? 'Pause' : 'Play' }}
        </button>
      </div>
    </div>

    <div class="pointer-events-none mx-auto flex h-[90svh] lg:h-[85svh] max-w-7xl items-center justify-center px-4">
      <div
        class="relative grid place-items-center z-10"
        :style="{ width: stageWidth + 'px', height: '520px', perspective: '1400px' }"
      >
        <div class="relative aspect-[2/1] w-full" style="transform-style: preserve-3d">
          <article
            v-for="(s, i) in slides"
            :key="s.title"
            class="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            :style="cardStyle(i)"
          >
            <div class="relative h-[420px] w-[320px] overflow-hidden rounded-2xl bg-white shadow-2xl shadow-black/10 ring-1 ring-[#CFD9C1]">
              <img :src="s.img" :alt="s.title" class="h-full w-full object-cover select-none" draggable="false" loading="eager" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              <div class="absolute bottom-0 left-0 right-0 p-5">
                <p class="mb-1 text-xs uppercase tracking-widest text-white/70 drop-shadow">{{ s.subtitle }}</p>
                <h3 class="text-2xl font-semibold leading-tight text-white drop-shadow">{{ s.title }}</h3>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>

    <p class="pointer-events-none absolute inset-x-0 bottom-6 text-center text-sm text-[#6fae6f]">Swipe • ← / →</p>
    <div
      class="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light"
      :style="{ backgroundImage: noiseTexture }"
    />
  </section>
</template>


<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const slides = reactive([
  {
    title: 'Saffron Paneer Bowl',
    subtitle: 'High-protein • 420 kcal',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop',
  },
  {
    title: 'Mango Chili Noodles',
    subtitle: 'Vegan • Sweet heat',
    img: 'https://i0.wp.com/naturallynidhi.com/wp-content/uploads/2021/03/Thai-Mango-Noodle-Salad-Cover.jpg?fit=1200%2C900&ssl=1',
  },
  {
    title: 'Mediterranean Mezze',
    subtitle: 'Sharing platter',
    img: 'https://www.dinneratthezoo.com/wp-content/uploads/2019/12/mezze-platter-11.jpg',
  },
  {
    title: 'Matcha Pancake Stack',
    subtitle: 'Breakfast club',
    img: 'https://thehealthfulideas.com/wp-content/uploads/2023/01/Matcha-Pancakes-SQUARE.jpg',
  },
  {
    title: 'Tandoori Fusion Pizza',
    subtitle: 'Street-food remix',
    img: 'https://i0.wp.com/myvegetarianroots.com/wp-content/uploads/2020/04/DSC_0082.jpeg?fit=1550%2C1920&ssl=1',
  },
])

const noiseTexture =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.4'/></svg>\")"

const angleDeg = ref(0)
const speed = ref(16)
const isPaused = ref(false)
const isAuto = ref(true)
const regionRef = ref(null)
const touchStartX = ref(null)

const radius = 280
const cardWidth = 260
const cardHeight = 340

const angleStep = computed(() => 360 / slides.length)
const normalize = (v) => ((v % 360) + 360) % 360

let raf = 0
let last = performance.now()
const tick = (now) => {
  const dt = (now - last) / 1000
  last = now
  if (isAuto.value && !isPaused.value) {
    angleDeg.value = (angleDeg.value + dt * speed.value) % 360
  }
  raf = requestAnimationFrame(tick)
}

const onKey = (e) => {
  const region = regionRef.value
  if (!region) return
  if (!region.contains(document.activeElement)) return
  if (e.key === 'ArrowRight') {
    angleDeg.value = (angleDeg.value + angleStep.value) % 360
  } else if (e.key === 'ArrowLeft') {
    angleDeg.value = (angleDeg.value - angleStep.value + 360) % 360
  }
}

const onTouchStart = (e) => {
  touchStartX.value = e.touches[0]?.clientX ?? null
}

const onTouchMove = (e) => {
  if (touchStartX.value === null) return
  const dx = e.touches[0].clientX - touchStartX.value
  if (Math.abs(dx) > 48) {
    if (dx < 0) angleDeg.value = (angleDeg.value + angleStep.value) % 360
    else angleDeg.value = (angleDeg.value - angleStep.value + 360) % 360
    touchStartX.value = null
  }
}

const cardStyle = (i) => {
  const rel = normalize(i * angleStep.value - angleDeg.value)
  const rad = (rel * Math.PI) / 180
  const x = Math.sin(rad) * radius
  const z = Math.cos(rad) * radius
  const scale = 0.6 + 0.4 * ((z + radius) / (2 * radius))
  const opacity = 0.25 + 0.75 * ((z + radius) / (2 * radius))
  const isFront = Math.abs(rel) < angleStep.value / 2 || Math.abs(rel - 360) < angleStep.value / 2

  return {
    transformStyle: 'preserve-3d',
    width: `${cardWidth}px`,
    height: `${cardHeight}px`,
    transform: `translate3d(${x}px, 0, ${z}px) rotateY(${rel}deg) scale(${scale})`,
    opacity,
    zIndex: Math.round(z),
    pointerEvents: isFront ? 'auto' : 'none',
    transition: 'transform 60ms linear, opacity 120ms linear',
  }
}

const stageWidth = ref(1100)
const setStageWidth = () => {
  stageWidth.value = Math.min(1100, window.innerWidth - 32)
}

onMounted(() => {
  last = performance.now()
  raf = requestAnimationFrame(tick)
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', setStageWidth)
  setStageWidth()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', setStageWidth)
})
</script>
