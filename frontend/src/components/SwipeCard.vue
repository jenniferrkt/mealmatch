<template>
  <div class="swipe-card" :class="{ 'swipe-card--animating': animating }"
       :style="cardStyle"
       @pointerdown="onPointerDown">
    <slot />
    <div class="swipe-card__label swipe-card__label--left" :class="{ 'swipe-card__label--visible': x < -threshold }">Nope</div>
    <div class="swipe-card__label swipe-card__label--right" :class="{ 'swipe-card__label--visible': x > threshold }">Like</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const emit = defineEmits(['decision'])
const threshold = 120
const x = ref(0)
const y = ref(0)
const animating = ref(false)
let start = null

const rotation = computed(() => x.value / 20)
const cardStyle = computed(() => ({
  transform: `translate3d(${x.value}px, ${y.value}px, 0) rotate(${rotation.value}deg)`,
}))

function onPointerDown(event) {
  if (animating.value) return
  start = { x: event.clientX, y: event.clientY }
  const move = (e) => {
    if (!start) return
    x.value = e.clientX - start.x
    y.value = e.clientY - start.y
  }
  const up = () => {
    document.removeEventListener('pointermove', move)
    document.removeEventListener('pointerup', up)
    handleRelease()
  }
  document.addEventListener('pointermove', move)
  document.addEventListener('pointerup', up)
}

function handleRelease() {
  if (x.value > threshold) {
    swipeAway('like')
  } else if (x.value < -threshold) {
    swipeAway('dislike')
  } else {
    animating.value = true
    x.value = 0
    y.value = 0
    setTimeout(() => { animating.value = false }, 200)
  }
}

function swipeAway(decision) {
  animating.value = true
  x.value = decision === 'like' ? 600 : -600
  y.value = Math.random() * 40 - 20
  setTimeout(() => {
    x.value = 0
    y.value = 0
    animating.value = false
    emit('decision', decision)
  }, 180)
}

</script>

<style scoped>
.swipe-card {
  position: relative;
  background: white;
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  padding: 1.5rem;
  box-shadow: 0 20px 40px -20px rgba(0,0,0,0.15);
  touch-action: none;
  user-select: none;
  transition: transform 0.2s ease;
}
.swipe-card--animating {
  transition: transform 0.2s ease;
}
.swipe-card__label {
  position: absolute;
  top: 1rem;
  padding: 0.25rem 0.75rem;
  border: 2px solid;
  border-radius: 0.5rem;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}
.swipe-card__label--visible { opacity: 1; }
.swipe-card__label--left {
  left: 1rem;
  color: #f97316;
  border-color: #f97316;
}
.swipe-card__label--right {
  right: 1rem;
  color: #10b981;
  border-color: #10b981;
}
</style>
