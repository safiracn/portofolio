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
  { target: 10, suffix: '+', label: 'Projects Built', href: 'projects' },
  { target: 15, suffix: '+', label: 'Non-Academic Experiences', href: 'organization' }
]

const socials = [
  { brand: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/safiracn' },
  { brand: 'github', label: 'GitHub', href: 'https://github.com/safiracn' },
  { label: 'Instagram', href: 'https://www.instagram.com/safiracn_', image: '/images/ig.webp' }
]

const typed = ref('')
const counts = ref(stats.map(() => 0))

let roleIdx = 0
let charIdx = 0
let deleting = false
let typeTimer = null
let countDelay = null
let raf = null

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

function countUp() {
  const start = performance.now()
  const duration = 1400

  const step = (now) => {
    const p = Math.min((now - start) / duration, 1)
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
  countDelay = setTimeout(countUp, 700)
})

onBeforeUnmount(() => {
  clearTimeout(typeTimer)
  clearTimeout(countDelay)
  cancelAnimationFrame(raf)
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
        </div>

        <div class="hero-meta reveal" style="--d: 0.55s">
          <div class="hero-stats">
            <a
              v-for="(s, i) in stats"
              :key="s.label"
              class="stat"
              :href="'#' + s.href"
              @click.prevent="scrollTo(s.href)"
            >
              <span class="stat-number">{{ counts[i] }}{{ s.suffix }}</span>
              <span class="stat-label">{{ s.label }}</span>
            </a>
          </div>

          <div class="hero-socials">
            <a
              v-for="s in socials"
              :key="s.label"
              class="social"
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="s.label"
            >
              <img v-if="s.image" :src="s.image" :alt="s.label" />
              <AppIcon v-else :brand="s.brand" :size="34" />
            </a>
          </div>
        </div>
      </div>

      <div class="hero-visual reveal" style="--d: 0.2s">
        <div class="orbit" aria-hidden="true"><span></span></div>
        <div class="photo-blob" aria-hidden="true"></div>
        <div class="photo-blob-soft" aria-hidden="true"></div>

        <img class="hero-photo" src="/images/foto.png" alt="Safira Choirun Nisa'" />

        <div class="status-card">
          <span class="pulse-dot"></span>
          <span class="status-text">
            <strong>Open to Internship</strong>
            <small>as Data Analyst</small>
          </span>
        </div>

        <div class="float-chip chip-data" aria-hidden="true">
          <span class="chip-icon"><AppIcon name="stats" :size="16" /></span>
          Data Analytics
        </div>
        <div class="float-chip chip-dev" aria-hidden="true">
          <span class="chip-icon"><AppIcon name="database" :size="16" /></span>
          Fullstack Dev
        </div>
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
  background: linear-gradient(180deg, #ffffff 0%, var(--bg-deep) 100%);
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
  background: #c7d6ff;
  top: -200px;
  left: -140px;
  opacity: 0.7;
}

.glow-b {
  width: 460px;
  height: 460px;
  background: #bae6fd;
  bottom: -200px;
  right: 4%;
  opacity: 0.6;
  animation-delay: -6s;
}

.glow-c {
  width: 320px;
  height: 320px;
  background: #dbe4ff;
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
  color: #fff;
  box-shadow: 0 12px 28px -10px rgba(47, 91, 234, 0.6);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 34px -10px rgba(47, 91, 234, 0.7);
}

.btn-ghost {
  border: 1px solid var(--border-strong);
  color: var(--text-primary);
  background: #fff;
}

.btn-ghost:hover {
  transform: translateY(-2px);
  border-color: var(--blue-accent);
  color: var(--blue-accent);
}

/* ---------- Stats + socials ---------- */
.hero-meta {
  margin-top: 40px;
  display: flex;
  align-items: center;
  gap: 28px;
  flex-wrap: wrap;
}

.hero-stats {
  display: flex;
  align-items: stretch;
  border-radius: var(--radius-md);
  background: #fff;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-glow);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 24px;
  transition: background 0.2s ease;
}

.stat + .stat {
  border-left: 1px solid var(--border-subtle);
}

.stat:hover {
  background: var(--bg-elevated);
}

.stat:first-child { border-radius: var(--radius-md) 0 0 var(--radius-md); }
.stat:last-child  { border-radius: 0 var(--radius-md) var(--radius-md) 0; }

.stat-number {
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.2;
  color: var(--blue-accent);
  font-variant-numeric: tabular-nums;
}

.stat-label {
  font-size: 0.78rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.hero-socials {
  display: flex;
  gap: 10px;
}

.social {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--border-subtle);
  box-shadow: 0 6px 16px -10px rgba(15, 27, 61, 0.3);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.social:hover {
  transform: translateY(-3px);
  border-color: var(--border-strong);
}

.social img {
  width: 30px;
  height: 30px;
  object-fit: contain;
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

.float-chip {
  position: absolute;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 8px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--border-subtle);
  box-shadow: 0 14px 30px -12px rgba(15, 27, 61, 0.28);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  animation: float 5s ease-in-out infinite;
}

.chip-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--blue-accent), var(--cyan-accent));
  color: #fff;
}

.chip-data { top: 34%; left: -8%; }
.chip-dev  { bottom: 16%; right: -8%; animation-delay: -2.5s; }

/* ---------- Status card (Open to Internship) ---------- */
.status-card {
  position: absolute;
  z-index: 4;
  top: -2%;
  left: 0;
  right: 0;
  width: max-content;
  margin: 0 auto;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 22px 12px 16px;
  border-radius: var(--radius-md);
  background: #fff;
  border: 1.5px solid rgba(22, 163, 74, 0.35);
  box-shadow: 0 0 0 5px rgba(34, 197, 94, 0.1), 0 18px 40px -16px rgba(15, 27, 61, 0.35);
  white-space: nowrap;
  animation: float 4s ease-in-out infinite;
}

/* kilau yang lewat pelan di atas kartu */
.status-card::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: -60%;
  width: 40%;
  background: linear-gradient(100deg, transparent, rgba(34, 197, 94, 0.14), transparent);
  transform: skewX(-20deg);
  animation: sweep 3.5s ease-in-out infinite;
  pointer-events: none;
}

