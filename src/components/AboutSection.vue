<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { profile } from '../data/profile'
import { education } from '../data/education'
import { softSkills, languages } from '../data/skills'
import { parseBold } from '../utils/richText'

const paragraphs = profile.about.map(parseBold)

// Logo sekolah yang gagal dimuat diganti inisial
const logoError = ref({})
</script>

<template>
  <section id="about" class="section about">
    <div class="section-inner">
      <SectionHeading index="01" eyebrow="About" title="A little about me" />

      <div class="about-grid">
        <div class="about-main">
          <div class="about-desc">
            <p v-for="(parts, i) in paragraphs" :key="i">
              <template v-for="(part, j) in parts" :key="j">
                <strong v-if="part.bold">{{ part.text }}</strong>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
          </div>

          <ul class="about-facts stagger">
            <li v-for="(f, i) in profile.facts" :key="f.label" v-spotlight class="fact" :style="{ '--i': i }">
              <span class="fact-icon"><AppIcon :name="f.icon" :size="18" /></span>
              <span class="fact-text">
                <small>{{ f.label }}</small>
                <strong>{{ f.value }}</strong>
              </span>
            </li>
          </ul>

          <div class="extras">
            <div class="extra">
              <h3 class="panel-title">Soft skills</h3>
              <div class="tag-cloud">
                <span v-for="s in softSkills" :key="s" class="tag">{{ s }}</span>
              </div>
            </div>

            <div class="extra">
              <h3 class="panel-title">Languages</h3>
              <ul class="lang-list">
                <li v-for="l in languages" :key="l.name" class="lang-row">
                  <span class="lang-name">{{ l.name }}</span>
                  <span class="lang-level">{{ l.level }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <aside class="panel edu">
          <h3 class="panel-title">
            <AppIcon name="graduation" :size="18" />
            Education
          </h3>

          <ol class="edu-list stagger">
            <li
              v-for="(item, i) in education"
              :key="item.school"
              class="edu-item"
              :class="{ current: item.current }"
              :style="{ '--i': i }"
            >
              <div class="edu-logo">
                <img
                  v-if="item.logo && !logoError[item.school]"
                  :src="item.logo"
                  :alt="item.school + ' logo'"
                  @error="logoError[item.school] = true"
                />
                <span v-else>{{ item.initials }}</span>
              </div>

              <div class="edu-body">
                <div class="edu-top">
                  <span class="period">{{ item.period }}</span>
                  <span v-if="item.current" class="badge-current">Ongoing</span>
                </div>
                <h4 class="school">{{ item.school }}</h4>
                <p class="degree">{{ item.degree }}</p>
                <div class="edu-meta">
                  <span v-if="item.meta" class="meta-pill">{{ item.meta }}</span>
                  <span class="meta-location">
                    <AppIcon name="mappin" :size="13" />
                    {{ item.location }}
                  </span>
                </div>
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
  grid-template-columns: 1.1fr 0.9fr;
  gap: 48px;
  align-items: start;
}

/* ---------- Intro ---------- */
.about-desc {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.about-desc p {
  font-size: 1rem;
  line-height: 1.85;
  color: var(--text-secondary);
}

.about-desc strong {
  font-weight: 700;
  color: var(--text-primary);
}

.about-facts {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.fact {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.fact-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
}

.fact-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
}

.fact-text small {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.fact-text strong {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary);
}

/* ---------- Soft skills + languages ---------- */
.extras {
  margin-top: 32px;
  padding-top: 28px;
  border-top: 1px solid var(--border-subtle);
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 28px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 14px;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  font-size: 0.82rem;
  font-weight: 500;
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: transform 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.tag:hover {
  transform: translateY(-2px);
  border-color: var(--blue-accent);
  color: var(--blue-accent);
}

.lang-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}

.lang-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.lang-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-primary);
}

.lang-level {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--blue-accent-soft);
}

/* ---------- Education ---------- */
.panel {
  padding: 26px;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-glow);
}

.edu .panel-title {
  color: var(--blue-accent);
  margin-bottom: 22px;
}

.edu-list {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 22px;
}

/* garis waktu yang menghubungkan logo */
.edu-list::before {
  content: '';
  position: absolute;
  left: 25px;
  top: 52px;
  bottom: 52px;
  width: 1.5px;
  background: linear-gradient(180deg, var(--blue-accent), var(--blue-dim));
}

.edu-item {
  position: relative;
  display: flex;
  gap: 16px;
}

.edu-logo {
  position: relative;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  padding: 6px;
  border-radius: 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.edu-item.current .edu-logo {
  border-color: var(--blue-accent);
  box-shadow: 0 0 0 4px rgba(47, 91, 234, 0.12);
}

.edu-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.edu-logo span {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--blue-accent);
}

.edu-top {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.period {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--blue-accent-soft);
}

.badge-current {
  font-size: 0.64rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--ok-bg);
  color: var(--ok-fg);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.school {
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.35;
}

.degree {
  margin-top: 2px;
  font-size: 0.84rem;
  line-height: 1.5;
}

.edu-meta {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.meta-pill {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--text-primary);
}

.meta-location {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.78rem;
  color: var(--text-muted);
}

@media (max-width: 960px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }
}

@media (max-width: 640px) {
  .about-facts,
  .extras {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 20px;
  }
}
</style>
