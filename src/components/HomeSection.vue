<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'
import { content, fullName } from '../content'
import { t, tr } from '../i18n'

// Angka dihitung dari data, jadi ikut bertambah saat ada project / kegiatan baru
const stats = computed(() => [
  {
    value: content.featuredProjects.length + content.projects.length,
    label: 'hero.projects',
    href: 'projects',
    icon: 'code'
  },
  {
    value: content.organizations.length + content.committees.length,
    label: 'hero.experiences',
    href: 'organization',
    icon: 'users'
  }
])

// ikon yang mengorbit foto: kode, data, aplikasi
const orbit = ['code', 'database', 'stats']

function go(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

// Efek ketik: peran diketik, ditahan, dihapus, lalu ganti peran berikutnya.
// Kalau pengguna mematikan animasi, peran pertama langsung tampil utuh.
const typed = ref('')
let timer = null
let roleIdx = 0
let charIdx = 0
let deleting = false

function tick() {
  // daftar peran bisa berganti setelah data admin dimuat, jadi indeks selalu dibatasi
  const roles = content.profile.roles
  const word = roles[roleIdx % roles.length]
  if (!deleting) {
    typed.value = word.slice(0, ++charIdx)
    if (charIdx === word.length) {
      deleting = true
      timer = setTimeout(tick, 1800)
      return
    }
    timer = setTimeout(tick, 75)
  } else {
    typed.value = word.slice(0, --charIdx)
    if (charIdx === 0) {
      deleting = false
      roleIdx = (roleIdx + 1) % roles.length
      timer = setTimeout(tick, 350)
      return
    }
    timer = setTimeout(tick, 35)
  }
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typed.value = content.profile.roles[0]
    return
  }
  timer = setTimeout(tick, 500)
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section id="home" class="hero">
    <!-- latar: grid titik + dua cahaya lembut yang bergeser pelan -->
    <div class="hero-bg" aria-hidden="true">
      <span class="glow glow-1"></span>
      <span class="glow glow-2"></span>
    </div>

    <div class="wrap hero-grid">
      <div class="hero-text">
        <p class="hello">{{ t('hero.hello') }}</p>
        <h1 class="name">
          {{ content.profile.firstName }} <span>{{ content.profile.lastName }}</span>
        </h1>
        <!-- pembaca layar mendapat semua peran sekaligus, bukan huruf yang sedang diketik -->
        <p class="role">
          <span class="sr-only">{{ content.profile.roles.join(', ') }}</span>
          <span aria-hidden="true">{{ typed }}<span class="caret"></span></span>
        </p>
        <p class="tagline">{{ tr(content.profile.tagline) }}</p>

        <div class="actions">
          <a class="btn" :href="content.profile.cv" download>
            <AppIcon name="download" :size="18" />
            {{ t('hero.cv') }}
          </a>
          <div class="socials">
            <a
              v-for="s in content.socials"
              :key="s.label"
              class="social"
              :href="s.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="s.label"
              :title="s.label"
            >
              <img v-if="s.image" :src="s.image" alt="" />
              <AppIcon v-else :brand="s.brand" :size="26" />
            </a>
          </div>
        </div>

        <div class="stats">
          <a
            v-for="s in stats"
            :key="s.label"
            class="stat card"
            :href="'#' + s.href"
            @click.prevent="go(s.href)"
          >
            <span class="stat-icon"><AppIcon :name="s.icon" :size="20" /></span>
            <span>
              <strong>{{ s.value }}</strong>
              <small>{{ t(s.label) }}</small>
            </span>
          </a>
        </div>
      </div>

      <div class="visual">
        <p v-if="content.status.show" class="status">
          <span class="dot" aria-hidden="true"></span>
          {{ tr(content.status.text) }}
        </p>
        <div class="disc" aria-hidden="true">
          <div class="circle"></div>
          <!-- orbit: tiga ikon keahlian berputar mengelilingi foto -->
          <div class="orbit">
            <span v-for="o in orbit" :key="o" class="planet" :class="'p-' + o">
              <span class="planet-in"><AppIcon :name="o" :size="18" /></span>
            </span>
          </div>
        </div>
        <img class="photo" :src="content.profile.photo" :alt="fullName()" width="420" height="470" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: calc(var(--nav-height) + 56px) 0 72px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

/* ---------- Latar bergerak ---------- */
.hero-bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(var(--border-strong) 1px, transparent 1.4px);
  background-size: 26px 26px;
  -webkit-mask-image: radial-gradient(ellipse 70% 75% at 35% 45%, black 20%, transparent 75%);
  mask-image: radial-gradient(ellipse 70% 75% at 35% 45%, black 20%, transparent 75%);
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.55;
}