.pulse-dot {
  position: relative;
  flex-shrink: 0;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #22c55e;
}

.pulse-dot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #22c55e;
  animation: pulse 2s ease-out infinite;
}

.status-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
  text-align: left;
}

.status-text strong {
  font-size: 0.95rem;
  font-weight: 700;
  color: #15803d;
}

.status-text small {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-secondary);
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

@keyframes pulse {
  from { transform: scale(1); opacity: 0.7; }
  to   { transform: scale(3); opacity: 0; }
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

@keyframes sweep {
  0%        { left: -60%; }
  60%, 100% { left: 130%; }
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
  .hero-meta {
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

  .float-chip {
    font-size: 0.72rem;
    padding: 6px 12px 6px 6px;
  }

  .chip-icon {
    width: 24px;
    height: 24px;
  }

  .chip-data { left: -12%; }
  .chip-dev  { right: -12%; }

  .status-card {
    padding: 10px 16px 10px 13px;
    gap: 10px;
  }

  .status-text strong {
    font-size: 0.85rem;
  }

  .status-text small {
    font-size: 0.72rem;
  }

  .hero-meta {
    flex-direction: column;
    gap: 20px;
    width: 100%;
  }

  .hero-stats {
    width: 100%;
  }

  .stat {
    flex: 1;
    align-items: center;
    padding: 14px 10px;
  }

  .stat-label {
    font-size: 0.72rem;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glow,
  .orbit,
  .photo-blob,
  .photo-blob-soft,
  .name-accent,
  .float-chip,
  .status-card,
  .status-card::before,
  .wheel,
  .pulse-dot::after,
  .caret {
    animation: none;
  }

  .reveal {
    opacity: 1;
    animation: none;
  }
}
</style>
