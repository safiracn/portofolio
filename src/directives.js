const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// v-reveal: isi section muncul bertahap saat pertama kali terlihat di layar.
// Dicek langsung dari posisi scroll (bukan IntersectionObserver) supaya pasti
// terpicu, termasuk setelah lompat lewat link menu. Kalau pengguna mematikan
// animasi, konten langsung tampil.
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

export const reveal = {
  mounted(el) {
    if (reduceMotion) return
    el.classList.add('reveal-section')
    pending.add(el)
    scheduleReveal()
  },
  unmounted(el) {
    pending.delete(el)
  }
}

// v-spotlight: cahaya lembut yang mengikuti kursor di dalam kartu.
// Hanya menyimpan posisi kursor ke CSS variable; tampilannya di style.css (.spotlight).
function trackPointer(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export const spotlight = {
  mounted(el) {
    el.classList.add('spotlight')
    el.addEventListener('pointermove', trackPointer)
  },
  unmounted(el) {
    el.removeEventListener('pointermove', trackPointer)
  }
}
