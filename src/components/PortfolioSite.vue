<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NavBar from './NavBar.vue'
import HomeSection from './HomeSection.vue'
import AboutSection from './AboutSection.vue'
import ExperienceSection from './ExperienceSection.vue'
import ProjectsSection from './ProjectsSection.vue'
import PublicationBlogSection from './PublicationBlogSection.vue'
import OrganizationCommitteeSection from './OrganizationCommitteeSection.vue'
import ContactSection from './ContactSection.vue'
import BackToTop from './BackToTop.vue'
import ToolMarquee from './ToolMarquee.vue'
import ImageLightbox from './ImageLightbox.vue'
import { profile } from '../data/profile'
import { loadContent } from '../content'

// Urutan semua section di halaman (dipakai untuk menentukan menu aktif)
const sectionIds = ['home', 'about', 'experience', 'projects', 'publication', 'organization', 'contact']

// Satu menu bisa mewakili beberapa section (`covers`). Hero tidak punya menu.
// `label` berisi kunci kamus di i18n.js.
const navSections = [
  { id: 'about', label: 'nav.about', covers: ['about'] },
  { id: 'experience', label: 'nav.experience', covers: ['experience'] },
  { id: 'projects', label: 'nav.projects', covers: ['projects', 'publication'] },
  { id: 'organization', label: 'nav.organization', covers: ['organization'] },
  { id: 'contact', label: 'nav.contact', covers: ['contact'] }
]

const year = new Date().getFullYear()
const activeSection = ref('')
let ticking = false

// Section aktif = section terakhir yang bagian atasnya sudah melewati 40% tinggi layar.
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
  // konten dari Supabase (kalau sudah diisi); sampai selesai, data lokal yang tampil
  loadContent().then(() => requestAnimationFrame(updateActive))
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
  <NavBar :sections="navSections" :active="activeSection" />

  <main>
    <HomeSection />
    <ToolMarquee />
    <AboutSection />
    <ExperienceSection />
    <ProjectsSection />
    <PublicationBlogSection />
    <OrganizationCommitteeSection />
    <ContactSection />
  </main>

  <footer class="footer">
    <p>&copy; {{ year }} by {{ profile.fullName }}</p>
  </footer>

  <ImageLightbox />
  <BackToTop />
</template>

<style scoped>
.footer {
  padding: 28px var(--gutter) 32px;
  border-top: 1px solid var(--border);
  background: var(--surface);
  text-align: center;
}

.footer p {
  font-size: 0.85rem;
  color: var(--text-3);
}

/* ruang supaya teks tidak tertutup tombol back to top di HP */
@media (max-width: 640px) {
  .footer {
    padding-bottom: 88px;
  }
}
</style>
