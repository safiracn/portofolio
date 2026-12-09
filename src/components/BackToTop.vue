<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { t } from '../i18n'

// Tombol mengambang di pojok kanan bawah. Cincinnya terisi sesuai seberapa jauh halaman di-scroll.
const RADIUS = 24
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const visible = ref(false)
const progress = ref(0)
let ticking = false

function update() {
  ticking = false
  const max = document.documentElement.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(window.scrollY / max, 1) : 0
  visible.value = window.scrollY > window.innerHeight * 0.6
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(update)
  }
}

function toTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <button
    class="to-top"
    :class="{ visible }"
    :tabindex="visible ? 0 : -1"
    :aria-hidden="!visible"
    :aria-label="t('top.label')"
    :title="t('top.label')"
    @click="toTop"
  >
    <svg class="ring" viewBox="0 0 56 56" aria-hidden="true">
      <circle class="ring-track" cx="28" cy="28" :r="RADIUS" />
      <circle
        class="ring-fill"
        cx="28"
        cy="28"
        :r="RADIUS"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="CIRCUMFERENCE * (1 - progress)"
      />
    </svg>
    <svg class="arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 19V5" />
      <path d="m5 12 7-7 7 7" />
    </svg>
  </button>
</template>

<style scoped>
.to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--surface);
  color: var(--accent);
  /* bayangan tipis: satu-satunya elemen yang mengambang di atas konten */
  box-shadow: 0 6px 18px -8px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease, background 0.2s ease, translate 0.2s ease;
}

.to-top.visible {
  opacity: 1;
  pointer-events: auto;
}

/* hover halus: latar biru tipis + naik sedikit, bukan blok biru penuh */
.to-top:hover {
  background: var(--accent-soft);
  translate: 0 -2px;
}

.ring {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.ring-track,
.ring-fill {
  fill: none;
  stroke-width: 2;
}

/* cincin = seberapa jauh halaman sudah dibaca */
.ring-track {
  stroke: var(--border);
}

.ring-fill {
  stroke: var(--accent);
  transition: stroke-dashoffset 0.15s linear;
}

.arrow {
  position: relative;
}

@media (max-width: 480px) {
  .to-top {
    right: 16px;
    bottom: 16px;
    width: 50px;
    height: 50px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .to-top,
  .ring-fill {
    transition: none;
  }
}
</style>
