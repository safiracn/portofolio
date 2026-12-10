<script setup>
import { ref, computed, reactive } from 'vue'
import AppIcon from './AppIcon.vue'
import { categories } from '../data/projects'
import { content } from '../content'
import { t, tr } from '../i18n'
import { openLightbox } from '../lightbox'

// ---------- Proyek magang: screenshot yang sedang dilihat per proyek ----------
const featuredProjects = computed(() => content.featuredProjects)
const projects = computed(() => content.projects)

// Proyek magang dikelompokkan per tempat magang (Pengalaman kerja > proyek yang dipilih di form
// Proyek magang). Yang tidak terkait tempat magang mana pun masuk grup umum di akhir.
const internGroups = computed(() => {
  const left = new Map(featuredProjects.value.map((p) => [p.id, p]))
  const groups = []
  for (const job of content.internships) {
    const list = (job.projects || []).map((id) => left.get(id)).filter(Boolean)
    list.forEach((p) => left.delete(p.id))
    if (list.length) groups.push({ key: job.company, company: job.company, logo: job.logo, projects: list })
  }
  if (left.size) groups.push({ key: '_rest', company: '', logo: '', projects: [...left.values()] })
  return groups
})
const shown = reactive({})
const shotIndex = (p) => shown[p.id] || 0
const currentShot = (p) => p.images[shotIndex(p)]
// Aplikasi HP: semua screenshot tampil sekaligus dalam bingkai HP (maks. 3)
const isMobile = (p) => p.category === 'mobile' || (p.images.length > 0 && p.images.every((img) => img.kind === 'mobile'))
const phones = (p) => p.images.slice(0, 3)
const preview = (p, k) => openLightbox(p.images, k, tr(p.title))

// ---------- Proyek lain: filter kategori ----------
const filters = computed(() => [
  { key: 'all', label: t('proj.all'), count: projects.value.length },
  ...Object.keys(categories)
    .filter((key) => projects.value.some((p) => p.category === key))
    .map((key) => ({ key, label: tr(categories[key]), count: projects.value.filter((p) => p.category === key).length }))
])
const activeFilter = ref('all')
const visibleProjects = computed(() =>
  activeFilter.value === 'all' ? projects.value : projects.value.filter((p) => p.category === activeFilter.value)
)
</script>

