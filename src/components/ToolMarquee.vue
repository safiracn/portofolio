<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { content } from '../content'
import { t } from '../i18n'

// Dua baris yang bergerak berlawanan arah
const rows = computed(() => {
  const tools = content.tools
  const half = Math.ceil(tools.length / 2)
  return [
    { items: tools.slice(0, half), reverse: false },
    { items: tools.slice(half), reverse: true }
  ].filter((r) => r.items.length)
})
</script>

<template>
  <section class="tools" :aria-label="t('tools.title')">
    <p class="title">{{ t('tools.title') }}</p>

    <div v-for="(row, r) in rows" :key="r" class="lane">
      <!-- daftar digandakan supaya geserannya bisa berulang tanpa putus;
           salinan kedua disembunyikan dari pembaca layar -->
      <div class="track" :class="{ reverse: row.reverse }">
        <ul v-for="copy in 2" :key="copy" class="group" :aria-hidden="copy === 2 ? 'true' : undefined">
          <li v-for="tool in row.items" :key="tool.label" class="item">
            <img v-if="tool.image" :src="tool.image" alt="" class="img" />
            <AppIcon v-else :brand="tool.brand" :size="24" />
            <span>{{ tool.label }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tools {
  padding: 32px 0 36px;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
}

.title {
  margin-bottom: 18px;
  text-align: center;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-2);
}

.lane {
  overflow: hidden;
  padding: 5px 0;
  -webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
}

.track {
  display: flex;
  width: max-content;
  animation: slide 45s linear infinite;
}

.track.reverse {
  animation-direction: reverse;
}

/* berhenti saat disorot supaya logonya bisa dibaca */
.tools:hover .track {
  animation-play-state: paused;
}

.group {
  display: flex;
  gap: 12px;
  padding-right: 12px;
}

.item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px 10px 12px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

@keyframes slide {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lane {
    -webkit-mask-image: none;
    mask-image: none;
  }

  .track {
    width: auto;
    animation: none;
    justify-content: center;
  }

  .group {
    flex-wrap: wrap;
    justify-content: center;
    padding: 0 var(--gutter);
  }

  .group[aria-hidden] {
    display: none;
  }
}
</style>
