<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NavBar from './components/NavBar.vue'
import HomeSection from './components/HomeSection.vue'
import AboutSection from './components/AboutSection.vue'
import ExperienceSection from './components/ExperienceSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import PublicationBlogSection from './components/PublicationBlogSection.vue'
import OrganizationCommitteeSection from './components/OrganizationCommitteeSection.vue'
import ContactSection from './components/ContactSection.vue'
import BackToTop from './components/BackToTop.vue'
import { profile } from './data/profile'

// Urutan semua section di halaman (dipakai untuk menentukan menu aktif)
const sectionIds = ['home', 'about', 'experience', 'work', 'writing', 'organization', 'contact']

// Satu menu bisa mewakili beberapa section (`covers`). Hero tidak punya menu.
const navSections = [
  { id: 'about', label: 'About', covers: ['about'] },
  { id: 'experience', label: 'Experience', covers: ['experience'] },
  { id: 'work', label: 'Work', covers: ['work', 'writing'] },
  { id: 'organization', label: 'Organization', covers: ['organization'] },
  { id: 'contact', label: 'Contact', covers: ['contact'] }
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

  <BackToTop />
</template>

<style scoped>
.footer {
  padding: 28px var(--gutter) 32px;
  border-top: 1px solid var(--rule);
  text-align: center;
}

.footer p {
  font-size: 0.85rem;
  color: var(--ink-3);
}

/* ruang supaya teks tidak tertutup tombol back to top di HP */
@media (max-width: 640px) {
  .footer {
    padding-bottom: 88px;
  }
}
</style>
