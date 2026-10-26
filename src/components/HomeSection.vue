<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

// Teks yang bergantian diketik di bawah nama
const roles = ['Data Analytics Enthusiast', 'Fullstack Developer']

const stats = [
  { target: 10, suffix: '+', label: 'Projects Built', href: 'projects', icon: 'code' },
  { target: 15, suffix: '+', label: 'Non-Academic Experiences', href: 'organization', icon: 'award' }
]

const socials = [
  { brand: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/safiracn' },
  { brand: 'github', label: 'GitHub', href: 'https://github.com/safiracn' },
  { label: 'Instagram', href: 'https://www.instagram.com/safiracn_', image: '/images/ig.webp' }
]

const typed = ref('')
const counts = ref(stats.map(() => 0))
const statsEl = ref(null)

let roleIdx = 0
let charIdx = 0
let deleting = false
let typeTimer = null
let countDelay = null
let raf = null
let statsObserver = null
let firstCount = true

function typeTick() {
  const word = roles[roleIdx]

  if (!deleting) {
    charIdx++
    typed.value = word.slice(0, charIdx)
    if (charIdx === word.length) {
      deleting = true
      typeTimer = setTimeout(typeTick, 1800)
      return
    }
    typeTimer = setTimeout(typeTick, 70)
  } else {
    charIdx--
    typed.value = word.slice(0, charIdx)
    if (charIdx === 0) {
      deleting = false
      roleIdx = (roleIdx + 1) % roles.length
      typeTimer = setTimeout(typeTick, 400)
      return
    }
    typeTimer = setTimeout(typeTick, 35)
  }
}

// Efek magnet: badge tertarik ke arah kursor begitu kursor mendekat
// (dipasang di area foto, jadi tidak harus menyentuh badge-nya)
const badgeEl = ref(null)
const MAGNET_RADIUS = 260
const MAGNET_PULL = 0.35

function magnet(e) {
  const el = badgeEl.value
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = el.getBoundingClientRect()
  const x = e.clientX - (r.left + r.width / 2)
  const y = e.clientY - (r.top + r.height / 2)
  const dist = Math.hypot(x, y)
  if (dist > MAGNET_RADIUS) {
    el.style.transform = ''
    return
  }
  // makin dekat kursor, makin kuat tarikannya
  const strength = (1 - dist / MAGNET_RADIUS) * MAGNET_PULL
  el.style.transform = `translate(${x * strength}px, ${y * strength}px)`
}

function magnetReset() {
  if (badgeEl.value) badgeEl.value.style.transform = ''
}

function countUp() {
  cancelAnimationFrame(raf)
  counts.value = stats.map(() => 0)
  const start = performance.now()
  const duration = 2000

  const step = (now) => {
    // timestamp rAF bisa sedikit lebih awal dari `start`, jadi jaga tetap di 0..1
    const p = Math.min(Math.max((now - start) / duration, 0), 1)
    const eased = 1 - Math.pow(1 - p, 3)
    counts.value = stats.map((s) => Math.round(s.target * eased))
    if (p < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

onMounted(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion) {
    typed.value = roles[0]
    counts.value = stats.map((s) => s.target)
    return
  }

  typeTimer = setTimeout(typeTick, 900)

  // Hitung ulang tiap kali kartu angka terlihat. Pertama kali ditunda
  // sampai animasi muncul selesai supaya hitungannya kelihatan dari 0.
  statsObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    clearTimeout(countDelay)
    countDelay = setTimeout(countUp, firstCount ? 1300 : 150)
    firstCount = false
  }, { threshold: 0.6 })
  if (statsEl.value) statsObserver.observe(statsEl.value)
})

onBeforeUnmount(() => {
  clearTimeout(typeTimer)
  clearTimeout(countDelay)
  cancelAnimationFrame(raf)
  if (statsObserver) statsObserver.disconnect()
})
</script>