.glow-1 {
  top: -10%;
  left: -6%;
  width: 46vw;
  max-width: 620px;
  aspect-ratio: 1;
  background: var(--accent-soft);
  animation: drift-1 18s ease-in-out infinite alternate;
}

.glow-2 {
  right: -8%;
  bottom: -20%;
  width: 38vw;
  max-width: 520px;
  aspect-ratio: 1;
  background: rgba(245, 165, 36, 0.16);
  animation: drift-2 22s ease-in-out infinite alternate;
}

@keyframes drift-1 {
  to {
    transform: translate(12vw, 10%) scale(1.15);
  }
}

@keyframes drift-2 {
  to {
    transform: translate(-10vw, -18%) scale(0.9);
  }
}

/* teks muncul bertahap saat halaman dibuka */
.hero-text > * {
  animation: rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero-text > :nth-child(2) { animation-delay: 0.08s; }
.hero-text > :nth-child(3) { animation-delay: 0.16s; }
.hero-text > :nth-child(4) { animation-delay: 0.24s; }
.hero-text > :nth-child(5) { animation-delay: 0.32s; }
.hero-text > :nth-child(6) { animation-delay: 0.4s; }

.visual {
  animation: rise 0.9s 0.15s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 48px;
  align-items: center;
}

.hello {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text-3);
}

.name {
  margin-top: 8px;
  font-size: clamp(2.6rem, 6vw, 4.4rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.035em;
}

.name span {
  color: var(--accent);
}

.role {
  min-height: 1.5em;
  margin-top: 16px;
  font-size: clamp(1.2rem, 2.4vw, 1.55rem);
  font-weight: 700;
  color: var(--accent);
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 3px;
  vertical-align: -0.15em;
  background: currentColor;
  animation: blink 1s step-end infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.tagline {
  max-width: 520px;
  margin-top: 12px;
  font-size: 1.02rem;
  line-height: 1.75;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}

.socials {
  display: flex;
  gap: 8px;
}

.social {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.social:hover {
  background: var(--surface-2);
  transform: translateY(-2px);
}

.social img {
  width: 26px;
  height: 26px;
}

.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 36px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 220px;
  padding: 14px 18px 14px 14px;
  transition: border-color 0.2s ease;
}

.stat:hover {
  background: var(--surface-2);
}

.stat-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
}

.stat strong {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.1;
}

.stat small {
  font-size: 0.8rem;
  color: var(--text-2);
}

/* Foto di atas lingkaran biru polos */
.visual {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  max-width: 420px;
  width: 100%;
  aspect-ratio: 1 / 1.1;
  justify-self: center;
}

.disc {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 4%;
  aspect-ratio: 1;
}

.circle {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--accent-grad);
  /* halo tipis di luar lingkaran + bayangan biru lembut */
  box-shadow: 0 0 0 18px var(--accent-soft), 0 30px 60px -24px var(--accent-glow);
}

/* cincin putus-putus sedikit lebih besar dari lingkaran, berputar pelan */
.orbit {
  position: absolute;
  inset: -9%;
  border-radius: 50%;
  border: 1.5px dashed var(--border-strong);
  animation: spin 40s linear infinite;
}

.planet {
  position: absolute;
  transform: translate(-50%, -50%);
}

.p-code { top: 0; left: 50%; }
.p-database { top: 75%; left: 93.3%; }
.p-stats { top: 75%; left: 6.7%; }

/* ikon diputar balik supaya tetap tegak selama orbit berputar */
.planet-in {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: 0 10px 24px -14px rgba(15, 27, 61, 0.5);
  color: var(--accent);
  animation: spin 40s linear infinite reverse;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.photo {
  position: relative;
  width: 84%;
  height: auto;
  -webkit-mask-image: linear-gradient(to bottom, black 85%, transparent);
  mask-image: linear-gradient(to bottom, black 85%, transparent);
}

.status {
  position: absolute;
  z-index: 2;
  top: 2%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--accent-grad);
  box-shadow: 0 12px 26px -12px var(--accent-glow);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--on-accent);
  white-space: nowrap;
}

/* titik hijau dengan gelombang yang mengembang: tanda "sedang aktif" */
.dot {
  position: relative;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #22c55e;
}

