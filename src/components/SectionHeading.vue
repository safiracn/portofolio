<script setup>
defineProps({
  index: { type: String, required: true }, // "01", "02", ...
  eyebrow: { type: String, required: true },
  title: { type: String, required: true }
})
</script>

<template>
  <div class="section-head">
    <p class="eyebrow">
      <span class="head-index">{{ index }}</span>
      {{ eyebrow }}
    </p>
    <h2 class="section-title">{{ title }}</h2>
  </div>
</template>

<style scoped>
.section-head {
  margin-bottom: 40px;
}

.section-head .section-title {
  margin-bottom: 0;
}

.head-index {
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  font-weight: 700;
}

@media (max-width: 480px) {
  .section-head {
    margin-bottom: 28px;
  }
}
</style>