<template>
  <section id="home" class="section hero">
    <div class="hero-bg" aria-hidden="true">
      <div class="glow glow-a"></div>
      <div class="glow glow-b"></div>
      <div class="glow glow-c"></div>
      <div class="grid-dots"></div>
    </div>

    <div class="section-inner hero-inner">
      <div class="hero-text">
        <p class="eyebrow hero-eyebrow reveal" style="--d: 0.05s">Welcome to my portfolio</p>

        <h1 class="hero-name reveal" style="--d: 0.15s">
          Safira <span class="name-accent">Choirun Nisa'</span>
        </h1>

        <p class="hero-typed reveal" style="--d: 0.25s" aria-live="polite">
          <span class="typed-text">{{ typed }}</span><span class="caret" aria-hidden="true"></span>
        </p>

        <p class="hero-role reveal" style="--d: 0.35s">
          Information System Student at the Faculty of Computer Science, turning data into clear
          insights and ideas into reliable applications.
        </p>

        <div class="hero-actions reveal" style="--d: 0.45s">
          <!-- NOTE: replace the href below with the actual path to your CV file -->
          <a class="btn btn-primary" href="/cv/cv.pdf" download>
            <AppIcon name="download" :size="18" />
            Download CV
          </a>
          <a class="btn btn-ghost" href="#about" @click.prevent="scrollTo('about')">
            <AppIcon name="users" :size="18" />
            About Me
          </a>

          <div class="hero-socials">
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
              <img v-if="s.image" :src="s.image" :alt="s.label" />
              <AppIcon v-else :brand="s.brand" :size="30" />
            </a>
          </div>
        </div>

        <div ref="statsEl" class="hero-stats reveal" style="--d: 0.55s">
          <a
            v-for="(s, i) in stats"
            :key="s.label"
            class="stat-card"
            :href="'#' + s.href"
            @click.prevent="scrollTo(s.href)"
          >
            <span class="stat-icon"><AppIcon :name="s.icon" :size="22" /></span>
            <span class="stat-body">
              <span class="stat-number">{{ counts[i] }}{{ s.suffix }}</span>
              <span class="stat-label">{{ s.label }}</span>
            </span>
            <span class="stat-arrow"><AppIcon name="arrowupright" :size="16" /></span>
          </a>
        </div>
      </div>

      <div class="hero-visual reveal" style="--d: 0.2s" @mousemove="magnet" @mouseleave="magnetReset">
        <div class="orbit" aria-hidden="true"><span></span></div>
        <div class="photo-blob" aria-hidden="true"></div>
        <div class="photo-blob-soft" aria-hidden="true"></div>

        <img class="hero-photo" src="/images/foto.png" alt="Safira Choirun Nisa'" />

        <a
          ref="badgeEl"
          class="status-badge"
          href="#contact"
          @click.prevent="scrollTo('contact')"
        >
          <span class="status-dot" aria-hidden="true"></span>
          <span class="status-copy">Open for <strong>Data Analyst Internship</strong></span>
          <span class="status-cta" aria-hidden="true"><AppIcon name="arrowupright" :size="13" /></span>
        </a>
      </div>
    </div>

    <a class="scroll-hint" href="#about" aria-label="Scroll to About" @click.prevent="scrollTo('about')">
      <span class="mouse"><span class="wheel"></span></span>
    </a>
  </section>
</template>

<style scoped>
.hero {
  overflow: hidden;
  background: linear-gradient(180deg, var(--bg-surface) 0%, var(--bg-deep) 100%);
}

/* ---------- Background ---------- */
.hero-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(110px);
  animation: drift 18s ease-in-out infinite alternate;
}

.glow-a {
  width: 520px;
  height: 520px;
  background: var(--glow-1);
  top: -200px;
  left: -140px;
  opacity: 0.7;
}

.glow-b {
  width: 460px;
  height: 460px;
  background: var(--glow-2);
  bottom: -200px;
  right: 4%;
  opacity: 0.6;
  animation-delay: -6s;
}

.glow-c {
  width: 320px;
  height: 320px;
  background: var(--glow-3);
  top: 30%;
  left: 40%;
  opacity: 0.6;
  animation-delay: -12s;
}

.grid-dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--blue-dim) 1px, transparent 1px);
  background-size: 26px 26px;
  mask-image: radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 85%);
  opacity: 0.7;
}

/* ---------- Layout ---------- */
.hero-inner {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 48px;
  align-items: center;
}

.hero-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

/* ---------- Text ---------- */
.hero-eyebrow {
  margin-bottom: 18px;
}

