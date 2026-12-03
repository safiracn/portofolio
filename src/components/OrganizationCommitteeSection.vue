<script setup>
import { ref, computed } from 'vue'
import SectionHeading from './SectionHeading.vue'
import { organizations, committees } from '../data/experience'

const tabs = [
  { key: 'organization', label: 'Organization', items: organizations },
  { key: 'committee', label: 'Committee', items: committees }
]

const activeTab = ref('organization')
const showAll = ref(false)

// Daftar panjang diringkas dulu supaya halaman tidak terlalu panjang
const PREVIEW = 6

const current = computed(() => tabs.find((t) => t.key === activeTab.value).items)
const visible = computed(() => (showAll.value ? current.value : current.value.slice(0, PREVIEW)))

function selectTab(key) {
  activeTab.value = key
  showAll.value = false
}
</script>

<template>
  <section id="organization" class="section org-committee">
    <div class="section-inner">
      <SectionHeading index="06" eyebrow="Organization & Committee" title="Beyond the classroom" />

      <div class="tab-switch" role="tablist" aria-label="Experience type">
        <button
          v-for="t in tabs"
          :key="t.key"
          class="tab-btn"
          :class="{ active: activeTab === t.key }"
          role="tab"
          :aria-selected="activeTab === t.key"
          @click="selectTab(t.key)"
        >
          {{ t.label }}
          <span class="tab-count">{{ t.items.length }}</span>
        </button>
      </div>

      <!-- :key membuat kartu dibuat ulang saat ganti tab, jadi animasi .stagger diputar lagi -->
      <div :key="activeTab" class="card-grid stagger">
        <article
          v-for="(item, i) in visible"
          :key="item.name"
          v-spotlight
          class="oc-card"
          :style="{ '--i': i % PREVIEW }"
        >
          <div class="photo-frame">
            <img v-if="item.image" :src="item.image" :alt="item.name" loading="lazy" />
            <div v-else class="photo-placeholder"><span>Photo</span></div>
          </div>
          <div class="oc-body">
            <h3 class="oc-name">{{ item.name }}</h3>
            <p class="oc-role">{{ item.role }}</p>
          </div>
        </article>
      </div>

      <div v-if="current.length > PREVIEW" class="more-wrap">
        <button class="more-btn" :aria-expanded="showAll" @click="showAll = !showAll">
          {{ showAll ? 'Show less' : `Show all ${current.length}` }}
          <svg
            class="more-chevron"
            :class="{ up: showAll }"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tab-switch {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 999px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  margin-bottom: 32px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-secondary);
  background: transparent;
  border: none;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
  font-family: inherit;
}

.tab-btn:hover {
  color: var(--text-primary);
}

.tab-btn.active {
  background: var(--blue-accent);
  color: var(--on-accent);
}

.tab-count {
  min-width: 20px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
  font-size: 0.72rem;
  text-align: center;
}

.tab-btn.active .tab-count {
  background: rgba(255, 255, 255, 0.22);
  color: var(--on-accent);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.oc-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.oc-card:hover {
  transform: translateY(-5px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-glow);
}

.photo-frame {
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-elevated);
}

.photo-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.oc-card:hover .photo-frame img {
  transform: scale(1.06);
}

.photo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px dashed var(--border-strong);
}

.photo-placeholder span {
  font-size: 0.74rem;
  color: var(--text-muted);
}

.oc-body {
  padding: 18px 20px 20px;
}

.oc-name {
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 6px;
}

.oc-role {
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--blue-accent-soft);
  font-weight: 500;
}

.more-wrap {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.more-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.more-btn:hover {
  border-color: var(--blue-accent);
  color: var(--blue-accent);
  transform: translateY(-2px);
}

.more-chevron {
  transition: transform 0.3s ease;
}

.more-chevron.up {
  transform: rotate(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .oc-card,
  .photo-frame img,
  .more-chevron {
    transition: none;
  }
}
</style>
