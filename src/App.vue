<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NavBar from './components/NavBar.vue'
import HomeSection from './components/HomeSection.vue'
import AboutSection from './components/AboutSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import PublicationBlogSection from './components/PublicationBlogSection.vue'
import OrganizationCommitteeSection from './components/OrganizationCommitteeSection.vue'
import ContactSection from './components/ContactSection.vue'
import ToolMarquee from './components/ToolMarquee.vue'
import BackToTop from './components/BackToTop.vue'
import AppIcon from './components/AppIcon.vue'
import { profile, socials } from './data/profile'

// Urutan semua section di halaman (dipakai untuk menentukan section aktif)
const sectionIds = ['home', 'about', 'projects', 'publication', 'organization', 'contact']

// Menu header dibuat ringkas: satu menu bisa mewakili beberapa section (`covers`).
// Home sengaja tidak ada di menu; di hero tidak ada menu yang menyala.
const navSections = [
  { id: 'about', label: 'About', covers: ['about'] },
  { id: 'projects', label: 'Projects', covers: ['projects', 'publication'] },
  { id: 'organization', label: 'Experience', covers: ['organization'] },
  { id: 'contact', label: 'Contact', covers: ['contact'] }
]

const year = new Date().getFullYear()

const activeSection = ref('')
let ticking = false

// Section aktif = section terakhir yang bagian atasnya sudah melewati 40% tinggi layar.
// Dihitung langsung dari posisi scroll, jadi tetap benar setelah reload / scroll cepat.
function updateActive() {
  ticking = false
  const y = window.scrollY
  const probe = y + window.innerHeight * 0.4
  const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 4

  let section = sectionIds[0]
  if (atBottom) {
    section = sectionIds[sectionIds.length - 1]
  } else {
    for (const id of sectionIds) {
      const el = document.getElementById(id)
      if (el && el.offsetTop <= probe) section = id
    }
  }

  // petakan section ke menu yang mewakilinya ('' = tidak ada, misalnya di hero)
  const item = navSections.find((s) => s.covers.includes(section))
  activeSection.value = item ? item.id : ''
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(updateActive)
  }
}

onMounted(() => {
  updateActive()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <div class="app">
    <NavBar :sections="navSections" :active="activeSection" />

    <main>
      <HomeSection />
      <ToolMarquee />
      <AboutSection v-reveal />
      <ProjectsSection v-reveal />
      <PublicationBlogSection v-reveal />
      <OrganizationCommitteeSection v-reveal />
      <ContactSection v-reveal />
    </main>

    <footer class="footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <strong>{{ profile.fullName }}</strong>
          <p>&copy; {{ year }} · Built with Vue &amp; Vite</p>
        </div>

        <div class="footer-socials">
          <a
            v-for="s in socials"
            :key="s.label"
            :href="s.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="s.label"
            :title="s.label"
          >
            <img v-if="s.image" :src="s.image" alt="" />
            <AppIcon v-else :brand="s.brand" :size="22" />
          </a>
        </div>
      </div>
    </footer>

    <BackToTop />
  </div>
</template>

<style scoped>
.footer {
  padding: 28px 8vw 32px;
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-surface);
}

.footer-inner {
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.footer-brand strong {
  font-size: 0.95rem;
  font-weight: 700;
}

.footer-brand p {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.footer-socials {
  display: flex;
  gap: 8px;
}

.footer-socials a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-deep);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.footer-socials a:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.footer-socials img {
  width: 22px;
  height: 22px;
  object-fit: contain;
}

@media (max-width: 640px) {
  .footer-inner {
    flex-direction: column;
    text-align: center;
  }
}
</style>
