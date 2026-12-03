<script setup>
import { internships } from '../data/experience'
import { featuredProjects } from '../data/projects'

// Judul project dari id yang tercatat di data magang
const projectTitle = (id) => featuredProjects.find((p) => p.id === id)?.title || id
</script>

<template>
  <section id="experience" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">02</span>
        <h2 class="sec-title">Experience</h2>
      </header>

      <article v-for="job in internships" :key="job.company" class="job">
        <div class="job-meta">
          <p class="label">{{ job.period }}</p>
          <h3 class="job-company">{{ job.company }}</h3>
          <p class="job-role">{{ job.role }}</p>
          <p class="job-place">{{ job.location }}</p>
          <a v-if="job.certificate" class="link cert" :href="job.certificate" target="_blank" rel="noopener noreferrer">
            View certificate
          </a>
        </div>

        <div class="job-body">
          <p class="job-desc">{{ job.description }}</p>

          <ul class="job-points">
            <li v-for="h in job.highlights" :key="h">{{ h }}</li>
          </ul>

          <div v-if="job.projects?.length" class="job-projects">
            <h4 class="label">Projects from this internship</h4>
            <ol>
              <li v-for="(id, i) in job.projects" :key="id">
                <span class="pno">{{ String(i + 1).padStart(2, '0') }}</span>
                <a class="link" :href="'#' + id">{{ projectTitle(id) }}</a>
              </li>
            </ol>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.job {
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 72px;
}

.job-company {
  margin-top: 10px;
  font-size: clamp(1.7rem, 3.2vw, 2.3rem);
}

.job-role {
  margin-top: 10px;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--ink);
}

.job-place {
  margin-top: 2px;
}

.cert {
  display: inline-block;
  margin-top: 18px;
  font-weight: 600;
}

.job-desc {
  font-size: 1.08rem;
  line-height: 1.8;
  color: var(--ink);
}

.job-points {
  display: grid;
  gap: 12px;
  margin-top: 24px;
  list-style: none;
}

/* poin ditandai garis pendek, bukan ikon */
.job-points li {
  position: relative;
  padding-left: 28px;
  color: var(--ink-2);
}

.job-points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.8em;
  width: 14px;
  height: 1.5px;
  background: var(--accent);
}

.job-projects {
  margin-top: 36px;
  padding-top: 20px;
  border-top: 1px solid var(--rule);
}

.job-projects ol {
  display: grid;
  gap: 10px;
  margin-top: 12px;
  list-style: none;
}

.job-projects li {
  display: flex;
  gap: 16px;
  align-items: baseline;
}

.pno {
  width: 24px;
  font-family: var(--font-serif);
  font-style: italic;
  color: var(--accent);
}

@media (max-width: 860px) {
  .job {
    grid-template-columns: 1fr;
    gap: 32px;
  }
}
</style>