.hero-name {
  font-size: clamp(2.4rem, 5.4vw, 4.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.06;
  color: var(--text-primary);
}

.name-accent {
  background: linear-gradient(100deg, var(--blue-accent) 0%, var(--cyan-accent) 60%, var(--blue-accent) 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shine 6s ease-in-out infinite alternate;
}

.hero-typed {
  margin-top: 18px;
  min-height: 1.5em;
  font-size: clamp(1.15rem, 2.4vw, 1.55rem);
  font-weight: 600;
  color: var(--blue-accent);
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 3px;
  vertical-align: -0.15em;
  background: var(--blue-accent);
  animation: blink 1s step-end infinite;
}

.hero-role {
  margin-top: 12px;
  max-width: 500px;
  font-size: clamp(0.95rem, 1.5vw, 1.04rem);
  line-height: 1.75;
  color: var(--text-secondary);
}

/* ---------- Buttons ---------- */
.hero-actions {
  margin-top: 32px;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 13px 28px;
  border-radius: 999px;
  font-size: 0.92rem;
  font-weight: 600;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.btn-primary {
  background: linear-gradient(100deg, var(--blue-accent), #4a7bff);
  color: var(--on-accent);
  box-shadow: 0 12px 28px -10px rgba(47, 91, 234, 0.6);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 34px -10px rgba(47, 91, 234, 0.7);
}

.btn-ghost {
  border: 1px solid var(--border-strong);
  color: var(--text-primary);
  background: var(--bg-surface);
}

.btn-ghost:hover {
  transform: translateY(-2px);
  border-color: var(--blue-accent);
  color: var(--blue-accent);
}

/* ---------- Socials (sebaris dengan tombol) ---------- */
.hero-socials {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 6px;
  padding-left: 20px;
  border-left: 1px solid var(--border-strong);
}

.social {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.social:hover {
  transform: translateY(-3px);
  border-color: var(--border-strong);
}

.social img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

/* ---------- Stats ---------- */
.hero-stats {
  margin-top: 36px;
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.stat-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 230px;
  padding: 16px 44px 16px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-glow);
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: var(--blue-accent);
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
  transition: background 0.25s ease, color 0.25s ease;
}

.stat-card:hover .stat-icon {
  background: var(--blue-accent);
  color: var(--on-accent);
}

.stat-body {
  display: flex;
  flex-direction: column;
}

.stat-number {
  font-size: 1.7rem;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.stat-label {
  margin-top: 2px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.stat-arrow {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  color: var(--text-muted);
  transition: color 0.2s ease, transform 0.2s ease;
}

.stat-card:hover .stat-arrow {
  color: var(--blue-accent);
  transform: translate(2px, -2px);
}

/* ---------- Photo visual ---------- */
.hero-visual {
  position: relative;
  width: 100%;
  max-width: 440px;
  aspect-ratio: 1 / 1.12;
  justify-self: center;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

/* bentuk organik yang pelan-pelan berubah di belakang foto */
.photo-blob {
  position: absolute;
  width: 80%;
  aspect-ratio: 1;
  left: 10%;
  bottom: 6%;
  border-radius: 58% 42% 46% 54% / 52% 48% 52% 48%;
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.35), transparent 45%),
    linear-gradient(150deg, var(--blue-accent) 0%, #4a7bff 45%, var(--cyan-accent) 110%);
  box-shadow: 0 30px 60px -20px rgba(47, 91, 234, 0.45);
  animation: morph 12s ease-in-out infinite;
}

.photo-blob-soft {
  position: absolute;
  width: 88%;
  aspect-ratio: 1;
  left: 6%;
  bottom: 2%;
  border-radius: 46% 54% 58% 42% / 48% 52% 48% 52%;
  background: var(--bg-elevated-2);
  z-index: -1;
  animation: morph 14s ease-in-out infinite reverse;
}

.hero-photo {
  position: relative;
  z-index: 2;
  width: 82%;
  height: auto;
  mask-image: linear-gradient(to bottom, black 80%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 80%, transparent 100%);
  filter: drop-shadow(0 18px 24px rgba(15, 27, 61, 0.2));
}

.orbit {
  position: absolute;
  width: 106%;
  aspect-ratio: 1;
  left: -3%;
  bottom: -6%;
  border-radius: 50%;
  border: 1.5px dashed var(--blue-dim);
  animation: spin 50s linear infinite;
}

.orbit span {
  position: absolute;
  top: -6px;
  left: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--cyan-accent);
  box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.18);
}

/* ---------- Status badge (Open to Internship) ----------
   Warna solid biru supaya langsung tertangkap mata, ukuran tetap ringkas.
   Animasi "pop" sekali saja waktu halaman dibuka (pakai `scale`, bukan
   `transform`, supaya tidak bentrok dengan efek magnet). */
.status-badge {
  position: absolute;
  z-index: 4;
  top: 3%;
  left: 0;
  right: 0;
  width: max-content;
  margin: 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 7px 7px 7px 14px;
  border-radius: 999px;
  background: linear-gradient(100deg, var(--blue-accent) 0%, #4a7bff 55%, var(--cyan-accent) 130%);
  box-shadow: 0 14px 30px -12px rgba(47, 91, 234, 0.75);
  white-space: nowrap;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
  /* pop sekali, lalu naik-turun pelan terus (pakai `translate`, jadi tidak bentrok dengan magnet) */
  animation:
    pop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 1.1s both,
    bob 3.2s ease-in-out 1.8s infinite;
}

.status-badge:hover {
  box-shadow: 0 18px 36px -12px rgba(47, 91, 234, 0.9);
}

.status-dot {
  position: relative;
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
}

/* cincin hijau yang mengembang lalu hilang, tanda "live" */
.status-dot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #4ade80;
  animation: ripple 1.8s ease-out infinite;
}

.status-copy {
  font-size: 0.82rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
}

.status-copy strong {
  font-weight: 700;
  color: #fff;
}

.status-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  transition: background 0.2s ease, color 0.2s ease, transform 0.3s ease;
}

.status-badge:hover .status-cta {
  background: #fff;
  color: var(--blue-accent);
  transform: rotate(45deg);
}

/* ---------- Scroll hint ---------- */
.scroll-hint {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 2;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.scroll-hint:hover {
  opacity: 1;
}

.mouse {
  display: flex;
  justify-content: center;
  width: 24px;
  height: 38px;
  border: 1.5px solid var(--text-muted);
  border-radius: 14px;
}

.wheel {
  width: 3px;
  height: 7px;
  margin-top: 7px;
  border-radius: 2px;
  background: var(--blue-accent);
  animation: wheel 1.8s ease-in-out infinite;
}

/* ---------- Entrance ---------- */
.reveal {
  opacity: 0;
  animation: rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  animation-delay: var(--d, 0s);
}

/* ---------- Keyframes ---------- */
@keyframes ripple {
  from { transform: scale(1); opacity: 0.8; }
  to   { transform: scale(3.2); opacity: 0; }
}

@keyframes bob {
  0%, 100% { translate: 0 0; }
  50%      { translate: 0 -8px; }
}

@keyframes pop {
  from { opacity: 0; scale: 0.6; }
  to   { opacity: 1; scale: 1; }
}

@keyframes rise {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes shine {
  from { background-position: 0% center; }
  to   { background-position: 100% center; }
}

@keyframes blink {
  50% { opacity: 0; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-10px); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes morph {
  0%, 100% { border-radius: 58% 42% 46% 54% / 52% 48% 52% 48%; }
  33%      { border-radius: 44% 56% 60% 40% / 46% 56% 44% 54%; }
  66%      { border-radius: 52% 48% 40% 60% / 58% 42% 58% 42%; }
}

@keyframes drift {
  from { transform: translate(0, 0) scale(1); }
  to   { transform: translate(60px, 40px) scale(1.1); }
}

@keyframes wheel {
  0%   { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(12px); opacity: 0; }
}

/* ---------- Responsive ---------- */
@media (max-width: 900px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 36px;
    text-align: center;
  }

  .hero-text {
    align-items: center;
  }

  .hero-role {
    margin-left: auto;
    margin-right: auto;
  }

  .hero-actions,
  .hero-stats {
    justify-content: center;
  }

  .hero-visual {
    order: -1;
    max-width: 300px;
    margin-top: 32px; /* ruang untuk status card supaya tidak nempel navbar */
  }

  .scroll-hint {
    display: none;
  }
}

@media (max-width: 640px) {
  .hero-visual {
    max-width: 250px;
  }

  .status-copy {
    font-size: 0.72rem;
  }

  .hero-socials {
    width: 100%;
    justify-content: center;
    margin-left: 0;
    padding-left: 0;
    border-left: none;
  }

  .hero-stats {
    width: 100%;
    flex-direction: column;
  }

  .stat-card {
    width: 100%;
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glow,
  .orbit,
  .photo-blob,
  .photo-blob-soft,
  .name-accent,
  .status-badge,
  .status-dot::after,
  .wheel,
  .caret {
    animation: none;
  }

  .reveal {
    opacity: 1;
    animation: none;
  }
}
</style>
