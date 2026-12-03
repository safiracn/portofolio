<script setup>
import { profile } from '../data/profile'
import { education } from '../data/education'
import { tools, softSkills, languages } from '../data/skills'
import { parseBold } from '../utils/richText'

const paragraphs = profile.about.map(parseBold)
</script>

<template>
  <section id="about" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">01</span>
        <h2 class="sec-title">About</h2>
      </header>

      <div class="about-grid">
        <div class="story">
          <p v-for="(parts, i) in paragraphs" :key="i" :class="{ lead: i === 0 }">
            <template v-for="(part, j) in parts" :key="j">
              <strong v-if="part.bold">{{ part.text }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>
        </div>

        <aside class="sheet">
          <dl class="facts">
            <div v-for="f in profile.facts" :key="f.label" class="fact">
              <dt class="label">{{ f.label }}</dt>
              <dd>{{ f.value }}</dd>
            </div>
          </dl>

          <div class="block">
            <h3 class="block-title">Education</h3>
            <ol class="edu">
              <li v-for="e in education" :key="e.school">
                <span class="label">{{ e.period }}</span>
                <strong>{{ e.school }}</strong>
                <span>{{ e.degree }}<template v-if="e.meta">, {{ e.meta }}</template></span>
              </li>
            </ol>
          </div>

          <div class="block">
            <h3 class="block-title">Tools</h3>
            <p class="inline-list">{{ tools.join(', ') }}</p>
          </div>

          <div class="block two">
            <div>
              <h3 class="block-title">Soft skills</h3>
              <p class="inline-list">{{ softSkills.join(', ') }}</p>
            </div>
            <div>
              <h3 class="block-title">Languages</h3>
              <p v-for="l in languages" :key="l.name" class="inline-list">{{ l.name }}, {{ l.level.toLowerCase() }}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 72px;
}

.story {
  display: grid;
  align-content: start;
  gap: 20px;
  max-width: 620px;
}

.story p {
  font-size: 1.05rem;
  line-height: 1.8;
}

/* paragraf pertama dibaca seperti pembuka artikel */
.story .lead {
  font-family: var(--font-serif);
  font-size: clamp(1.35rem, 2.4vw, 1.7rem);
  line-height: 1.45;
  color: var(--ink);
}

.story strong {
  font-weight: 600;
  color: var(--ink);
}

.story .lead strong {
  font-weight: 500;
  font-style: italic;
}

.sheet {
  border-top: 1px solid var(--rule);
}

.facts {
  margin: 0;
}

.fact {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--rule);
}

.fact dd {
  margin: 0;
  font-weight: 500;
}

.block {
  padding: 22px 0;
  border-bottom: 1px solid var(--rule);
}

.block.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.block-title {
  margin-bottom: 10px;
  font-size: 1.15rem;
}

.edu {
  display: grid;
  gap: 16px;
  list-style: none;
}

.edu li {
  display: grid;
  gap: 2px;
}

.edu strong {
  font-weight: 600;
  line-height: 1.4;
}

.edu li > span:last-child {
  font-size: 0.92rem;
  color: var(--ink-2);
}

.inline-list {
  font-size: 0.95rem;
}

@media (max-width: 900px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }
}

@media (max-width: 420px) {
  .block.two {
    grid-template-columns: 1fr;
  }
}
</style>
