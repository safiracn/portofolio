<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { content } from '../content'
import { parseBold } from '../utils/richText'
import { t, tr } from '../i18n'

const paragraphs = computed(() => content.profile.about.map((p) => parseBold(tr(p))))

// Logo sekolah yang gagal dimuat diganti inisial
const logoError = ref({})
</script>

<template>
  <section id="about" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('about.title') }}</h2>

      <div class="about-grid">
        <div>
          <div class="story">
            <p v-for="(parts, i) in paragraphs" :key="i">
              <template v-for="(part, j) in parts" :key="j">
                <strong v-if="part.bold">{{ part.text }}</strong>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
          </div>

          <!-- fakta singkat dalam satu strip, dipisah garis tipis (bukan tiga kartu) -->
          <dl class="facts">
            <div v-for="f in content.profile.facts" :key="f.value" class="fact">
              <dt class="label"><AppIcon :name="f.icon" :size="14" /> {{ tr(f.label) }}</dt>
              <dd>{{ f.value }}</dd>
            </div>
          </dl>

          <!-- soft skill dan bahasa sebagai dua baris teks, tanpa kotak -->
          <dl class="extras">
            <div class="extra">
              <dt>{{ t('about.soft') }}</dt>
              <dd class="inline-list">
                <span v-for="s in content.softSkills" :key="s.en">{{ tr(s) }}</span>
              </dd>
            </div>
            <div class="extra">
              <dt>{{ t('about.languages') }}</dt>
              <dd class="inline-list">
                <span v-for="l in content.languages" :key="l.name.en">
                  {{ tr(l.name) }} <span class="level">({{ tr(l.level) }})</span>
                </span>
              </dd>
            </div>
          </dl>
        </div>

        <!-- Pendidikan sebagai route map: titik-titik perjalanan disambung garis putus-putus -->
        <aside class="edu card">
          <h3 class="sub edu-title">
            <AppIcon name="graduation" :size="18" />
            {{ t('about.education') }}
          </h3>

          <ol class="route">
            <li v-for="e in content.education" :key="e.school" class="stop" :class="{ current: e.current }">
              <div class="node">
                <img
                  v-if="e.logo && !logoError[e.school]"
                  :src="e.logo"
                  :alt="e.school"
                  @error="logoError[e.school] = true"
                />
                <span v-else>{{ e.initials }}</span>
              </div>
              <div class="stop-body">
                <p class="edu-period">
                  {{ tr(e.period) }}
                  <span v-if="e.current" class="ongoing">{{ t('about.ongoing') }}</span>
                </p>
                <h4 class="school">{{ e.school }}</h4>
                <p class="degree">{{ tr(e.degree) }}</p>
                <p class="edu-meta">
                  <span v-if="e.meta" class="chip">{{ tr(e.meta) }}</span>
                  <span class="label"><AppIcon name="mappin" :size="13" /> {{ e.location }}</span>
                </p>
              </div>
            </li>
          </ol>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 40px;
  align-items: start;
}

.story {
  display: grid;
  gap: 14px;
}

.story p {
  font-size: 1.02rem;
  line-height: 1.8;
}

.story strong {
  color: var(--text);
  font-weight: 700;
}

.facts dd,
.extras dd {
  margin: 0;
}

.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 28px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.fact {
  padding: 16px 18px;
}

.fact + .fact {
  border-left: 1px solid var(--border);
}

.fact dt {
  display: flex;
  align-items: center;
  gap: 6px;
}

.fact dd {
  margin-top: 4px;
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text);
}

.extras {
  display: grid;
  gap: 12px;
  margin-top: 24px;
}

.extra {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 16px;
  align-items: baseline;
}

.extra dt {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text);
}

.inline-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 0;
  font-size: 0.92rem;
  color: var(--text-2);
}

.level {
  color: var(--text-3);
}

/* titik pemisah di antara item */
.inline-list > span:not(:last-child)::after {
  content: '·';
  margin: 0 10px;
  color: var(--text-3);
}

.sub {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 1rem;
  font-weight: 700;
}

/* ---------- Pendidikan: route map ---------- */
.edu {
  padding: 24px;
}

.edu-title {
  margin-bottom: 20px;
  color: var(--accent);
}

.route {
  position: relative;
  display: grid;
  gap: 28px;
}

.stop {
  position: relative;
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 16px;
}

/* garis rute putus-putus dari titik ini ke titik berikutnya */
.stop:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 27px;
  top: 60px;
  bottom: -28px;
  border-left: 2px dashed var(--border-strong);
}

.stop.current:not(:last-child)::before {
  border-left-color: var(--accent);
}

.node {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  padding: 8px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  background: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--accent);
}

.node img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* posisi sekarang: cukup lingkar biru */
.stop.current .node {
  border-color: var(--accent);
}

.edu-period {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--accent);
}

.ongoing {
  padding: 1px 8px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 700;
}

.school {
  margin-top: 2px;
  font-size: 0.98rem;
  font-weight: 700;
}

.degree {
  font-size: 0.86rem;
}

.edu-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin-top: 8px;
}

.edu-meta .label {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

@media (max-width: 900px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .facts {
    grid-template-columns: 1fr;
  }

  .fact + .fact {
    border-left: none;
    border-top: 1px solid var(--border);
  }

  .extra {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