<template>
  <section id="projects" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('proj.title') }}</h2>

      <!-- ---------- Proyek magang ---------- -->
      <template v-for="(g, gi) in internGroups" :key="g.key">
      <div class="group-head" :class="{ next: gi > 0 }">
        <p v-if="g.company" class="group-kicker">{{ t('proj.internship') }}</p>
        <h3 class="group-title">
          <img v-if="g.logo" :src="g.logo" alt="" class="group-logo" />
          {{ g.company || t('proj.internship') }}
        </h3>
      </div>
      <div class="showcase">
        <article
          v-for="(p, i) in g.projects"
          :id="p.id"
          :key="p.id"
          class="show card"
          :class="{ flip: i % 2 === 1 }"
        >
          <div class="media">
            <!-- aplikasi HP: mockup beberapa layar di atas latar lembut -->
            <div v-if="isMobile(p) && p.images.length" class="stage" :class="'n' + phones(p).length">
              <button
                v-for="(img, k) in phones(p)"
                :key="img.src"
                class="device"
                :title="t('proj.open')"
                @click="preview(p, k)"
              >
                <img :src="img.src" :alt="tr(p.title) + ' ' + t('proj.shot') + ' ' + (k + 1)" loading="lazy" />
              </button>
            </div>

            <button
              v-else-if="p.images.length"
              class="main"
              :class="currentShot(p).kind"
              :title="t('proj.open')"
              @click="preview(p, shotIndex(p))"
            >
              <img :src="currentShot(p).src" :alt="tr(p.title) + ' ' + t('proj.shot') + ' ' + (shotIndex(p) + 1)" />
            </button>
            <div v-else class="main empty">
              <AppIcon name="phone" :size="30" />
              <span>{{ t('proj.noShots') }}</span>
            </div>

            <div v-if="!isMobile(p) && p.images.length > 1" class="thumbs">
              <button
                v-for="(img, k) in p.images"
                :key="img.src"
                class="thumb"
                :class="{ on: shotIndex(p) === k }"
                :aria-label="t('proj.shot') + ' ' + (k + 1)"
                :aria-pressed="shotIndex(p) === k"
                @click="shown[p.id] = k"
              >
                <img :src="img.src" alt="" loading="lazy" />
              </button>
            </div>
          </div>

          <div class="info">
            <p class="label">
              <span class="kind">
                <AppIcon :name="isMobile(p) ? 'phone' : 'layout'" :size="13" />
                {{ isMobile(p) ? t('proj.kindMobile') : t('proj.kindWeb') }}
              </span>
              {{ tr(p.client) }} · {{ tr(p.period) }}
            </p>
            <h4 class="show-title">{{ tr(p.title) }}</h4>
            <p class="summary">{{ tr(p.summary) }}</p>

            <ul class="points">
              <li v-for="pt in p.points" :key="pt.en">{{ tr(pt) }}</li>
            </ul>

            <div class="tags">
              <span v-for="s in p.stack" :key="s" class="chip">{{ s }}</span>
            </div>
          </div>
        </article>
      </div>

      </template>

      <!-- ---------- Proyek lain ---------- -->
      <template v-if="projects.length">
      <h3 class="group-title other-title" :class="{ first: !featuredProjects.length }">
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
        <article v-for="p in visibleProjects" :key="p.title" class="item card">
          <button
            class="item-img"
            :title="t('proj.open')"
            :disabled="!p.image"
            @click="openLightbox([{ src: p.image, kind: 'desktop' }], 0, tr(p.title))"
          >
            <img v-if="p.image" :src="p.image" :alt="tr(p.title)" loading="lazy" />
          </button>
          <div class="item-body">
            <p class="label">{{ tr(categories[p.category]) }}</p>
            <h4 class="item-title">{{ tr(p.title) }}</h4>
            <p class="item-desc">{{ tr(p.description) }}</p>
            <div class="tags">
              <span v-for="tool in p.tools" :key="tool" class="chip">{{ tool }}</span>
            </div>
            <div v-if="p.links.length" class="item-links">
              <a
                v-for="l in p.links"
                :key="l.href"
                class="item-link"
                :href="l.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                <AppIcon v-if="l.label === 'GitHub'" brand="github" :size="15" />
                <AppIcon v-else-if="l.label === 'Figma'" brand="figma" :size="15" />
                <AppIcon v-else name="external" :size="14" />
                {{ l.label }}
              </a>
            </div>
          </div>
        </article>
      </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.group-head {
  margin-bottom: 20px;
}

.group-head.next {
  margin-top: 48px;
}

.group-kicker {
  margin-bottom: 4px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent);
}

.group-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text);
}

.group-title :deep(svg) {
  color: var(--accent);
}

.group-logo {
  width: 30px;
  height: auto;
}

/* ---------- Showcase proyek magang ---------- */
.showcase {
  display: grid;
  gap: 24px;
}

.show {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 28px;
  padding: 18px;
}

/* baris genap: gambar di kanan, supaya halaman tidak monoton; kolom gambar tetap yang lebar */
.show.flip {
  grid-template-columns: 0.8fr 1.2fr;
}

.show.flip .media {
  order: 2;
}

.media {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.main {
  display: block;
  width: 100%;
  padding: 0;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  cursor: zoom-in;
}

.main img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

/* ---------- Mockup HP: bezel tipis seperti foto produk ---------- */
.stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 10px;
  border: 1px solid var(--border);
  background:
    radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--border-strong) 55%, transparent) 1px, transparent 0) 0 0 / 20px 20px,
    linear-gradient(160deg, var(--surface), var(--accent-soft));
}

