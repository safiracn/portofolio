<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import NavBar from './components/NavBar.vue'
import HomeSection from './components/HomeSection.vue'
import AboutSection from './components/AboutSection.vue'
import EducationSection from './components/EducationSection.vue'
import SkillsSection from './components/SkillsSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import PublicationBlogSection from './components/PublicationBlogSection.vue'
import OrganizationCommitteeSection from './components/OrganizationCommitteeSection.vue'
import ContactSection from './components/ContactSection.vue'

// Urutan semua section di halaman (dipakai untuk menentukan section aktif)
const sectionIds = ['home', 'about', 'education', 'skills', 'projects', 'publication', 'organization', 'contact']

// Menu header dibuat ringkas: satu menu bisa mewakili beberapa section (`covers`).
// Home sengaja tidak ada di menu; di hero tidak ada menu yang menyala.
const navSections = [
  { id: 'about', label: 'About', covers: ['about', 'education'] },
  { id: 'skills', label: 'Skills', covers: ['skills'] },
  { id: 'projects', label: 'Projects', covers: ['projects', 'publication'] },
  { id: 'organization', label: 'Experience', covers: ['organization'] },
  { id: 'contact', label: 'Contact', covers: ['contact'] }
]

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
      <AboutSection v-reveal />
      <EducationSection v-reveal />
      <SkillsSection v-reveal />
      <ProjectsSection v-reveal />
      <PublicationBlogSection v-reveal />
      <OrganizationCommitteeSection v-reveal />
      <ContactSection v-reveal />
    </main>

    <footer class="footer">
      <p>&copy; 2026 by Safira Choirun Nisa'</p>
    </footer>
  </div>
</template>

<style scoped>
.footer {
  padding: 32px 8vw 40px;
  text-align: center;
  border-top: 1px solid var(--border-subtle);
}

.footer p {
  font-size: 0.82rem;
  color: var(--text-muted);
}
</style>
