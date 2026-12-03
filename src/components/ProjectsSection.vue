<script setup>
import { ref, nextTick } from 'vue'
import { categories, featuredProjects, projects } from '../data/projects'

// Detail project lain dibuka di <dialog> bawaan browser (Esc, fokus, dan backdrop sudah ditangani)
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

function onDialogClick(e) {
  if (e.target === dialogEl.value) closeProject()
}

const no = (i) => String(i + 1).padStart(2, '0')
</script>

<template>
  <section id="work" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">03</span>
        <h2 class="sec-title">Selected work</h2>
        <p class="sec-lede">
          Client systems from my internship come first. Screenshots are taken from the running apps, with client
          figures and customer names blurred.
        </p>
      </header>

      <!-- ---------- Studi kasus magang ---------- -->
      <article v-for="(p, i) in featuredProjects" :id="p.id" :key="p.id" class="case">
        <header class="case-head">
          <span class="case-no">{{ no(i) }}</span>
          <div>
            <h3 class="case-title">{{ p.title }}</h3>
            <p class="case-meta">{{ p.client }} <span aria-hidden="true">/</span> {{ p.period }} <span aria-hidden="true">/</span> {{ p.role }}</p>
          </div>
        </header>

        <div v-if="p.images.length" class="case-media">
          <figure v-for="img in p.images" :key="img.src" class="shot" :class="img.kind">
            <img :src="img.src" :alt="img.alt" loading="lazy" />
            <figcaption v-if="img.caption">{{ img.caption }}</figcaption>
          </figure>
        </div>

        <div class="case-body">
          <div>
            <p class="case-summary">{{ p.summary }}</p>
            <p class="case-stack"><span class="label">Stack</span>{{ p.stack.join(', ') }}</p>
          </div>
          <div>
            <h4 class="label">What I did</h4>
            <ul class="case-points">
              <li v-for="c in p.contributions" :key="c">{{ c }}</li>
            </ul>
          </div>
        </div>
      </article>

      <!-- ---------- Project lain: indeks ---------- -->
      <div class="index">
        <h3 class="index-title">Other projects</h3>
        <ol class="index-list">
          <li v-for="(p, i) in projects" :key="p.title">
            <button class="row" @click="openProject(p)">
              <span class="row-no">{{ no(i) }}</span>
              <span class="row-title">{{ p.title }}</span>
              <span class="row-cat">{{ categories[p.category].label }}</span>
              <span class="row-tools">{{ p.tools.join(', ') }}</span>
            </button>
          </li>
        </ol>
      </div>
    </div>

    <dialog
      ref="dialogEl"
      class="project-dialog"
      :aria-label="selected ? selected.title : 'Project details'"
      @click="onDialogClick"
      @close="selected = null"
    >
      <div v-if="selected" class="dialog-box">
        <button class="dialog-close" @click="closeProject">Close</button>
        <img v-if="selected.image" class="dialog-image" :src="selected.image" :alt="selected.title" />
        <div class="dialog-body">
          <p class="label">{{ categories[selected.category].label }}</p>
          <h3 class="dialog-title">{{ selected.title }}</h3>
          <p class="dialog-desc">{{ selected.description }}</p>
          <p class="case-stack"><span class="label">Tools</span>{{ selected.tools.join(', ') }}</p>
          <ul v-if="selected.links.length" class="dialog-links">
            <li v-for="l in selected.links" :key="l.href">
              <a class="link" :href="l.href" target="_blank" rel="noopener noreferrer">{{ l.label }}</a>
            </li>
          </ul>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
/* ---------- Studi kasus ---------- */
.case {
  padding: 40px 0 72px;
  border-top: 1px solid var(--rule);
}

.case:first-of-type {
  border-top: none;
  padding-top: 0;
}

.case-head {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 16px;
  align-items: baseline;
}

.case-no {
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.25rem;
  color: var(--accent);
}

.case-title {
  font-size: clamp(1.8rem, 3.6vw, 2.6rem);
}

.case-meta {
  margin-top: 8px;
  font-size: 0.92rem;
  color: var(--ink-3);
}

.case-meta span {
  margin: 0 6px;
}

