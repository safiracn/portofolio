<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'
import BrandMark from './BrandMark.vue'
import { lang, setLang, t } from '../i18n'
import { theme, toggleTheme } from '../theme'

const props = defineProps({
  sections: { type: Array, required: true },
  active: { type: String, required: true }
})

const isOpen = ref(false)
const scrolled = ref(false)

const currentLabel = computed(() => {
  const item = props.sections.find((s) => s.id === props.active)
  return item ? t(item.label) : t('nav.menu')
})

// Latar biru muda yang bergeser mengikuti menu aktif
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

// Tutup menu dulu dan tunggu layout diperbarui supaya posisi scroll tidak meleset
async function go(id) {
  isOpen.value = false
  await nextTick()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}


function onScroll() {
  scrolled.value = window.scrollY > 8
}

function onKey(e) {
  if (e.key === 'Escape') isOpen.value = false
}

// lebar menu berubah saat ganti menu aktif atau ganti bahasa
watch([() => props.active, lang], () => nextTick(moveIndicator))

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', moveIndicator)
  window.addEventListener('keydown', onKey)
  nextTick(moveIndicator)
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
    <div class="capsule">
      <a class="logo" href="#home" aria-label="Safira, kembali ke atas" @click.prevent="go('home')">
        <BrandMark :size="26" />
      </a>
      <span class="divider logo-divider" aria-hidden="true"></span>

      <nav class="links" :aria-label="t('nav.menu')">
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
          @click.prevent="go(s.id)"
        >
          {{ t(s.label) }}
        </a>
      </nav>

      <button
        class="menu-toggle"
        :aria-expanded="isOpen"
        aria-controls="mobile-menu"
        @click="isOpen = !isOpen"
      >
        <AppIcon :name="isOpen ? 'x' : 'menu'" :size="18" />
        {{ currentLabel }}
      </button>

      <span class="divider" aria-hidden="true"></span>

      <div class="lang" role="group" :aria-label="t('nav.language')">
        <button :class="{ on: lang === 'en' }" :aria-pressed="lang === 'en'" @click="setLang('en')">EN</button>
        <button :class="{ on: lang === 'id' }" :aria-pressed="lang === 'id'" @click="setLang('id')">ID</button>
      </div>

      <button
        class="icon-btn"
        :aria-label="theme === 'dark' ? t('nav.toLight') : t('nav.toDark')"
        :title="theme === 'dark' ? t('nav.toLight') : t('nav.toDark')"
        @click="toggleTheme"
      >
        <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="18" />
      </button>
    </div>

    <nav v-if="isOpen" id="mobile-menu" class="mobile-menu" :aria-label="t('nav.menu')">
      <a
        v-for="s in sections"
        :key="s.id"
        :href="'#' + s.id"
        class="mobile-link"
        :class="{ active: active === s.id }"
        @click.prevent="go(s.id)"
      >
        {{ t(s.label) }}
      </a>
    </nav>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 14px;
  left: 50%;
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: max-content;
  max-width: calc(100% - 24px);
  transform: translateX(-50%);
}

.capsule {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  transition: box-shadow 0.25s ease;
}

/* bayangan hanya setelah scroll, supaya navbar terpisah dari konten di bawahnya */
.scrolled .capsule {
  box-shadow: 0 10px 28px -16px rgba(15, 27, 61, 0.45);
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  transition: background 0.2s ease;
}

.logo:hover {
  background: var(--surface-2);
}

.links {
  position: relative;
  display: flex;
}

.indicator {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: 999px;
  background: var(--accent-soft);
  opacity: 0;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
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
  color: var(--text-2);
  white-space: nowrap;
  transition: color 0.2s ease;
}

.link.active {
  color: var(--accent);
}

/* hover: pill lembut di dalam link, tanpa garis tepi */
.link:not(.active):hover {
  background: var(--surface-2);
  color: var(--text);
}

.divider {
  width: 1px;
  height: 22px;
  margin: 0 4px;
  background: var(--border-strong);
}

/* Pemilih bahasa: dua tombol kecil berdampingan */
.lang {
  display: flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--surface-2);
}

.lang button {
  min-width: 36px;
  min-height: 32px;
  padding: 0 8px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--text-3);
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}

.lang button.on {
  background: var(--surface);
  color: var(--accent);
  box-shadow: 0 1px 3px rgba(15, 27, 61, 0.15);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--text-2);
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.icon-btn:hover {
  background: var(--surface-2);
  color: var(--accent);
}

.menu-toggle {
  display: none;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border: none;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.mobile-menu {
  margin-top: 8px;
  width: min(300px, calc(100vw - 24px));
  padding: 8px;
  border-radius: 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: 0 20px 40px -20px rgba(15, 27, 61, 0.45);
}

.mobile-link {
  display: block;
  padding: 12px 14px;
  border-radius: 10px;
  font-weight: 600;
  color: var(--text-2);
}

.mobile-link.active {
  background: var(--accent-soft);
  color: var(--accent);
}

@media (max-width: 820px) {
  .links {
    display: none;
  }

  .menu-toggle {
    display: inline-flex;
  }
}

@media (prefers-reduced-motion: reduce) {
  .indicator {
    transition: none;
  }
}
</style>
