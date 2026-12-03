<script setup>
import AppIcon from './AppIcon.vue'
import { publications, blogPosts } from '../data/publications'
import { t, tr } from '../i18n'
</script>

<template>
  <section id="publication" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('pub.title') }}</h2>

      <div class="cols">
        <div>
          <h3 class="sub">{{ t('pub.publications') }}</h3>
          <div class="list">
            <a v-for="p in publications" :key="p.href" class="entry card" :href="p.href" target="_blank" rel="noopener noreferrer">
              <span class="chip">{{ tr(p.type) }}</span>
              <span class="entry-title">{{ p.title }}</span>
              <span class="label">{{ p.source }} · {{ tr(p.date) }}</span>
              <span class="read">{{ t('pub.read') }} <AppIcon name="arrowupright" :size="14" /></span>
            </a>
          </div>
        </div>

        <div>
          <h3 class="sub">{{ t('pub.blog') }}</h3>
          <div class="list">
            <a v-for="b in blogPosts" :key="b.href" class="entry card" :href="b.href" target="_blank" rel="noopener noreferrer">
              <span class="chip">{{ b.platform }}</span>
              <span class="entry-title">{{ b.title }}</span>
              <span class="read">{{ t('pub.read') }} <AppIcon name="arrowupright" :size="14" /></span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
}

.sub {
  margin-bottom: 12px;
  font-size: 1rem;
  font-weight: 700;
}

.list {
  display: grid;
  gap: 12px;
}

.entry {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px 22px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.entry:hover {
  background: var(--surface-2);
  transform: translateY(-2px);
}

.entry-title {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.5;
  color: var(--text);
}

.read {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--accent);
}

@media (max-width: 860px) {
  .cols {
    grid-template-columns: 1fr;
  }
}
</style>
