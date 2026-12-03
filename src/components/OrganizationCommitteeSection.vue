<script setup>
import { organizations, committees } from '../data/experience'
</script>

<template>
  <section id="organization" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">05</span>
        <h2 class="sec-title">Organization and committees</h2>
        <p class="sec-lede">Campus work outside class, where I practised leading events, speaking, and working in teams.</p>
      </header>

      <!-- Organisasi: sedikit, jadi tampil sebagai foto berketerangan -->
      <div class="orgs">
        <figure v-for="o in organizations" :key="o.name" class="org">
          <div class="org-photo">
            <img v-if="o.image" :src="o.image" :alt="o.name" loading="lazy" />
          </div>
          <figcaption>
            <strong>{{ o.name }}</strong>
            <span>{{ o.role }}</span>
          </figcaption>
        </figure>
      </div>

      <!-- Kepanitiaan: banyak, jadi tampil sebagai daftar ringkas -->
      <h3 class="list-title">Committees</h3>
      <ul class="committees">
        <li v-for="c in committees" :key="c.name" class="committee">
          <img v-if="c.image" :src="c.image" alt="" loading="lazy" class="thumb" />
          <div>
            <p class="c-name">{{ c.name }}</p>
            <p class="c-role">{{ c.role }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.orgs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
}

.org {
  margin: 0;
}

.org-photo {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--paper-2);
  border: 1px solid var(--rule);
}

.org-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.org figcaption {
  display: grid;
  gap: 2px;
  margin-top: 12px;
}

.org figcaption strong {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 500;
  line-height: 1.3;
}

.org figcaption span {
  font-size: 0.92rem;
  color: var(--ink-2);
}

.list-title {
  margin: 64px 0 12px;
  font-size: 1.6rem;
}

.committees {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 48px;
  list-style: none;
  border-top: 1px solid var(--rule);
}

.committee {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 16px;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid var(--rule);
}

.thumb {
  width: 72px;
  height: 54px;
  object-fit: cover;
  border: 1px solid var(--rule);
}

.c-name {
  font-weight: 600;
  line-height: 1.4;
  color: var(--ink);
}

.c-role {
  font-size: 0.9rem;
}

@media (max-width: 860px) {
  .orgs {
    grid-template-columns: 1fr 1fr;
  }

  .committees {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .orgs {
    grid-template-columns: 1fr;
  }
}
</style>