/* Screenshot desktop melebar, screenshot HP sempit di sampingnya */
.case-media {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 24px;
  margin: 36px 0 0 80px;
}

.shot {
  margin: 0;
}

.shot.desktop {
  flex: 1 1 480px;
}

.shot.mobile {
  flex: 0 0 190px;
}

.shot img {
  width: 100%;
  height: auto;
  border: 1px solid var(--rule);
  background: var(--paper-2);
}

/* rasio dikunci (sesuai ukuran screenshot) supaya ruangnya sudah ada sebelum gambar lazy dimuat;
   tanpa ini halaman memanjang saat scroll dan lompatan menu meleset */
.shot.desktop img {
  aspect-ratio: 16 / 10;
}

.shot.mobile img {
  aspect-ratio: 390 / 844;
  border-radius: 18px;
}

.shot figcaption {
  margin-top: 8px;
  font-size: 0.82rem;
  color: var(--ink-3);
}

.case-body {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 48px;
  margin: 36px 0 0 80px;
}

.case-summary {
  font-size: 1.05rem;
  line-height: 1.8;
  color: var(--ink);
}

.case-stack {
  margin-top: 20px;
  font-size: 0.92rem;
}

.case-stack .label {
  margin-bottom: 2px;
}

.case-points {
  display: grid;
  gap: 10px;
  margin-top: 10px;
  list-style: none;
}

.case-points li {
  position: relative;
  padding-left: 24px;
  font-size: 0.95rem;
  color: var(--ink-2);
}

.case-points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.8em;
  width: 12px;
  height: 1.5px;
  background: var(--accent);
}

/* ---------- Indeks project lain ---------- */
.index {
  margin-top: 24px;
  padding-top: 32px;
  border-top: 1px solid var(--ink);
}

.index-title {
  margin-bottom: 20px;
  font-size: 1.6rem;
}

.index-list {
  list-style: none;
  border-top: 1px solid var(--rule);
}

.index-list li {
  border-bottom: 1px solid var(--rule);
}

.row {
  display: grid;
  grid-template-columns: 48px 1.6fr 0.8fr 1fr;
  gap: 16px;
  align-items: baseline;
  width: 100%;
  min-height: 56px;
  padding: 16px 8px;
  border: none;
  background: none;
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.95rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.row:hover {
  background: var(--paper-2);
}

.row-no {
  font-family: var(--font-serif);
  font-style: italic;
  color: var(--accent);
}

.row-title {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  line-height: 1.3;
}

.row:hover .row-title {
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-underline-offset: 4px;
}

.row-cat,
.row-tools {
  font-size: 0.86rem;
  color: var(--ink-3);
}

/* ---------- Dialog ---------- */
.project-dialog {
  width: min(760px, calc(100vw - 32px));
  max-height: calc(100dvh - 48px);
  padding: 0;
  border: 1px solid var(--rule);
  border-radius: 6px;
  background: var(--paper);
  color: var(--ink);
  overflow: auto;
}

.project-dialog::backdrop {
  background: rgba(10, 11, 14, 0.6);
}

.dialog-box {
  position: relative;
}

.dialog-close {
  position: absolute;
  top: 12px;
  right: 12px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--ink);
  border-radius: 4px;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.dialog-close:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.dialog-image {
  width: 100%;
  max-height: 52vh;
  object-fit: contain;
  background: var(--paper-2);
  border-bottom: 1px solid var(--rule);
}

.dialog-body {
  padding: 24px 28px 28px;
}

.dialog-title {
  margin: 6px 0 12px;
  font-size: 1.8rem;
}

.dialog-desc {
  line-height: 1.8;
}

.dialog-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 20px;
  list-style: none;
  font-weight: 600;
}

@media (max-width: 860px) {
  .case-head {
    grid-template-columns: 40px 1fr;
  }

  .case-media,
  .case-body {
    margin-left: 0;
  }

  .case-body {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .shot.mobile {
    flex: 1 1 140px;
    max-width: 200px;
  }

  .row {
    grid-template-columns: 36px 1fr;
    gap: 4px 12px;
  }

  .row-cat,
  .row-tools {
    grid-column: 2;
  }
}
</style>
