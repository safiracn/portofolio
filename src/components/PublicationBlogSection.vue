<script setup>
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { publications, blogPosts } from '../data/publications'
</script>

<template>
  <section id="publication" class="section pub-blog">
    <div class="section-inner">
      <SectionHeading index="03" eyebrow="Publication & Blog" title="Writing & research" />

      <!-- Publication -->
      <div class="sub-group">
        <h3 class="sub-title">Publication</h3>
        <div class="pub-list stagger">
          <a
            v-for="(p, i) in publications"
            :key="p.href"
            v-spotlight
            :style="{ '--i': i }"
            class="pub-card"
            :href="p.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="pub-tag">{{ p.type }}</span>
            <h4 class="pub-title">{{ p.title }}</h4>
            <div class="pub-meta">
              <span>{{ p.source }}</span>
              <span class="dot">·</span>
              <span>{{ p.date }}</span>
            </div>
            <span class="pub-arrow">Read article <AppIcon name="arrowupright" :size="14" /></span>
          </a>
        </div>
      </div>

      <!-- Blog -->
      <div class="sub-group">
        <h3 class="sub-title">Blog</h3>
        <div class="blog-list stagger">
          <a
            v-for="(b, i) in blogPosts"
            :key="b.href"
            v-spotlight
            :style="{ '--i': i }"
            class="blog-card"
            :href="b.href"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span class="pub-tag">{{ b.platform }}</span>
            <h4 class="blog-title">{{ b.title }}</h4>
            <span class="pub-arrow">Read post <AppIcon name="arrowupright" :size="14" /></span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sub-group {
  margin-bottom: 44px;
}

.sub-group:last-child {
  margin-bottom: 0;
}

.sub-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 18px;
  padding-left: 14px;
  border-left: 2px solid var(--blue-accent);
}

.pub-list,
.blog-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.pub-card,
.blog-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 24px 28px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.pub-card:hover,
.blog-card:hover {
  transform: translateY(-3px);
  border-color: var(--border-strong);
  background: var(--bg-elevated);
}

.pub-tag {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent-soft);
}

.pub-title,
.blog-title {
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.5;
}

.pub-meta {
  font-size: 0.82rem;
  color: var(--text-secondary);
  display: flex;
  flex-wrap: wrap;
  column-gap: 8px;
}

.pub-meta span {
  white-space: nowrap;
}

.pub-meta span:first-child {
  white-space: normal;
}

.dot {
  color: var(--text-muted);
}

.pub-arrow {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: gap 0.2s ease;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--blue-accent-soft);
}
.pub-card:hover .pub-arrow,
.blog-card:hover .pub-arrow {
  gap: 8px;
}

.pub-list,
.blog-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
}
</style>