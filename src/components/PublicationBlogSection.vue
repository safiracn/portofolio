<script setup>
import { publications, blogPosts } from '../data/publications'
</script>

<template>
  <section id="writing" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">04</span>
        <h2 class="sec-title">Writing</h2>
      </header>

      <div class="cols">
        <div>
          <h3 class="col-title">Publications</h3>
          <ul class="entries">
            <li v-for="p in publications" :key="p.href">
              <a class="entry" :href="p.href" target="_blank" rel="noopener noreferrer">
                <span class="label">{{ p.type }}, {{ p.date }}</span>
                <span class="entry-title">{{ p.title }}</span>
                <span class="entry-source">{{ p.source }}</span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 class="col-title">Blog</h3>
          <ul class="entries">
            <li v-for="b in blogPosts" :key="b.href">
              <a class="entry" :href="b.href" target="_blank" rel="noopener noreferrer">
                <span class="label">{{ b.platform }}</span>
                <span class="entry-title">{{ b.title }}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 56px;
}

.col-title {
  margin-bottom: 8px;
  font-size: 1.3rem;
}

.entries {
  list-style: none;
  border-top: 1px solid var(--rule);
}

.entries li {
  border-bottom: 1px solid var(--rule);
}

.entry {
  display: grid;
  gap: 6px;
  padding: 20px 0;
  text-decoration: none;
}

.entry-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  line-height: 1.35;
  color: var(--ink);
  transition: color 0.2s ease;
}

.entry:hover .entry-title {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.entry-source {
  font-size: 0.9rem;
  color: var(--ink-2);
}

@media (max-width: 860px) {
  .cols {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
</style>
