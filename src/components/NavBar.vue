<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  sections: { type: Array, required: true },
  active: { type: String, required: true }
})

const isOpen = ref(false)
const scrolled = ref(false)
// Tema awal sudah dipasang oleh script kecil di index.html (sebelum halaman tampil)
const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

// Label tombol menu di HP mengikuti section yang sedang dibaca
const currentLabel = computed(() => props.sections.find((s) => s.id === props.active)?.label || 'Menu')

// Tutup menu dulu dan tunggu layout diperbarui; kalau tidak, tinggi panel menu HP
// yang hilang membuat posisi scroll meleset.
async function go(id) {
  isOpen.value = false
  await nextTick()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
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
  scrolled.value = window.scrollY > 8
}

function onKey(e) {
  if (e.key === 'Escape') isOpen.value = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <header class="nav" :class="{ scrolled: scrolled || isOpen }">
    <div class="bar wrap">
      <nav class="links" aria-label="Main">
        <a
          v-for="s in sections"
          :key="s.id"
          :href="'#' + s.id"
          class="nav-link"
          :class="{ active: active === s.id }"
          :aria-current="active === s.id ? 'true' : undefined"
          @click.prevent="go(s.id)"
        >
          {{ s.label }}
        </a>
      </nav>

      <button
        class="menu-toggle"
        :aria-expanded="isOpen"
        aria-controls="mobile-menu"
        @click="isOpen = !isOpen"
      >
        {{ isOpen ? 'Close' : currentLabel }}
      </button>

      <button
        class="theme-toggle"
        :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
        @click="toggleTheme"
      >
        {{ theme === 'dark' ? 'Light' : 'Dark' }}
      </button>
    </div>

    <nav v-if="isOpen" id="mobile-menu" class="mobile-menu" aria-label="Main">
      <a
        v-for="(s, i) in sections"
        :key="s.id"
        :href="'#' + s.id"
        class="mobile-link"
        :class="{ active: active === s.id }"
        @click.prevent="go(s.id)"
      >
        <span class="mobile-no">{{ String(i + 1).padStart(2, '0') }}</span>
        {{ s.label }}
      </a>
    </nav>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--paper);
  border-bottom: 1px solid transparent;
  transition: border-color 0.2s ease;
}

.nav.scrolled {
  border-bottom-color: var(--rule);
}

.bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--nav-height);
}

.links {
  grid-column: 2;
  display: flex;
  gap: 32px;
}

.nav-link {
  position: relative;
  padding: 8px 0;
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--ink-2);
  text-decoration: none;
  transition: color 0.2s ease;
}

.nav-link:hover,
.nav-link.active {
  color: var(--ink);
}

/* menu aktif: garis aksen di bawah teks */
.nav-link.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 2px;
  background: var(--accent);
}

.theme-toggle,
.menu-toggle {
  min-height: 44px;
  padding: 0 4px;
  border: none;
  background: none;
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
}

.theme-toggle {
  grid-column: 3;
  justify-self: end;
  text-decoration: underline;
  text-decoration-color: var(--rule);
  text-underline-offset: 4px;
}

.theme-toggle:hover,
.menu-toggle:hover {
  color: var(--accent);
}

.menu-toggle {
  display: none;
}

.mobile-menu {
  display: none;
}

@media (max-width: 760px) {
  .bar {
    grid-template-columns: 1fr auto;
  }

  .links {
    display: none;
  }

  .menu-toggle {
    display: block;
    justify-self: start;
    color: var(--ink);
    font-weight: 600;
  }

  .theme-toggle {
    grid-column: 2;
  }

  .mobile-menu {
    display: block;
    padding: 8px var(--gutter) 20px;
    border-bottom: 1px solid var(--rule);
    background: var(--paper);
  }

  .mobile-link {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 12px 0;
    border-top: 1px solid var(--rule);
    font-family: var(--font-serif);
    font-size: 1.5rem;
    color: var(--ink);
    text-decoration: none;
  }

  .mobile-no {
    width: 28px;
    font-style: italic;
    font-size: 1rem;
    color: var(--accent);
  }

  .mobile-link.active {
    color: var(--accent);
  }
}
</style>
