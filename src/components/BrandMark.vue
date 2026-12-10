<script setup>
// Logo Safira: kurung kurawal { } (kode) dengan permata kuning di tengah (Safira = sapphire,
// juga insight dari data). File aslinya ada di public/brand/.
// Warna kurung ikut tema; `onDark` memaksa versi terang untuk latar yang selalu gelap.
defineProps({
  size: { type: Number, default: 40 },
  onDark: { type: Boolean, default: false }
})
</script>

<template>
  <svg
    class="brand-mark"
    :class="{ 'on-dark': onDark }"
    :width="size"
    :height="size"
    viewBox="9 9 46 46"
    role="img"
    aria-label="Logo Safira"
  >
    <path class="brace" d="M25 12 C19 12 18 16 18 22 C18 27 17 31 11 32 C17 33 18 37 18 42 C18 48 19 52 25 52" />
    <path class="brace" d="M39 12 C45 12 46 16 46 22 C46 27 47 31 53 32 C47 33 46 37 46 42 C46 48 45 52 39 52" />
    <path class="gem" d="M32 23 L40 32 L32 41 L24 32 Z" />
  </svg>
</template>

<style scoped>
.brand-mark {
  display: block;
  flex-shrink: 0;
  overflow: visible;
}

.brace {
  fill: none;
  stroke: #2f5bea;
  stroke-width: 5.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

:global(:root[data-theme='dark']) .brace,
.on-dark .brace {
  stroke: #7b9bff;
}

.gem {
  fill: #f5a524;
  transform-origin: 32px 32px;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* sedikit hidup saat logonya disorot */
.brand-mark:hover .gem {
  transform: rotate(90deg) scale(1.1);
}

@media (prefers-reduced-motion: reduce) {
  .gem {
    transition: none;
  }
}
</style>
