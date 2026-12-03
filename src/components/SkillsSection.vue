<script setup>
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { softSkills, hardSkills, languages } from '../data/skills'
</script>

<template>
  <section id="skills" class="section skills">
    <div class="section-inner">
      <SectionHeading index="03" eyebrow="Skills" title="What I bring to the table" />

      <div class="bento">
        <div class="panel panel-hard">
          <h3 class="panel-title">
            Tools &amp; Technologies
            <span class="panel-count">{{ hardSkills.length }}</span>
          </h3>
          <div class="skill-grid stagger">
            <div
              v-for="(s, i) in hardSkills"
              :key="s.label"
              v-spotlight
              class="skill-tile"
              :style="{ '--i': i }"
            >
              <img v-if="s.image" :src="s.image" alt="" class="skill-img" />
              <AppIcon v-else :brand="s.brand" :size="40" />
              <span class="skill-name">{{ s.label }}</span>
            </div>
          </div>
        </div>

        <div class="side">
          <div class="panel">
            <h3 class="panel-title">Soft Skills</h3>
            <div class="tag-cloud">
              <span v-for="s in softSkills" :key="s" class="tag">{{ s }}</span>
            </div>
          </div>

          <div class="panel">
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
    </div>
  </section>
</template>

<style scoped>
.bento {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 20px;
  align-items: stretch;
}

.side {
  display: grid;
  gap: 20px;
  align-content: start;
}

.panel {
  padding: 26px;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 1px 2px rgba(15, 27, 61, 0.04);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.panel-count {
  padding: 1px 9px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
  font-size: 0.72rem;
}

/* ---------- Hard skills ---------- */
.skill-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 1180px) {
  .skill-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.skill-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 10px 14px;
  border-radius: var(--radius-md);
  background: var(--bg-deep);
  border: 1px solid var(--border-subtle);
  transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease;
}

.skill-tile:hover {
  transform: translateY(-4px);
  border-color: var(--border-strong);
  background: var(--bg-surface);
}

.skill-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.skill-name {
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-align: center;
  line-height: 1.3;
}

/* ---------- Soft skills ---------- */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  font-size: 0.82rem;
  font-weight: 500;
  padding: 8px 15px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: transform 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.tag:hover {
  transform: translateY(-2px);
  border-color: var(--blue-accent);
  color: var(--blue-accent);
}

/* ---------- Languages ---------- */
.lang-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.lang-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
}

.lang-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
}

.lang-level {
  font-size: 0.74rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--blue-accent-soft);
}

@media (max-width: 900px) {
  .bento {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .panel {
    padding: 20px;
  }

  .skill-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