/* cahaya lembut di belakang HP */
.stage::before {
  content: '';
  position: absolute;
  width: 75%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--accent) 14%, transparent), transparent 65%);
}

/* layar HP tanpa bingkai: kartu screenshot melayang dengan sudut membulat */
.device {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  height: 86%;
  aspect-ratio: 9 / 19.3;
  padding: 0;
  overflow: hidden;
  border: none;
  border-radius: 14px;
  background: var(--surface);
  box-shadow:
    0 0 0 1px var(--border),
    0 22px 40px -20px rgba(15, 27, 61, 0.4);
  cursor: pointer;
  transition: translate 0.25s ease, box-shadow 0.25s ease;
}

.device img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}

/* susunan bertingkat: dua layar = yang kedua lebih rendah; tiga layar = yang tengah naik */
.stage.n1 .device {
  height: 90%;
}

.stage.n2 .device:nth-child(1) {
  transform: translateY(-3%);
}

.stage.n2 .device:nth-child(2) {
  transform: translateY(6%);
}

.stage.n3 .device {
  height: 80%;
  transform: translateY(5%);
}

.stage.n3 .device:nth-child(2) {
  transform: translateY(-5%);
}

.stage .device:hover {
  translate: 0 -6px;
  box-shadow:
    0 0 0 1px var(--accent),
    0 26px 44px -20px rgba(15, 27, 61, 0.45);
}

.kind {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-right: 6px;
  padding: 1px 8px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
}

/* screenshot HP ditampilkan utuh di tengah */
.main.mobile img {
  object-fit: contain;
  object-position: center;
  padding: 12px 0;
}

.main.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--text-3);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: default;
}

.thumbs {
  display: flex;
  gap: 8px;
}

/* banyak screenshot: thumbnail menyusut agar tetap muat satu baris */
.thumb {
  flex: 0 1 76px;
  min-width: 0;
  height: 52px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 8px;
  background: var(--surface-2);
  opacity: 0.6;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

.thumb:hover {
  opacity: 1;
}

.thumb.on {
  border-color: var(--accent);
  opacity: 1;
}

.info {
  display: flex;
  flex-direction: column;
  padding: 6px 8px 6px 0;
}

.show.flip .info {
  padding: 6px 0 6px 8px;
}

.show-title {
  margin-top: 4px;
  font-size: 1.35rem;
  font-weight: 800;
}

.summary {
  margin-top: 8px;
  font-size: 0.95rem;
}

.points {
  display: grid;
  gap: 8px;
  margin: 16px 0 18px;
}

.points li {
  position: relative;
  padding-left: 26px;
  font-size: 0.9rem;
  color: var(--text-2);
}

.points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.2em;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center / 9px no-repeat,
    var(--accent);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}

/* ---------- Proyek lain ---------- */
.other-title {
  margin-top: 56px;
}

/* tanpa proyek magang, judul proyek lain langsung di bawah judul section */
.other-title.first {
  margin-top: 0;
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
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.filter span {
  color: var(--text-3);
  font-size: 0.76rem;
}

.filter:not(.on):hover {
  background: var(--surface-2);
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
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.item {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.item:hover {
  background: var(--surface-2);
}

.item-img {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
  background: var(--surface-2);
  cursor: zoom-in;
}

.item-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.item:hover .item-img img {
  transform: scale(1.04);
}

.item-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px 18px;
}

.item-title {
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.35;
}

.item-desc {
  font-size: 0.88rem;
  line-height: 1.65;
}

.item .tags {
  margin-top: 4px;
}

.item-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
}

.item-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.82rem;
  font-weight: 700;
  transition: background 0.2s ease, color 0.2s ease;
}

.item-link:hover {
  background: var(--accent);
  color: var(--on-accent);
}

@media (max-width: 900px) {
  .show,
  .show.flip {
    grid-template-columns: 1fr;
  }

  .show.flip .media {
    order: 0;
  }

  .info,
  .show.flip .info {
    padding: 0 4px 4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .device,
  .item-img img {
    transition: none;
  }
}
</style>
