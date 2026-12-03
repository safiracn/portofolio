<script setup>
import { ref, computed, nextTick } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { categories, projects } from '../data/projects'

// Tab filter: "All" + kategori yang benar-benar dipakai, urut sesuai `categories`
const filters = [
  { key: 'all', label: 'All' },
  ...Object.keys(categories)
    .filter((key) => projects.some((p) => p.category === key))
    .map((key) => ({ key, label: categories[key].label }))
]

const activeFilter = ref('all')

const visibleProjects = computed(() =>
  activeFilter.value === 'all'
    ? projects
    : projects.filter((p) => p.category === activeFilter.value)
)

function countFor(key) {
  return key === 'all' ? projects.length : projects.filter((p) => p.category === key).length
}

// Kartu hanya menampilkan beberapa tool; sisanya jadi "+n"
const MAX_TOOLS = 3

// Detail project dibuka di <dialog> bawaan browser (Esc, fokus, dan backdrop sudah ditangani)
const dialogEl = ref(null)
const selected = ref(null)

async function openProject(p) {
  selected.value = p
  await nextTick()
  dialogEl.value.showModal()
}

function closeProject() {
  dialogEl.value.close()
}

// Klik di area gelap di luar kotak dialog = tutup
function onDialogClick(e) {
  if (e.target === dialogEl.value) closeProject()
}
</script>

<template>
  <section id="projects" class="section projects">
    <div class="section-inner">
      <SectionHeading index="04" eyebrow="Projects" title="Things I've built" />

      <div class="filters" role="tablist" aria-label="Filter projects">
        <button
          v-for="f in filters"
          :key="f.key"
          class="filter-btn"
          :class="{ active: activeFilter === f.key }"
          role="tab"
          :aria-selected="activeFilter === f.key"
          @click="activeFilter = f.key"
        >
          {{ f.label }}
          <span class="filter-count">{{ countFor(f.key) }}</span>
        </button>
      </div>

      <TransitionGroup name="card" tag="div" class="projects-grid stagger">
        <article
          v-for="(p, i) in visibleProjects"
          :key="p.title"
          v-spotlight
          class="project-card"
          :style="{ '--i': i }"
        >
          <div class="project-image">
            <img v-if="p.image" :src="p.image" :alt="p.title" loading="lazy" />
            <div v-else class="image-placeholder">
              <span>Project Image</span>
            </div>
            <span class="category-badge" :class="'cat-' + p.category">
              {{ categories[p.category].label }}
            </span>
          </div>

          <div class="project-body">
            <h3 class="project-title">
              <!-- tombol ini membentang menutupi seluruh kartu (lihat .card-open::after) -->
              <button class="card-open" @click="openProject(p)">{{ p.title }}</button>
            </h3>

            <p class="project-desc">{{ p.description }}</p>

            <div class="card-footer">
              <div class="tool-tags">
                <span v-for="t in p.tools.slice(0, MAX_TOOLS)" :key="t" class="tool-tag">{{ t }}</span>
                <span v-if="p.tools.length > MAX_TOOLS" class="tool-tag more">
                  +{{ p.tools.length - MAX_TOOLS }}
                </span>
              </div>
              <span class="view-details" aria-hidden="true">
                Details <AppIcon name="arrowupright" :size="14" />
              </span>
            </div>
          </div>
        </article>
      </TransitionGroup>
    </div>

    <dialog
      ref="dialogEl"
      class="project-dialog"
      :aria-label="selected ? selected.title : 'Project details'"
      @click="onDialogClick"
      @close="selected = null"
    >
      <div v-if="selected" class="dialog-box">
        <button class="dialog-close" aria-label="Close" @click="closeProject">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>

        <div class="dialog-image">
          <img v-if="selected.image" :src="selected.image" :alt="selected.title" />
        </div>

        <div class="dialog-body">
          <span class="category-badge static" :class="'cat-' + selected.category">
            {{ categories[selected.category].label }}
          </span>
          <h3 class="dialog-title">{{ selected.title }}</h3>
          <p class="dialog-desc">{{ selected.description }}</p>

          <h4 class="dialog-label">Tools &amp; methods</h4>
          <div class="tool-tags">
            <span v-for="t in selected.tools" :key="t" class="tool-tag">{{ t }}</span>
          </div>

          <div v-if="selected.links.length" class="project-links">
            <a
              v-for="(l, i) in selected.links"
              :key="l.href"
              class="project-link"
              :class="{ primary: i === 0 }"
              :href="l.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ l.label }}
              <AppIcon name="external" :size="14" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
/* ---------- Filter tabs ---------- */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: -12px 0 32px;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.filter-btn:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
  transform: translateY(-1px);
}

