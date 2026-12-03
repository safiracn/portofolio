<script setup>
import AppIcon from './AppIcon.vue'
import { profile, socials } from '../data/profile'
import { featuredProjects, projects } from '../data/projects'
import { organizations, committees } from '../data/experience'
import { t, tr } from '../i18n'

// Angka dihitung dari data, jadi ikut bertambah saat ada project / kegiatan baru
const stats = [
  { value: featuredProjects.length + projects.length, label: 'hero.projects', href: 'projects', icon: 'code' },
  { value: organizations.length + committees.length, label: 'hero.experiences', href: 'organization', icon: 'users' }
]

function go(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="home" class="hero">
    <div class="wrap hero-grid">
      <div class="hero-text">
        <p class="hello">{{ t('hero.hello') }}</p>
        <h1 class="name">
          {{ profile.firstName }} <span>{{ profile.lastName }}</span>
        </h1>
        <p class="role">{{ tr(profile.role) }}</p>
        <p class="tagline">{{ tr(profile.tagline) }}</p>

        <div class="actions">
          <a class="btn" :href="profile.cv" download>
            <AppIcon name="download" :size="18" />
            {{ t('hero.cv') }}
          </a>
          <div class="socials">
            <a
              v-for="s in socials"
              :key="s.label"
              class="social"
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="s.label"
              :title="s.label"
            >
              <img v-if="s.image" :src="s.image" alt="" />
              <AppIcon v-else :brand="s.brand" :size="26" />
            </a>
          </div>
        </div>

        <div class="stats">
          <a
            v-for="s in stats"
            :key="s.label"
            class="stat card"
            :href="'#' + s.href"
            @click.prevent="go(s.href)"
          >
            <span class="stat-icon"><AppIcon :name="s.icon" :size="20" /></span>
            <span>
              <strong>{{ s.value }}</strong>
              <small>{{ t(s.label) }}</small>
            </span>
          </a>
        </div>
      </div>

      <div class="visual">
        <p class="status">
          <span class="dot" aria-hidden="true"></span>
          {{ tr(profile.status) }}
        </p>
        <div class="circle" aria-hidden="true"></div>
        <img class="photo" :src="profile.photo" :alt="profile.fullName" width="420" height="470" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: calc(var(--nav-height) + 56px) 0 72px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 48px;
  align-items: center;
}

.hello {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text-3);
}

.name {
  margin-top: 8px;
  font-size: clamp(2.6rem, 6vw, 4.4rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.name span {
  color: var(--accent);
}

.role {
  margin-top: 16px;
  font-size: clamp(1.15rem, 2.2vw, 1.4rem);
  font-weight: 700;
  color: var(--text);
}

.tagline {
  max-width: 520px;
  margin-top: 12px;
  font-size: 1.02rem;
  line-height: 1.75;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}

.socials {
  display: flex;
  gap: 8px;
}

.social {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.social:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.social img {
  width: 26px;
  height: 26px;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 36px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 220px;
  padding: 14px 18px 14px 14px;
  transition: border-color 0.2s ease;
}

.stat:hover {
  border-color: var(--accent);
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}

.stat strong {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.1;
}

.stat small {
  font-size: 0.8rem;
  color: var(--text-2);
}

/* Foto di atas lingkaran biru polos */
.visual {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  max-width: 420px;
  width: 100%;
  aspect-ratio: 1 / 1.1;
  justify-self: center;
}

.circle {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 4%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--accent);
}

.photo {
  position: relative;
  width: 84%;
  height: auto;
  -webkit-mask-image: linear-gradient(to bottom, black 85%, transparent);
  mask-image: linear-gradient(to bottom, black 85%, transparent);
}

.status {
  position: absolute;
  z-index: 2;
  top: 2%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22a35a;
}

@media (max-width: 880px) {
  .hero-grid {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .visual {
    order: -1;
    max-width: 300px;
  }

  .tagline {
    margin-left: auto;
    margin-right: auto;
  }

  .actions,
  .stats {
    justify-content: center;
  }

  .stat {
    text-align: left;
  }
}

@media (max-width: 480px) {
  .stat {
    width: 100%;
  }
}
</style>
