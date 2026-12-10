<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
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
import { content, fullName, loadContent } from '../content'
import { listenForPreview } from '../design'

// Urutan semua section di halaman (dipakai untuk menentukan menu aktif)
const allSectionIds = ['home', 'about', 'experience', 'projects', 'publication', 'organization', 'contact']

// Section tampil kalau tidak dimatikan di /admin > Tampilan & teks dan isinya tidak kosong
// (mis. semua item disembunyikan dengan ikon mata)
const hasContent = {
  experience: () => content.internships.length > 0,
  projects: () => content.featuredProjects.length + content.projects.length > 0,
  publication: () => content.publications.length + content.blogPosts.length > 0,
  organization: () => content.organizations.length + content.committees.length > 0
}
const shown = (id) => !content.hiddenSections.includes(id) && (hasContent[id]?.() ?? true)
const sectionIds = computed(() => allSectionIds.filter(shown))

// Satu menu bisa mewakili beberapa section (`covers`). Hero tidak punya menu.
// `label` berisi kunci kamus di i18n.js. Menu hilang kalau semua section-nya disembunyikan,
// dan mengarah ke section pertama yang masih tampil.
const allNavSections = [
  { id: 'about', label: 'nav.about', covers: ['about'] },
  { id: 'experience', label: 'nav.experience', covers: ['experience'] },
  { id: 'projects', label: 'nav.projects', covers: ['projects', 'publication'] },
  { id: 'organization', label: 'nav.organization', covers: ['organization'] },
  { id: 'contact', label: 'nav.contact', covers: ['contact'] }
]
const navSections = computed(() =>
  allNavSections
    .map((s) => ({ ...s, covers: s.covers.filter(shown) }))
    .filter((s) => s.covers.length)
    .map((s) => ({ ...s, id: s.covers[0] }))
)

const year = new Date().getFullYear()
const activeSection = ref('')
let ticking = false

// Section aktif = section terakhir yang bagian atasnya sudah melewati 40% tinggi layar.
function updateActive() {
  ticking = false
  const y = window.scrollY
  const probe = y + window.innerHeight * 0.4
  const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 4

  const ids = sectionIds.value
  let section = ids[0]
  if (atBottom) {
    section = ids[ids.length - 1]
  } else {
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el && el.offsetTop <= probe) section = id
    }
  }

  const item = navSections.value.find((s) => s.covers.includes(section))
  activeSection.value = item ? item.id : ''
}

function onScroll() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(updateActive)
  }
}

onMounted(() => {
  // di iframe pratinjau /admin > Desain: terima desain dari halaman admin
  listenForPreview()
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
    <AboutSection v-if="shown('about')" />
    <ExperienceSection v-if="shown('experience')" />
    <ProjectsSection v-if="shown('projects')" />
    <PublicationBlogSection v-if="shown('publication')" />
    <OrganizationCommitteeSection v-if="shown('organization')" />
    <ContactSection v-if="shown('contact')" />
  </main>

  <footer class="footer">
    <p>&copy; {{ year }} by {{ fullName() }}</p>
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
