<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  sections: {
    type: Array,
    required: true
  },
  active: {
    type: String,
    required: true
  }
})

const isOpen = ref(false)
const scrolled = ref(false)
// Tema awal sudah dipasang oleh script kecil di index.html (sebelum halaman tampil)
const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

// Pill biru yang bergeser mengikuti link aktif
const linkEls = {}
const indicator = ref({ left: 0, width: 0, visible: false })

function moveIndicator() {
  const el = linkEls[props.active]
  if (!el || !el.offsetWidth) {
    indicator.value = { ...indicator.value, visible: false }
    return
  }
  indicator.value = { left: el.offsetLeft, width: el.offsetWidth, visible: true }
}

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
  isOpen.value = false
}

function toggleMenu() {
  isOpen.value = !isOpen.value
}

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('theme', theme.value)
  } catch (e) {
    // storage bisa diblokir (mode private); tema tetap berubah untuk sesi ini
  }
}

function onScroll() {
  scrolled.value = window.scrollY > 12
}

watch(() => props.active, () => nextTick(moveIndicator))

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', moveIndicator)
  nextTick(moveIndicator)
  // lebar link berubah setelah web font selesai dimuat
  if (document.fonts) document.fonts.ready.then(moveIndicator)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', moveIndicator)
})
</script>

<template>
  <header class="nav" :class="{ scrolled: scrolled || isOpen }">
    <span class="progress" aria-hidden="true"></span>
    <div class="nav-inner">
      <span class="nav-spacer" aria-hidden="true"></span>

      <!-- Links versi desktop -->
      <nav class="links" :class="{ 'has-indicator': indicator.visible }">
        <span
          class="indicator"
          :class="{ visible: indicator.visible }"
          :style="{ transform: `translateX(${indicator.left}px)`, width: indicator.width + 'px' }"
          aria-hidden="true"
        ></span>
        <a
          v-for="s in sections"
          :key="s.id"
          :ref="(el) => (linkEls[s.id] = el)"
          :href="'#' + s.id"
          class="link"
          :class="{ active: active === s.id }"
          @click.prevent="scrollTo(s.id)"
        >
          {{ s.label }}
        </a>
      </nav>

      <div class="nav-actions">
        <button
          class="icon-btn theme-toggle"
          :class="theme"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          :title="theme === 'dark' ? 'Light mode' : 'Dark mode'"
          @click="toggleTheme"
        >
          <!-- kedua ikon selalu ada, ganti lewat CSS supaya tidak pernah kosong -->
          <span class="theme-icon icon-moon"><AppIcon name="moon" :size="18" /></span>
          <span class="theme-icon icon-sun"><AppIcon name="sun" :size="18" /></span>
        </button>

        <!-- Tombol hamburger, hanya muncul di layar kecil -->
        <button
          class="icon-btn menu-toggle"
          @click="toggleMenu"
          :aria-expanded="isOpen"
          aria-label="Toggle menu"
        >
          <svg v-if="!isOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="5" y1="5" x2="19" y2="19" />
            <line x1="19" y1="5" x2="5" y2="19" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Dropdown menu untuk layar kecil -->
    <transition name="fade-slide">
      <nav v-if="isOpen" class="links-mobile">
        <a
          v-for="s in sections"
          :key="s.id"
          :href="'#' + s.id"
          class="link-mobile"
          :class="{ active: active === s.id }"
          @click.prevent="scrollTo(s.id)"
        >
          {{ s.label }}
        </a>
      </nav>
    </transition>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: transparent;
  border-bottom: 1px solid transparent;
  transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.nav.scrolled {
  background: var(--nav-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom-color: var(--border-subtle);
  box-shadow: 0 10px 30px -24px rgba(15, 27, 61, 0.5);
}

/* Garis progres baca di bawah navbar. Digerakkan murni oleh CSS scroll-driven
   animation; browser yang belum mendukung cukup tidak menampilkannya. */
.progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: linear-gradient(90deg, var(--blue-accent), var(--cyan-accent));
  transform: scaleX(0);
  transform-origin: 0 50%;
}

@supports (animation-timeline: scroll()) {
  .progress {
    animation: progress-grow linear both;
    animation-timeline: scroll(root);
  }
}

@keyframes progress-grow {
  to {
    transform: scaleX(1);
  }
}

/* 3 kolom: spacer | menu (tengah) | tombol (kanan) */
.nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  height: var(--nav-height);
  padding: 0 5vw;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
}

/* ---------- Links ---------- */
.links {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 5px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  box-shadow: var(--shadow-soft);
}

.indicator {
  position: absolute;
  top: 5px;
  bottom: 5px;
  left: 0;
  border-radius: 999px;
  background: var(--blue-accent);
  box-shadow: 0 6px 16px -8px var(--blue-accent);
  opacity: 0;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.indicator.visible {
  opacity: 1;
}

.link {
  position: relative;
  z-index: 1;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 8px 15px;
  border-radius: 999px;
  white-space: nowrap;
  transition: color 0.25s ease;
}

.link:hover {
  color: var(--text-primary);
}

.link.active {
  color: var(--on-accent);
  font-weight: 600;
}

/* cadangan kalau indicator belum terukur, supaya teks putih tidak hilang */
.links:not(.has-indicator) .link.active {
  background: var(--blue-accent);
}

/* ---------- Buttons ---------- */
.nav-actions {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.icon-btn:hover {
  border-color: var(--blue-accent);
  color: var(--blue-accent);
  transform: translateY(-1px);
}

.theme-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.25s ease, transform 0.35s ease;
}

/* tema terang: tampilkan bulan (ajak ke gelap); tema gelap: tampilkan matahari */
.theme-toggle.light .icon-sun,
.theme-toggle.dark .icon-moon {
  opacity: 0;
  transform: rotate(90deg) scale(0.5);
}

.menu-toggle {
  display: none;
}

.links-mobile {
  display: none;
}

/* Link desktop mulai sempit di bawah ~1100px, jadi ganti hamburger */
@media (max-width: 1100px) {
  .nav-inner {
    grid-template-columns: 1fr auto;
  }

  .nav-spacer,
  .links {
    display: none;
  }

  .menu-toggle {
    display: inline-flex;
  }

  .links-mobile {
    display: flex;
    flex-direction: column;
    padding: 8px 5vw 18px;
    gap: 2px;
    background: var(--nav-bg-solid);
    border-bottom: 1px solid var(--border-subtle);
  }

  .link-mobile {
    padding: 12px 14px;
    border-radius: 10px;
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--text-secondary);
    transition: color 0.2s ease, background 0.2s ease;
  }

  .link-mobile.active {
    color: var(--blue-accent);
    background: var(--bg-elevated);
    font-weight: 600;
  }
}

/* ---------- Transitions ---------- */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .indicator,
  .theme-icon {
    transition: none;
  }
}
</style>
