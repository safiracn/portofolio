<script setup>
import { profile, socials, contact } from '../data/profile'
</script>

<template>
  <section id="home" class="hero">
    <div class="wrap hero-grid">
      <div class="hero-text">
        <p class="role">{{ profile.role }}</p>
        <h1 class="name">
          {{ profile.firstName }}<br />
          <em>{{ profile.lastName }}</em>
        </h1>
        <p class="tagline">{{ profile.tagline }}</p>

        <div class="actions">
          <a class="btn" :href="profile.cv" download>Download CV</a>
          <a class="btn btn-quiet" href="#work">See my work</a>
        </div>

        <ul class="elsewhere">
          <li v-for="s in socials" :key="s.label">
            <a class="link" :href="s.href" target="_blank" rel="noopener noreferrer">{{ s.label }}</a>
          </li>
          <li>
            <a class="link" :href="'mailto:' + contact.email">{{ contact.email }}</a>
          </li>
        </ul>
      </div>

      <figure class="portrait">
        <div class="portrait-frame">
          <img :src="profile.photo" :alt="profile.fullName" width="440" height="520" />
        </div>
        <figcaption>
          <span class="status-dot" aria-hidden="true"></span>
          {{ profile.status }}
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: 56px 0 96px;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  gap: 64px;
  align-items: end;
}

.role {
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink-2);
}

/* Nama sebagai titik fokus halaman: serif besar, nama belakang miring berwarna aksen */
.name {
  margin-top: 20px;
  font-size: clamp(3.4rem, 10vw, 8.2rem);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: -0.035em;
}

.name em {
  font-style: italic;
  color: var(--accent);
}

.tagline {
  max-width: 520px;
  margin-top: 32px;
  font-size: 1.12rem;
  line-height: 1.6;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 36px;
}

.elsewhere {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 32px;
  list-style: none;
  font-size: 0.92rem;
}

/* Foto dalam bingkai polos seperti foto di majalah, dengan keterangan di bawah */
.portrait {
  margin: 0;
}

.portrait-frame {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--paper-2);
  border: 1px solid var(--rule);
}

.portrait-frame img {
  width: 92%;
  height: auto;
}

.portrait figcaption {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font-size: 0.86rem;
  color: var(--ink-2);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #2f9e5b;
}

@media (max-width: 860px) {
  .hero {
    padding: 32px 0 72px;
  }

  .hero-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .portrait {
    max-width: 320px;
  }
}
</style>
