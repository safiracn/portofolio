<script setup>
import { ref, computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { content } from '../content'
import { t, tr } from '../i18n'
import { openLightbox } from '../lightbox'

// tab yang semua itemnya disembunyikan tidak ditampilkan
const tabs = computed(() =>
  [
    { key: 'organization', label: 'org.organization', items: content.organizations },
    { key: 'committee', label: 'org.committee', items: content.committees }
  ].filter((tab) => tab.items.length)
)

const chosenTab = ref('organization')
const activeTab = computed(() => (tabs.value.some((tab) => tab.key === chosenTab.value) ? chosenTab.value : tabs.value[0]?.key))
const showAll = ref(false)

// Daftar panjang diringkas dulu supaya halaman tidak terlalu panjang
const PREVIEW = 6

const current = computed(() => tabs.value.find((tab) => tab.key === activeTab.value)?.items || [])
const visible = computed(() => (showAll.value ? current.value : current.value.slice(0, PREVIEW)))

function selectTab(key) {
  chosenTab.value = key
  showAll.value = false
}
</script>

<template>
  <section id="organization" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('org.title') }}</h2>

      <div class="tabs" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab"
          :class="{ on: activeTab === tab.key }"
          role="tab"
          :aria-selected="activeTab === tab.key"
          @click="selectTab(tab.key)"
        >
          {{ t(tab.label) }} <span>{{ tab.items.length }}</span>
        </button>
      </div>

      <div class="grid">
        <article v-for="item in visible" :key="tr(item.name)" class="item card">
          <div class="photo">
            <img v-if="item.image" :src="item.image" :alt="tr(item.name)" loading="lazy" />
          </div>
          <div class="body">
            <h3 class="name">{{ tr(item.name) }}</h3>
            <p class="role">{{ tr(item.role) }}</p>
            <button
              v-if="item.certificate"
              type="button"
              class="cert"
              @click="openLightbox([{ src: item.certificate, kind: 'desktop' }], 0, tr(item.name))"
            >
              <AppIcon name="award" :size="15" />
              {{ t('exp.certificate') }}
            </button>
          </div>
        </article>
      </div>

      <div v-if="current.length > PREVIEW" class="more">
        <button class="btn btn-outline" :aria-expanded="showAll" @click="showAll = !showAll">
          {{ showAll ? t('org.showLess') : `${t('org.showAll')} (${current.length})` }}
          <AppIcon name="chevrondown" :size="16" :class="{ up: showAll }" class="chev" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tabs {
  display: inline-flex;
  gap: 4px;
  margin-bottom: 24px;
  padding: 4px;
  border-radius: 10px;
  background: var(--surface-2);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 18px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
}

.tab span {
  font-size: 0.76rem;
  color: var(--text-3);
}

.tab.on {
  background: var(--surface);
  color: var(--accent);
  box-shadow: 0 1px 3px rgba(15, 27, 61, 0.15);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.item {
  overflow: hidden;
}

.photo {
  aspect-ratio: 16 / 10;
  background: var(--surface-2);
  border-bottom: 1px solid var(--border);
}

.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.body {
  padding: 14px 16px 16px;
}

.name {
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.4;
}

.role {
  margin-top: 4px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--accent);
}

.cert {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 0;
  border: none;
  background: none;
  font-family: inherit;
  cursor: zoom-in;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-2);
}

.cert:hover {
  color: var(--accent);
}

.more {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.chev {
  transition: transform 0.25s ease;
}

.chev.up {
  transform: rotate(180deg);
}
</style>
