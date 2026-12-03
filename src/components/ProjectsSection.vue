<script setup>
import { ref, computed, nextTick } from 'vue'
import AppIcon from './AppIcon.vue'
import { categories, featuredProjects, projects } from '../data/projects'
import { t, tr } from '../i18n'

// ---------- Filter project lain ----------
const filters = computed(() => [
  { key: 'all', label: t('proj.all'), count: projects.length },
  ...Object.keys(categories)
    .filter((key) => projects.some((p) => p.category === key))
    .map((key) => ({ key, label: tr(categories[key]), count: projects.filter((p) => p.category === key).length }))
])
const activeFilter = ref('all')
const visibleProjects = computed(() =>
  activeFilter.value === 'all' ? projects : projects.filter((p) => p.category === activeFilter.value)
)

// ---------- Dialog detail (proyek magang dan proyek lain) ----------
const dialogEl = ref(null)
const selected = ref(null)

// Satukan bentuk data supaya dialog cukup satu
function openFeatured(p) {
  open({
    title: p.title,
    meta: `${tr(p.client)} · ${tr(p.period)}`,
    text: p.summary,
    points: p.points,
    tags: p.stack,
    images: p.images,
    links: []
  })
}

function openOther(p) {
  open({
    title: p.title,
    meta: tr(categories[p.category]),
    text: p.description,
    points: [],
    tags: p.tools,
    images: p.image ? [{ src: p.image, kind: 'desktop' }] : [],
    links: p.links
  })
}

async function open(item) {
  selected.value = item
  await nextTick()
  dialogEl.value.showModal()
}

function close() {
  dialogEl.value.close()
}

function onDialogClick(e) {
  if (e.target === dialogEl.value) close()
}

const cover = (p) => p.images.find((img) => img.kind === 'desktop') || p.images[0]
</script>

<template>
  <section id="projects" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('proj.title') }}</h2>

      <!-- ---------- Proyek magang ---------- -->
      <div class="group-head">
        <h3 class="group-title">
          <AppIcon name="briefcase" :size="18" />
          {{ t('proj.internship') }}
        </h3>
        <p class="group-note">{{ t('proj.internshipNote') }}</p>
      </div>

      <div class="featured">
        <article v-for="p in featuredProjects" :id="p.id" :key="p.id" class="feat card">
          <button class="feat-cover" :aria-label="t('proj.details') + ': ' + tr(p.title)" @click="openFeatured(p)">
            <img v-if="p.images.length" :src="cover(p).src" :alt="tr(p.title)" loading="lazy" />
            <span v-else class="no-shot">
              <AppIcon name="phone" :size="28" />
              {{ t('proj.noShots') }}
            </span>
            <span v-if="p.images.length > 1" class="shot-count">+{{ p.images.length - 1 }}</span>
          </button>

          <div class="feat-body">
            <p class="label">{{ tr(p.client) }} · {{ tr(p.period) }}</p>
            <h4 class="feat-title">{{ tr(p.title) }}</h4>
            <p class="feat-summary">{{ tr(p.summary) }}</p>

            <ul class="points">
              <li v-for="pt in p.points" :key="pt.en">{{ tr(pt) }}</li>
            </ul>

            <div class="feat-foot">
              <div class="tags">
                <span v-for="s in p.stack" :key="s" class="chip">{{ s }}</span>
              </div>
              <button class="text-link more" @click="openFeatured(p)">
                {{ t('proj.details') }}
                <AppIcon name="arrowupright" :size="14" />
              </button>
            </div>
          </div>
        </article>
      </div>

      <!-- ---------- Proyek lain ---------- -->
      <h3 class="group-title other-title">
        <AppIcon name="code" :size="18" />
        {{ t('proj.other') }}
      </h3>

      <div class="filters" role="tablist">
        <button
          v-for="f in filters"
          :key="f.key"
          class="filter"
          :class="{ on: activeFilter === f.key }"
          role="tab"
          :aria-selected="activeFilter === f.key"
          @click="activeFilter = f.key"
        >
          {{ f.label }} <span>{{ f.count }}</span>
        </button>
      </div>

      <div class="grid">
        <button v-for="p in visibleProjects" :key="p.title" class="item card" @click="openOther(p)">
          <span class="item-img">
            <img v-if="p.image" :src="p.image" :alt="p.title" loading="lazy" />
          </span>
          <span class="item-body">
            <span class="label">{{ tr(categories[p.category]) }}</span>
            <span class="item-title">{{ p.title }}</span>
            <span class="item-desc">{{ tr(p.description) }}</span>
            <span class="tags">
              <span v-for="tool in p.tools" :key="tool" class="chip">{{ tool }}</span>
            </span>
          </span>
        </button>
      </div>
    </div>

    <dialog
      ref="dialogEl"
      class="dialog"
      :aria-label="selected ? tr(selected.title) : ''"
      @click="onDialogClick"
      @close="selected = null"
    >
      <div v-if="selected" class="dialog-box">
        <button class="dialog-close" :aria-label="t('proj.close')" @click="close">
          <AppIcon name="x" :size="18" />
        </button>

        <div v-if="selected.images.length" class="gallery" :class="{ single: selected.images.length === 1 }">
          <img
            v-for="img in selected.images"
            :key="img.src"
            :src="img.src"
            :alt="tr(selected.title)"
            :class="img.kind"
          />
        </div>

        <div class="dialog-body">
          <p class="label">{{ selected.meta }}</p>
          <h3 class="dialog-title">{{ tr(selected.title) }}</h3>
          <p class="dialog-text">{{ tr(selected.text) }}</p>
          <ul v-if="selected.points.length" class="points">
            <li v-for="pt in selected.points" :key="pt.en">{{ tr(pt) }}</li>
          </ul>
          <div class="tags dialog-tags">
            <span v-for="s in selected.tags" :key="s" class="chip">{{ s }}</span>
          </div>
          <div v-if="selected.links.length" class="dialog-links">
            <a
              v-for="(l, i) in selected.links"
              :key="l.href"
              class="btn"
              :class="{ 'btn-outline': i > 0 }"
              :href="l.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ l.label }}
              <AppIcon name="external" :size="15" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.group-head {
  margin-bottom: 20px;
}

