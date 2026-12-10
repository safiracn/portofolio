<script setup>
// Logo backoffice: permata safir bersegi (Safira = sapphire) di atas ubin biru tua.
// Bentuk yang sama dipakai di public/favicon.svg.
defineProps({
  size: { type: Number, default: 40 }
})
</script>

<template>
  <svg class="brand-mark" :width="size" :height="size" viewBox="0 0 48 48" role="img" aria-label="Logo Safira">
    <defs>
      <linearGradient id="bm-tile" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3b6cff" />
        <stop offset="1" stop-color="#1a2f8f" />
      </linearGradient>
      <linearGradient id="bm-shine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.22" />
        <stop offset="0.5" stop-color="#fff" stop-opacity="0" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="13" fill="url(#bm-tile)" />
    <rect width="48" height="48" rx="13" fill="url(#bm-shine)" />
    <!-- mahkota -->
    <polygon points="8,20 15,12 18,20" fill="#fff" fill-opacity="0.78" />
    <polygon points="15,12 24,12 18,20" fill="#fff" fill-opacity="0.95" />
    <polygon points="18,20 24,12 30,20" fill="#fff" />
    <polygon points="24,12 33,12 30,20" fill="#fff" fill-opacity="0.7" />
    <polygon points="33,12 40,20 30,20" fill="#fff" fill-opacity="0.5" />
    <!-- paviliun -->
    <polygon points="8,20 18,20 24,37" fill="#fff" fill-opacity="0.66" />
    <polygon points="18,20 30,20 24,37" fill="#fff" fill-opacity="0.9" />
    <polygon points="30,20 40,20 24,37" fill="#fff" fill-opacity="0.42" />
  </svg>
</template>

<style scoped>
.brand-mark {
  display: block;
  flex-shrink: 0;
  filter: drop-shadow(0 6px 14px rgba(47, 91, 234, 0.35));
}
</style>
