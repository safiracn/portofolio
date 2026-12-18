<script setup>
import AppIcon from './AppIcon.vue'
import { content } from '../content'
import { t, tr } from '../i18n'
import { openLightbox } from '../lightbox'

const projectTitle = (id) => tr(content.featuredProjects.find((p) => p.id === id)?.title) || id

function go(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="experience" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('exp.title') }}</h2>

      <article v-for="job in content.internships" :key="job.company" class="job card">
        <header class="job-head">
          <span class="job-logo">
            <img v-if="job.logo" :src="job.logo" :alt="job.company + ' logo'" />
            <AppIcon v-else name="briefcase" :size="22" />
          </span>
          <div class="job-who">
            <h3>{{ tr(job.role) }}</h3>
            <p class="company">{{ job.company }}</p>
          </div>
          <div class="job-when">
            <span class="chip">{{ tr(job.period) }}</span>
            <span class="label"><AppIcon name="mappin" :size="14" /> {{ job.location }}</span>
          </div>
        </header>

        <p class="desc">{{ tr(job.description) }}</p>

        <ul class="points">
          <li v-for="h in job.highlights" :key="h.en">{{ tr(h) }}</li>
        </ul>

        <footer v-if="job.projects?.length || job.certificate" class="job-foot">
          <div v-if="job.projects?.length">
            <p class="label">{{ t('exp.projects') }}</p>
            <div class="project-links">
              <a v-for="id in job.projects" :key="id" class="project-link" :href="'#' + id" @click.prevent="go(id)">
                {{ projectTitle(id) }}
              </a>
            </div>
          </div>
          <button
            v-if="job.certificate"
            type="button"
            class="btn btn-outline"
            @click="openLightbox([{ src: job.certificate, kind: 'desktop' }], 0, job.company)"
          >
            <AppIcon name="award" :size="16" />
            {{ t('exp.certificate') }}
          </button>
        </footer>
      </article>
    </div>
  </section>
</template>

<style scoped>
.job {
  padding: 28px;
}

.job-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

/* logo perusahaan di kotak putih supaya terbaca juga di tema gelap */
.job-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  padding: 10px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: #fff;
  color: var(--accent);
}

.job-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.job-who {
  flex: 1;
  min-width: 200px;
}

.job-who h3 {
  font-size: 1.25rem;
  font-weight: 800;
}

.company {
  font-weight: 600;
  color: var(--accent);
}

.job-when {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.job-when .label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.desc {
  margin-top: 20px;
  font-size: 1rem;
  line-height: 1.75;
}

.points {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

/* tanda centang kecil di depan tiap poin */
.points li {
  position: relative;
  padding-left: 28px;
  color: var(--text-2);
}

.points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.25em;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center / 10px no-repeat,
    var(--accent);
}

.job-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.project-link {
  padding: 7px 14px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text);
  transition: border-color 0.2s ease, color 0.2s ease;
}

.project-link:hover {
  background: var(--surface-2);
  color: var(--accent);
}

@media (max-width: 640px) {
  .job {
    padding: 20px;
  }

  .job-when {
    align-items: flex-start;
    width: 100%;
    flex-direction: row;
    gap: 12px;
  }
}
</style>
