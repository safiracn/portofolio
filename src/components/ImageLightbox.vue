<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import AppIcon from './AppIcon.vue'
import { lightbox, closeLightbox, stepLightbox } from '../lightbox'
import { t } from '../i18n'

const dialog = ref(null)
const zoomed = ref(false)
const current = computed(() => lightbox.images[lightbox.index])
const many = computed(() => lightbox.images.length > 1)

// Satu-satunya tempat yang membuka/menutup dialog dan mengunci scroll halaman,
// jadi tidak bergantung pada event `close` bawaan browser.
watch(
  () => lightbox.open,
  async (open) => {
    await nextTick()
    const el = dialog.value
    if (open) {
      if (!el.open) el.showModal()
      document.documentElement.style.overflow = 'hidden'
    } else {
      if (el.open) el.close()
      zoomed.value = false
      document.documentElement.style.overflow = ''
    }
  }
)

watch(() => lightbox.index, () => (zoomed.value = false))

// klik di area gelap (bukan gambar / tombol) menutup popup
function onBackdrop(e) {
  if (e.target === e.currentTarget || e.target.classList.contains('stage')) closeLightbox()
}

function onKey(e) {
  if (e.key === 'ArrowRight') stepLightbox(1)
  else if (e.key === 'ArrowLeft') stepLightbox(-1)
}
</script>

<template>
  <dialog ref="dialog" class="lightbox" :aria-label="lightbox.title || t('proj.shot')" @cancel.prevent="closeLightbox" @click="onBackdrop" @keydown="onKey">
    <template v-if="current">
      <header class="bar">
        <p class="title">
          {{ lightbox.title }}
          <span v-if="many" class="count">{{ lightbox.index + 1 }} / {{ lightbox.images.length }}</span>
        </p>
        <button class="icon" :aria-label="t('lb.close')" @click="closeLightbox">
          <AppIcon name="x" :size="20" />
        </button>
      </header>

      <div class="stage" :class="{ zoomed }">
        <img
          :key="current.src"
          :src="current.src"
          :alt="lightbox.title"
          class="shot"
          :class="current.kind"
          :title="zoomed ? t('lb.zoomOut') : t('lb.zoomIn')"
          @click="zoomed = !zoomed"
        />
      </div>

      <template v-if="many">
        <button class="nav prev" :aria-label="t('lb.prev')" @click="stepLightbox(-1)">
          <AppIcon name="chevronup" :size="22" />
        </button>
        <button class="nav next" :aria-label="t('lb.next')" @click="stepLightbox(1)">
          <AppIcon name="chevronup" :size="22" />
        </button>
      </template>
    </template>
  </dialog>
</template>

<style scoped>
.lightbox {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: #fff;
}

.lightbox::backdrop {
  background: rgba(6, 10, 22, 0.86);
  backdrop-filter: blur(6px);
}

.lightbox[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  animation: fade 0.18s ease;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
}

.title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  color: #fff;
}

.count {
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.14);
  font-size: 0.8rem;
  font-weight: 600;
}

.icon,
.nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  cursor: pointer;
  transition: background 0.2s ease;
}

.icon {
  width: 40px;
  height: 40px;
}

.icon:hover,
.nav:hover {
  background: rgba(255, 255, 255, 0.24);
}

.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 0 72px 28px;
  overflow: hidden;
}

.shot {
  max-width: 100%;
  max-height: 100%;
  border-radius: 10px;
  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.7);
  cursor: zoom-in;
  animation: pop 0.22s ease;
}

/* screenshot HP: setinggi layar supaya terbaca */
.shot.mobile {
  height: 100%;
  border-radius: 22px;
}

/* diperbesar: ukuran asli gambar, digeser dengan scroll */
.stage.zoomed {
  display: block;
  overflow: auto;
  text-align: center;
}

.stage.zoomed .shot {
  width: auto;
  max-width: none;
  height: auto;
  max-height: none;
  cursor: zoom-out;
}

.nav {
  position: fixed;
  top: 50%;
  width: 48px;
  height: 48px;
  transform: translateY(-50%) rotate(-90deg);
}

.nav.prev {
  left: 14px;
}

.nav.next {
  right: 14px;
  transform: translateY(-50%) rotate(90deg);
}

@keyframes fade {
  from {
    opacity: 0;
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.96);
  }
}

@media (max-width: 640px) {
  .stage {
    padding: 0 12px 76px;
  }

  .nav {
    top: auto;
    bottom: 16px;
    transform: rotate(-90deg);
  }

  .nav.next {
    transform: rotate(90deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lightbox[open],
  .shot {
    animation: none;
  }
}
</style>
