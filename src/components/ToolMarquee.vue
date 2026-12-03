<script setup>
import AppIcon from './AppIcon.vue'
import { hardSkills } from '../data/skills'
</script>

<template>
  <div class="marquee-wrap">
    <p class="marquee-label">Tools &amp; technologies I work with</p>
    <div class="marquee" aria-label="Tools I work with">
      <!-- daftar digandakan supaya geserannya bisa berulang tanpa putus;
           salinan kedua disembunyikan dari pembaca layar -->
      <div class="track">
        <ul v-for="copy in 2" :key="copy" class="group" :aria-hidden="copy === 2">
          <li v-for="s in hardSkills" :key="s.label" class="item">
            <img v-if="s.image" :src="s.image" alt="" class="item-img" />
            <AppIcon v-else :brand="s.brand" :size="26" />
            <span>{{ s.label }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee-wrap {
  padding: 26px 0 28px;
  border-block: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.marquee-label {
  margin-bottom: 16px;
  text-align: center;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.marquee {
  position: relative;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, black 10%, black 90%, transparent);
}

.track {
  display: flex;
  width: max-content;
  animation: scroll 40s linear infinite;
}

.marquee:hover .track {
  animation-play-state: paused;
}

.group {
  display: flex;
  gap: 14px;
  margin: 0;
  padding: 0 7px;
  list-style: none;
}

.item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 18px 9px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-deep);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
}

.item-img {
  width: 26px;
  height: 26px;
  object-fit: contain;
}

@keyframes scroll {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .track {
    animation: none;
    width: auto;
    flex-wrap: wrap;
    justify-content: center;
  }

  .group[aria-hidden='true'] {
    display: none;
  }

  .group {
    flex-wrap: wrap;
    justify-content: center;
    row-gap: 10px;
  }
}
</style>
