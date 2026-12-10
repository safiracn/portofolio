<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { content } from '../content'
import { t, tr } from '../i18n'

// Dua kolom berbagi baris yang sama (subgrid): kartu ke-n publikasi dan blog selalu sejajar
// dan sama tinggi, walau panjang judulnya berbeda. +1 untuk baris judul kolom.
const rows = computed(() => Math.max(content.publications.length, content.blogPosts.length) + 1)
</script>

<template>
  <section id="publication" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('pub.title') }}</h2>

      <div class="cols" :class="{ single: !content.publications.length || !content.blogPosts.length }" :style="{ '--rows': rows }">
        <div v-if="content.publications.length" class="col">
          <h3 class="sub">{{ t('pub.publications') }}</h3>
          <a v-for="p in content.publications" :key="p.href" class="entry card" :href="p.href" target="_blank" rel="noopener noreferrer">
            <span class="chip">{{ tr(p.type) }}</span>
            <span class="entry-title">{{ p.title }}</span>
            <span class="label">{{ p.source }} · {{ tr(p.date) }}</span>
            <span class="read">{{ t('pub.read') }} <AppIcon name="arrowupright" :size="14" /></span>
          </a>
        </div>

        <div v-if="content.blogPosts.length" class="col">
          <h3 class="sub">{{ t('pub.blog') }}</h3>
          <a v-for="b in content.blogPosts" :key="b.href" class="entry card" :href="b.href" target="_blank" rel="noopener noreferrer">
            <span class="chip">{{ b.platform }}</span>
            <span class="entry-title">{{ b.title }}</span>
            <span class="read">{{ t('pub.read') }} <AppIcon name="arrowupright" :size="14" /></span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(var(--rows), auto);
  column-gap: 24px;
  row-gap: 14px;
}

.cols.single {
  grid-template-columns: 1fr;
}

.col {
  display: grid;
  grid-row: 1 / -1;
  grid-template-rows: subgrid;
  align-content: start;
}

.sub {
  align-self: end;
  font-size: 1rem;
  font-weight: 700;
}

.entry {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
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

/* tombol Baca selalu di dasar kartu, jadi sejajar antar kolom */
.read {
  margin-top: auto;
  padding-top: 4px;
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
    grid-template-rows: none;
    row-gap: 32px;
  }

  .col {
    grid-row: auto;
    grid-template-rows: none;
    gap: 12px;
  }
}
</style>