.dot::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: #22c55e;
  animation: ripple 1.8s ease-out infinite;
}

@keyframes ripple {
  from {
    transform: scale(1);
    opacity: 0.7;
  }
  to {
    transform: scale(3);
    opacity: 0;
  }
}

/* ---------- Pilihan dari /admin > Desain (atribut di <html>, dipasang src/design.js) ---------- */
:root[data-hero-bg='grid'] .hero-bg {
  background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 44px 44px;
}

:root[data-hero-bg='lines'] .hero-bg {
  background-image: repeating-linear-gradient(135deg, var(--border) 0 1px, transparent 1px 16px);
  background-size: auto;
}

:root[data-hero-bg='plain'] .hero-bg,
:root[data-hero-bg='aurora'] .hero-bg {
  background-image: none;
}

/* aurora: cahaya lebih besar dan berwarna, tanpa pola */
:root[data-hero-bg='aurora'] .glow {
  opacity: 0.85;
  filter: blur(80px);
}

:root[data-hero-bg='aurora'] .glow-1 {
  background: color-mix(in srgb, var(--accent) 38%, transparent);
}

:root[data-hero-bg='aurora'] .glow-2 {
  background: color-mix(in srgb, var(--accent) 22%, rgba(245, 165, 36, 0.35));
}

:root[data-shape='squircle'] .circle,
:root[data-shape='squircle'] .orbit {
  border-radius: 30%;
}

:root[data-shape='arch'] .circle,
:root[data-shape='arch'] .orbit {
  border-radius: 999px 999px 28px 28px;
}

/* blob: lingkaran yang bentuknya pelan-pelan berubah; cincin orbit tetap bulat */
:root[data-shape='blob'] .circle {
  border-radius: 58% 42% 46% 54% / 52% 44% 56% 48%;
  animation: morph 14s ease-in-out infinite alternate;
}

@keyframes morph {
  50% {
    border-radius: 42% 58% 60% 40% / 44% 58% 42% 56%;
  }
  to {
    border-radius: 54% 46% 38% 62% / 60% 40% 60% 40%;
  }
}

/* bentuk selain lingkaran tidak diputar, ikon tetap di tempatnya */
:root[data-shape='squircle'] .orbit,
:root[data-shape='arch'] .orbit,
:root[data-shape='squircle'] .planet-in,
:root[data-shape='arch'] .planet-in {
  animation: none;
}

/* bentuk bersudut: ikon samping ditaruh tepat di garis tepi */
:root[data-shape='squircle'] .p-database,
:root[data-shape='arch'] .p-database {
  top: 70%;
  left: 100%;
}

:root[data-shape='squircle'] .p-stats,
:root[data-shape='arch'] .p-stats {
  top: 70%;
  left: 0;
}

:root[data-motion='off'] .circle,
:root[data-motion='off'] .glow,
:root[data-motion='off'] .orbit,
:root[data-motion='off'] .planet-in,
:root[data-motion='off'] .hero-text > *,
:root[data-motion='off'] .visual {
  animation: none;
}

@media (min-width: 881px) {
  :root[data-hero-layout='left'] .hero-grid {
    grid-template-columns: 0.85fr 1.15fr;
  }

  :root[data-hero-layout='left'] .visual {
    order: -1;
  }
}

/* tengah: foto di atas, teks rata tengah (di HP memang selalu begini) */
:root[data-hero-layout='center'] .hero-grid {
  grid-template-columns: 1fr;
  gap: 36px;
  text-align: center;
}

:root[data-hero-layout='center'] .visual {
  order: -1;
  max-width: 320px;
}

:root[data-hero-layout='center'] .tagline {
  margin-left: auto;
  margin-right: auto;
}

:root[data-hero-layout='center'] .actions,
:root[data-hero-layout='center'] .stats {
  justify-content: center;
}

:root[data-hero-layout='center'] .stat {
  text-align: left;
}

@media (prefers-reduced-motion: reduce) {
  :root[data-shape] .circle,
  .dot::after,
  .caret,
  .glow,
  .orbit,
  .planet-in,
  .hero-text > *,
  .visual {
    animation: none;
  }
}

@media (max-width: 880px) {
  .hero-grid {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .visual {
    order: -1;
    max-width: 300px;
  }

  .tagline {
    margin-left: auto;
    margin-right: auto;
  }

  .actions,
  .stats {
    justify-content: center;
  }

  .stat {
    text-align: left;
  }
}

@media (max-width: 480px) {
  .stat {
    width: 100%;
  }
}
</style>
