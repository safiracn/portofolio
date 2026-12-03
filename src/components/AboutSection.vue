<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { profile } from '../data/profile'
import { education } from '../data/education'
import { softSkills, languages } from '../data/skills'
import { parseBold } from '../utils/richText'
import { t, tr } from '../i18n'

const paragraphs = computed(() => profile.about.map((p) => parseBold(tr(p))))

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

          <ul class="facts">
            <li v-for="f in profile.facts" :key="f.value" class="fact card">
              <span class="fact-icon"><AppIcon :name="f.icon" :size="18" /></span>
              <span>
                <small class="label">{{ tr(f.label) }}</small>
                <strong>{{ f.value }}</strong>
              </span>
            </li>
          </ul>

          <div class="extras">
            <div>
              <h3 class="sub">{{ t('about.soft') }}</h3>
              <div class="tags">
                <span v-for="s in softSkills" :key="s.en" class="chip">{{ tr(s) }}</span>
              </div>
            </div>
            <div>
              <h3 class="sub">{{ t('about.languages') }}</h3>
              <ul class="langs">
                <li v-for="l in languages" :key="l.name.en">
                  <span>{{ tr(l.name) }}</span>
                  <span class="label">{{ tr(l.level) }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Pendidikan sebagai route map: titik-titik perjalanan disambung garis putus-putus -->
        <aside class="edu card">
          <h3 class="sub edu-title">
            <AppIcon name="graduation" :size="18" />
            {{ t('about.education') }}
          </h3>

          <ol class="route">
            <li v-for="e in education" :key="e.school" class="stop" :class="{ current: e.current }">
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

.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 28px;
}

.fact {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
}

.fact-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}

.fact small {
  display: block;
}

.fact strong {
  font-size: 0.86rem;
  line-height: 1.3;
}

.extras {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 28px;
  margin-top: 28px;
}

.sub {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 1rem;
  font-weight: 700;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags .chip {
  padding: 6px 12px;
  font-size: 0.82rem;
}

.langs {
  display: grid;
  gap: 8px;
}

.langs li {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border);
  font-weight: 600;
  font-size: 0.9rem;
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

/* posisi sekarang: lingkar biru dengan gelombang */
.stop.current .node {
  border-color: var(--accent);
}

.stop.current .node::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 50%;
  border: 2px solid var(--accent);
  animation: pulse 2.2s ease-out infinite;
}

@keyframes pulse {
  from {
    transform: scale(1);
    opacity: 0.6;
  }
  to {
    transform: scale(1.45);
    opacity: 0;
  }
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
  background: #dcfce7;
  color: #15803d;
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
  .facts,
  .extras {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stop.current .node::after {
    animation: none;
  }
}
</style>
