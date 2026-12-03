<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'
import { profile } from '../data/profile'

const props = defineProps({
  sections: { type: Array, required: true },
  active: { type: String, required: true }
})

const isOpen = ref(false)
const scrolled = ref(false)
// Tema awal sudah dipasang oleh script kecil di index.html (sebelum halaman tampil)
const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

// Latar lembut yang bergeser mengikuti link aktif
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
  isOpen.value = false
  if (id === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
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

function onKey(e) {
  if (e.key === 'Escape') isOpen.value = false
}

watch(() => props.active, () => nextTick(moveIndicator))

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', moveIndicator)
  window.addEventListener('keydown', onKey)
  nextTick(moveIndicator)
  // lebar link berubah setelah web font selesai dimuat
  if (document.fonts) document.fonts.ready.then(moveIndicator)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', moveIndicator)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <header class="nav" :class="{ scrolled: scrolled || isOpen }">
    <div class="bar">
      <a class="brand" href="#home" @click.prevent="scrollTo('home')">
        <span class="brand-mark" aria-hidden="true">{{ profile.firstName.charAt(0) }}</span>
        <span class="brand-name">{{ profile.firstName }}<span class="brand-dot">.</span></span>
      </a>

      <nav class="links" aria-label="Main">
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
          :aria-current="active === s.id ? 'true' : undefined"
          @click.prevent="scrollTo(s.id)"
        >
          {{ s.label }}
        </a>
      </nav>

      <div class="actions">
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

        <a class="cta" href="#contact" @click.prevent="scrollTo('contact')">
          Let's talk
          <AppIcon name="arrowupright" :size="15" />
        </a>

        <button
          class="icon-btn menu-toggle"
          :class="{ open: isOpen }"
          :aria-expanded="isOpen"
          aria-controls="mobile-menu"
          aria-label="Toggle menu"
          @click="isOpen = !isOpen"
        >
          <span class="burger" aria-hidden="true"><span></span><span></span></span>
        </button>
      </div>
    </div>

    <!-- Menu layar kecil -->
    <transition name="drop">
      <nav v-if="isOpen" id="mobile-menu" class="mobile-menu" aria-label="Main">
        <a
          v-for="(s, i) in sections"
          :key="s.id"
          :href="'#' + s.id"
          class="mobile-link"
          :class="{ active: active === s.id }"
          :style="{ '--i': i }"
          @click.prevent="scrollTo(s.id)"
        >
          {{ s.label }}
          <AppIcon name="arrowupright" :size="16" />
        </a>
        <a class="cta cta-block" href="#contact" @click.prevent="scrollTo('contact')">
          Let's talk
          <AppIcon name="arrowupright" :size="15" />
        </a>
      </nav>
    </transition>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 12px;
  left: 50%;
  z-index: 100;
  width: min(1160px, calc(100% - 32px));
  transform: translateX(-50%);
}

/* ---------- Bar ---------- */
.bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  height: 60px;
  padding: 0 8px 0 10px;
  border-radius: 999px;
  border: 1px solid transparent;
  transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, backdrop-filter 0.35s ease;
}

/* sesudah mulai scroll, bar jadi kaca buram yang mengambang */
.scrolled .bar {
  background: var(--nav-bg);
  border-color: var(--border-subtle);
  box-shadow: 0 18px 40px -24px rgba(15, 27, 61, 0.45);
  backdrop-filter: saturate(160%) blur(16px);
  -webkit-backdrop-filter: saturate(160%) blur(16px);
}

/* ---------- Brand ---------- */
.brand {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--blue-accent), var(--cyan-accent));
  color: #fff;
  font-weight: 800;
  font-size: 1.05rem;
  box-shadow: 0 8px 18px -8px rgba(47, 91, 234, 0.8);
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.brand:hover .brand-mark {
  transform: rotate(-12deg) scale(1.06);
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.brand-dot {
  color: var(--blue-accent);
}

/* ---------- Links ---------- */
.links {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
}

.indicator {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  opacity: 0;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), width 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
}

.indicator.visible {
  opacity: 1;
}

.link {
  position: relative;
  z-index: 1;
  padding: 9px 16px;
  border-radius: 999px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: color 0.25s ease;
}

.link:hover {
  color: var(--text-primary);
}

.link.active {
  color: var(--blue-accent);
}

/* ---------- Actions ---------- */
.actions {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  overflow: hidden;
  transition: background 0.2s ease, color 0.2s ease;
}

.icon-btn:hover {
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
}

.theme-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.25s ease, transform 0.4s ease;
}

/* tema terang: tampilkan bulan (ajak ke gelap); tema gelap: tampilkan matahari */
.theme-toggle.light .icon-sun,
.theme-toggle.dark .icon-moon {
  opacity: 0;
  transform: rotate(90deg) scale(0.5);
}

.cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  background: var(--text-primary);
  color: var(--bg-surface);
  font-size: 0.86rem;
  font-weight: 700;
  white-space: nowrap;
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}

.cta:hover {
  background: var(--blue-accent);
  color: var(--on-accent);
  transform: translateY(-1px);
  box-shadow: 0 10px 22px -10px var(--blue-accent);
}

.cta :deep(svg) {
  transition: transform 0.25s ease;
}

.cta:hover :deep(svg) {
  transform: rotate(45deg);
}

/* ---------- Hamburger ---------- */
.menu-toggle {
  display: none;
}

.burger {
  position: relative;
  width: 18px;
  height: 12px;
}

.burger span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition: transform 0.3s ease, top 0.3s ease;
}

.burger span:first-child {
  top: 1px;
}

.burger span:last-child {
  top: 9px;
}

.menu-toggle.open .burger span:first-child {
  top: 5px;
  transform: rotate(45deg);
}

.menu-toggle.open .burger span:last-child {
  top: 5px;
  transform: rotate(-45deg);
}

/* ---------- Mobile menu ---------- */
.mobile-menu {
  margin-top: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-radius: 24px;
  border: 1px solid var(--border-subtle);
  background: var(--nav-bg-solid);
  box-shadow: 0 24px 50px -24px rgba(15, 27, 61, 0.5);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.mobile-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-secondary);
  animation: link-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) backwards;
  animation-delay: calc(var(--i) * 40ms);
}

.mobile-link :deep(svg) {
  opacity: 0.4;
}

.mobile-link.active {
  background: var(--bg-elevated);
  color: var(--blue-accent);
}

.mobile-link.active :deep(svg) {
  opacity: 1;
}

.cta-block {
  justify-content: center;
  margin-top: 8px;
  height: 50px;
}

@keyframes link-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.2s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 960px) {
  .bar {
    grid-template-columns: 1fr auto;
  }

  .links,
  .actions > .cta {
    display: none;
  }

  .menu-toggle {
    display: inline-flex;
  }

  /* di HP bar selalu berlatar supaya tetap terbaca di atas konten */
  .bar {
    background: var(--nav-bg);
    border-color: var(--border-subtle);
    backdrop-filter: saturate(160%) blur(16px);
    -webkit-backdrop-filter: saturate(160%) blur(16px);
  }
}

@media (max-width: 480px) {
  .nav {
    top: 8px;
    width: calc(100% - 20px);
  }

  .bar {
    height: 56px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .indicator,
  .theme-icon,
  .brand-mark,
  .burger span,
  .mobile-link {
    transition: none;
    animation: none;
  }
}
</style>
