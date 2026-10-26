import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const app = createApp(App)

// v-reveal: isi section muncul bertahap saat pertama kali terlihat di layar.
// Dicek langsung dari posisi scroll (bukan IntersectionObserver) supaya pasti
// terpicu, termasuk setelah lompat lewat link menu. Kalau pengguna mematikan
// animasi, konten langsung tampil.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pending = new Set()
let ticking = false

function checkReveal() {
  ticking = false
  const limit = window.innerHeight * 0.85
  pending.forEach((el) => {
    if (el.getBoundingClientRect().top < limit) {
      el.classList.add('is-visible')
      pending.delete(el)
    }
  })
}

function scheduleReveal() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(checkReveal)
  }
}

if (!reduceMotion) {
  window.addEventListener('scroll', scheduleReveal, { passive: true })
  window.addEventListener('resize', scheduleReveal)
}

app.directive('reveal', {
  mounted(el) {
    if (reduceMotion) return
    el.classList.add('reveal-section')
    pending.add(el)
    scheduleReveal()
  },
  unmounted(el) {
    pending.delete(el)
  }
})

app.mount('#app')