.group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text);
}

.group-title :deep(svg) {
  color: var(--accent);
}

.group-note {
  margin-top: 6px;
  max-width: 640px;
  font-size: 0.92rem;
}

/* ---------- Kartu proyek magang ---------- */
.featured {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.feat {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.feat-cover {
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  padding: 0;
  border: none;
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
  overflow: hidden;
  cursor: zoom-in;
}

.feat-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
  transition: transform 0.4s ease;
}

.feat-cover:hover img {
  transform: scale(1.03);
}

.no-shot {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-3);
}

.shot-count {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 9px;
  border-radius: 6px;
  background: rgba(15, 27, 61, 0.75);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
}

.feat-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 20px 22px 22px;
}

.feat-title {
  margin-top: 4px;
  font-size: 1.2rem;
  font-weight: 800;
}

.feat-summary {
  margin-top: 8px;
  font-size: 0.92rem;
}

.points {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}

.points li {
  position: relative;
  padding-left: 18px;
  font-size: 0.88rem;
  color: var(--text-2);
}

.points li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.6em;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}

.feat-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 16px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: none;
  background: none;
  font-family: inherit;
  font-size: 0.86rem;
  cursor: pointer;
}

/* ---------- Proyek lain ---------- */
.other-title {
  margin-top: 56px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 20px;
}

.filter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.filter span {
  color: var(--text-3);
  font-size: 0.76rem;
}

.filter.on {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.filter.on span {
  color: var(--on-accent);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.item {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.item:hover {
  border-color: var(--accent);
  transform: translateY(-3px);
}

.item-img {
  display: block;
  aspect-ratio: 16 / 10;
  background: var(--surface-2);
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.item-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px 18px;
}

.item-title {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text);
}

.item-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.86rem;
  line-height: 1.6;
  color: var(--text-2);
}

/* ---------- Dialog ---------- */
.dialog {
  width: min(860px, calc(100vw - 24px));
  max-height: calc(100dvh - 40px);
  padding: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  overflow: auto;
}

.dialog::backdrop {
  background: rgba(8, 13, 28, 0.6);
}

.dialog-box {
  position: relative;
}

.dialog-close {
  position: sticky;
  top: 12px;
  float: right;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin: 12px 12px -52px 0;
  border: 1px solid var(--border);
  border-radius: 50%;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}

.dialog-close:hover {
  color: var(--accent);
  border-color: var(--accent);
}

/* Galeri: screenshot desktop selebar dialog, screenshot HP berdampingan */
.gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px;
  background: var(--surface-2);
}

.gallery img.desktop {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.gallery img.mobile {
  width: calc(50% - 6px);
  max-width: 280px;
  border-radius: 14px;
  border: 1px solid var(--border);
}

.gallery.single img {
  max-height: 60vh;
  object-fit: contain;
}

.dialog-body {
  padding: 22px 26px 26px;
}

.dialog-title {
  margin-top: 4px;
  font-size: 1.5rem;
  font-weight: 800;
}

.dialog-text {
  margin-top: 10px;
  line-height: 1.75;
}

.dialog-tags {
  margin-top: 16px;
}

.dialog-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

@media (max-width: 860px) {
  .featured {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .dialog-body {
    padding: 18px;
  }
}
</style>