.filter-btn.active {
  background: var(--blue-accent);
  border-color: var(--blue-accent);
  color: var(--on-accent);
  box-shadow: 0 10px 22px -12px rgba(47, 91, 234, 0.7);
}

.filter-count {
  min-width: 20px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
  font-size: 0.72rem;
  text-align: center;
}

.filter-btn.active .filter-count {
  background: rgba(255, 255, 255, 0.22);
  color: var(--on-accent);
}

/* ---------- Grid + card ---------- */
.projects-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.project-card {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(15, 27, 61, 0.04);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.project-card:hover {
  transform: translateY(-6px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-glow);
}

.project-image {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-elevated);
}

.project-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.project-card:hover .project-image img {
  transform: scale(1.06);
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px dashed var(--border-strong);
}

.image-placeholder span {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.category-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: var(--bg-surface);
  box-shadow: var(--shadow-soft);
}

.cat-data    { color: var(--cat-data); }
.cat-web     { color: var(--cat-web); }
.cat-mobile  { color: var(--cat-mobile); }
.cat-uiux    { color: var(--cat-uiux); }
.cat-desktop { color: var(--cat-desktop); }
.cat-pm      { color: var(--cat-pm); }

.category-badge::before {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 6px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: 1px;
}

.project-body {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.project-title {
  font-size: 1.08rem;
  letter-spacing: -0.01em;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 10px;
  transition: color 0.2s ease;
}

.project-card:hover .project-title {
  color: var(--blue-accent);
}

.card-open {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

/* bentangkan area klik tombol judul ke seluruh kartu */
.card-open::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
}

.card-open:focus-visible {
  outline: none;
}

.card-open:focus-visible::after {
  outline: 2px solid var(--blue-accent);
  outline-offset: 3px;
}

.project-desc {
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  margin-top: auto;
  padding-top: 18px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.view-details {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--blue-accent);
  transition: gap 0.2s ease;
}

.project-card:hover .view-details {
  gap: 8px;
}

.tool-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tool-tag {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.tool-tag.more {
  color: var(--blue-accent);
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border-subtle);
}

.project-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  color: var(--text-primary);
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.project-link:hover {
  border-color: var(--blue-accent);
  color: var(--blue-accent);
  transform: translateY(-2px);
}

.project-link.primary {
  background: var(--blue-accent);
  border-color: var(--blue-accent);
  color: var(--on-accent);
}

.project-link.primary:hover {
  filter: brightness(0.92);
  color: var(--on-accent);
}

/* ---------- Filter transition ----------
   Kartu yang masuk memakai animasi .stagger (style.css); di sini hanya keluar + geser. */
.card-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.card-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}

.card-leave-active {
  position: absolute;
  visibility: hidden;
}

.card-move {
  transition: transform 0.35s ease;
}

/* ---------- Detail dialog ---------- */
.project-dialog {
  width: min(760px, calc(100vw - 32px));
  max-height: calc(100dvh - 48px);
  padding: 0;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: 0 40px 80px -30px rgba(5, 12, 35, 0.55);
  overflow: auto;
}

.project-dialog[open] {
  animation: dialog-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.project-dialog::backdrop {
  background: rgba(7, 13, 28, 0.55);
  backdrop-filter: blur(6px);
}

.dialog-box {
  position: relative;
}

.dialog-close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  transition: transform 0.2s ease, color 0.2s ease;
}

.dialog-close:hover {
  color: var(--blue-accent);
  transform: rotate(90deg);
}

.dialog-image {
  display: flex;
  justify-content: center;
  background: var(--bg-elevated);
}

/* gambar tampil utuh (tidak terpotong), dibatasi tingginya supaya teks tetap terlihat */
.dialog-image img {
  width: 100%;
  max-height: 52vh;
  object-fit: contain;
}

.dialog-body {
  padding: 26px 32px 32px;
}

.category-badge.static {
  position: static;
  display: inline-block;
  box-shadow: none;
  background: var(--bg-elevated);
}

.dialog-title {
  margin: 14px 0 12px;
  font-size: clamp(1.25rem, 2.4vw, 1.6rem);
  font-weight: 800;
  line-height: 1.3;
}

.dialog-desc {
  font-size: 0.95rem;
  line-height: 1.8;
}

.dialog-label {
  margin: 24px 0 10px;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(24px) scale(0.97);
  }
}

@media (max-width: 640px) {
  .dialog-body {
    padding: 20px 20px 24px;
  }

  .filters {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-right: -6vw;
    padding-right: 6vw;
    padding-bottom: 4px;
    scrollbar-width: none;
  }

  .filters::-webkit-scrollbar {
    display: none;
  }

  .filter-btn {
    flex-shrink: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-card,
  .project-image img,
  .card-leave-active,
  .card-move {
    transition: none;
  }

  .project-dialog[open] {
    animation: none;
  }
}
</style>
