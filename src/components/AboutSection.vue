<script setup>
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { profile } from '../data/profile'
import { education } from '../data/education'
import { tools, softSkills, languages } from '../data/skills'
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

        <aside class="edu card">
          <h3 class="sub edu-title">
            <AppIcon name="graduation" :size="18" />
            {{ t('about.education') }}
          </h3>
          <ol class="edu-list">
            <li v-for="e in education" :key="e.school" class="edu-item">
              <div class="edu-logo">
                <img
                  v-if="e.logo && !logoError[e.school]"
                  :src="e.logo"
                  :alt="e.school"
                  @error="logoError[e.school] = true"
                />
                <span v-else>{{ e.initials }}</span>
              </div>
              <div>
                <p class="edu-period">
                  {{ tr(e.period) }}
                  <span v-if="e.current" class="ongoing">{{ t('about.ongoing') }}</span>
                </p>
                <h4 class="school">{{ e.school }}</h4>
                <p class="degree">{{ tr(e.degree) }}</p>
                <p class="edu-meta">
                  <span v-if="e.meta" class="chip">{{ tr(e.meta) }}</span>
                  <span class="label">{{ e.location }}</span>
                </p>
              </div>
            </li>
          </ol>
        </aside>
      </div>

      <h3 class="sub tools-title">{{ t('about.tools') }}</h3>
      <ul class="tools">
        <li v-for="tool in tools" :key="tool.label" class="tool card">
          <img v-if="tool.image" :src="tool.image" alt="" class="tool-img" />
          <AppIcon v-else :brand="tool.brand" :size="34" />
          <span>{{ tool.label }}</span>
        </li>
      </ul>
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

/* ---------- Pendidikan ---------- */
.edu {
  padding: 24px;
}

.edu-title {
  color: var(--accent);
}

.edu-list {
  display: grid;
  gap: 22px;
}

.edu-item {
  display: flex;
  gap: 14px;
}

.edu-logo {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--accent);
}

.edu-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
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

/* ---------- Tools ---------- */
.tools-title {
  margin-top: 48px;
}

.tools {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 12px;
}

.tool {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 8px 12px;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-2);
  text-align: center;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.tool:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.tool-img {
  width: 34px;
  height: 34px;
  object-fit: contain;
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

  .tools {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
