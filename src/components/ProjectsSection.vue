<script setup>
import { ref, computed } from 'vue'
import AppIcon from './AppIcon.vue'

// Label per kategori (warna badge-nya di CSS .cat-*)
const categories = {
  data: { label: 'Data Analytics' },
  web: { label: 'Web Development' },
  mobile: { label: 'Mobile App' },
  uiux: { label: 'UI/UX Design' },
  desktop: { label: 'Desktop App' },
  pm: { label: 'Project Management' }
}

const projects = [
  {
    title: 'Website Ruang Karya MAN 1 Gresik',
    category: 'web',
    description:
      'Built a web-based marketplace platform for promoting and selling student-produced furniture, fashion products, and handicrafts, with dedicated features for customers and administrators.',
    tools: ['Laravel', 'MVC', 'MySQL'],
    image: '/images/ruangkarya.jpeg',
    links: [
      { label: 'GitHub', href: 'https://github.com/safiracn/Website-Ruang-Karya-MAN-1-Gresik---Kelompok-4---Kelas-IV-B.git' }
    ]
  },
  {
    title: 'MONY - UI/UX Design',
    category: 'uiux',
    description:
      'Created UI/UX designs for a pawn-based savings and loan cooperative application, focusing on intuitive workflows for both members and administrators.',
    tools: ['Figma'],
    image: '/images/monyuiux.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/iRhuO0qTkJZssR2fLd7Sut/PEMMOB?node-id=1018-263&t=DfcPkgTPqBAhr0uI-1' }
    ]
  },
  {
    title: 'MONY - Savings & Loan Cooperative App',
    category: 'mobile',
    description:
      'Developed a mobile application for a pawn-based savings and loan cooperative, enabling members to access financial services and administrators to manage cooperative operations through a structured MVVM architecture.',
    tools: ['Mobile App', 'Flutter', 'MVVM'],
    image: '/images/monymobile.png',
    links: [
      { label: 'View', href: 'https://www.mediafire.com/file/us26zx00zfbop3d/app-release.apk/file' },
      { label: 'GitHub', href: 'https://github.com/safiracn/MONY-APLIKASISIMPANPINJAMBERBASISGADAI.git' }
    ]
  },
  {
    title: 'Cloud Service Usage Impact Analysis',
    category: 'data',
    description:
      'Conducted descriptive and inferential statistical analysis using Jamovi, testing 5 methods including regression, chi-square, t-test, ANOVA, and Mann-Whitney U, then applying SEM-PLS via WarpPLS, finding a significant positive effect of cloud service usage on student academic effectiveness (path coefficient 0.534, p < 0.001, R-squared 0.29).',
    tools: ['Jamovi', 'WarpPLS'],
    image: '/images/statkom.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1hlx-LT9E8BRIjxeDl8fSRRjFNzx2WDJv/view?usp=sharing' }
    ]
  },
  {
    title: 'LOWONG - Job Platform · UI/UX Design',
    category: 'uiux',
    description:
      'Designed a job marketplace platform connecting job seekers and opportunity providers in part-time, freelance, and volunteer categories through a user-friendly and accessible interface.',
    tools: ['Figma'],
    image: '/images/lowong.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/XEgMmO4qARv9hECYTRGb5V/E-BUSINESS?node-id=1237-4905&t=9zxwbYUEXq30n4sD-1' }
    ]
  },
  {
    title: 'LUNARA (Lancar Usaha Rakyat) - UI/UX Design',
    category: 'uiux',
    description:
      'Designed a user-centered interface and user experience for a community business empowerment platform aimed at improving accessibility and usability for small business owners.',
    tools: ['Figma'],
    image: '/images/lunara.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/SzKMPkJSzmgusf1rWK851N/UI-UX-Lunara_Localscape?node-id=0-1&t=XERhwXfMDUj7WYRU-1' }
    ]
  },
  {
    title: 'Lingora - Gamified Sign Language Learning App',
    category: 'uiux',
    description:
      'Designed an AI-powered, gamified sign language learning application for Samsung Solve for Tomorrow 2026. The platform leverages gesture recognition technology to provide real-time feedback, structured learning paths, and interactive challenges, supporting inclusive communication through accessible BISINDO and SIBI learning experiences.',
    tools: ['Design Thinking', 'UI/UX Design'],
    image: '/images/lingora.png',
    links: [
      { label: 'Figma', href: 'https://www.figma.com/design/7RDXzBiiOwW3EM9WPHJjha/SFT-TIM-RAJAWALI?node-id=0-1&t=GZ5L0F2uecI6Cp4I-1' },
      { label: 'Report', href: 'https://drive.google.com/file/d/1mDK18Z1l-GGuRiU7XLP_BbxdRmuEYL1u/view?usp=sharing' }
    ]
  },
  {
    title: 'IT Performance Measurement Dashboard - Wowrack Case Study',
    category: 'data',
    description:
      'Developed an interactive web-based KPI dashboard for measuring IT performance using Wowrack as the case study. The dashboard applies the IT Balanced Scorecard (IT BSC) framework to visualize key performance indicators across Corporate Contribution, Customer Orientation, Operational Excellence, and Future Orientation, supporting performance monitoring and strategic decision-making.',
    tools: ['Website'],
    image: '/images/pkti.jpeg',
   links: [
      { label: 'View', href: 'https://v0-dashboard-deployment-chi.vercel.app/' }
    ]
  },
  {
    title: 'Information System Project Planning – Ruang Karya MAN 1 Gresik',
    category: 'pm',
    description:
      'Developed a comprehensive project management plan for the Ruang Karya MAN 1 Gresik e-commerce website. The project included project charter development, scope definition, work breakdown structure (WBS), scheduling, budgeting, risk management, resource planning, and Agile Scrum sprint planning to ensure effective project execution from initiation to deployment.',
    tools: ['Agile Scrum', 'Notion', 'Gantt Chart', 'Project Charter', 'Work Breakdown Structure (WBS)'],
    image: '/images/mpsi.png',
    links: [
      { label: 'Report', href: 'https://drive.google.com/file/d/1M0C4SWCxx9QmkhuqT84jNC1Tb4R1xyPn/view?usp=sharing' }
    ]
  },
  {
    title: 'Cinema Ticket Booking App',
    category: 'desktop',
    description:
      'Developed a desktop-based cinema ticket booking application that enables users to browse movie schedules, select seats, and manage ticket reservations.',
    tools: ['Java', 'MySQL'],
    image: '/images/basdat.png',
    links: [
      { label: 'GitHub', href: 'https://github.com/safiracn/Project-Basis-Data-Kel-2-II-B.git' }
    ]
  },
    {
    title: 'Personal Portfolio Website',
    category: 'web',
    description:
      'A personal portfolio website built to showcase my journey as an Information System student with a focus on data analytics and fullstack development. Designed with a clean white and royal blue theme, the site presents my profile, education, skills, and a collection of more than 10 projects across web development, mobile development, UI/UX design, and statistical analysis, along with my involvement in campus organizations and committees. Built using Vue 3 and Vite with a component based structure and centralized data management, this project reflects not only my technical execution but also my attention to detail in translating personal branding into a functional, well structured digital presence.',
    tools: ['Vue', 'Vite'],
    image: '/images/portofolio.jpeg',
    links: [
      { label: 'View', href: 'https://portofoliosafira.vercel.app/' },
      { label: 'GitHub', href: 'https://github.com/safiracn/portofolio.git' }
    ]
  },
  {
    title: 'Noona Dalgona - MSME Cashier App',
    category: 'desktop',
    description:
      'Developed a desktop-based cashier application for an MSME to manage sales transactions, order processing, and payment recording efficiently.',
    tools: ['Desktop App', 'Visual Basic .NET'],
    image: '/images/noona.png',
    links: []
  },
]

// Tab filter: "All" + kategori yang benar-benar dipakai, urut sesuai `categories`
const filters = [
  { key: 'all', label: 'All' },
  ...Object.keys(categories)
    .filter((key) => projects.some((p) => p.category === key))
    .map((key) => ({ key, label: categories[key].label }))
]

const activeFilter = ref('all')

const visibleProjects = computed(() =>
  activeFilter.value === 'all'
    ? projects
    : projects.filter((p) => p.category === activeFilter.value)
)

function countFor(key) {
  return key === 'all' ? projects.length : projects.filter((p) => p.category === key).length
}

// Deskripsi panjang dipotong 3 baris, bisa dibuka dengan "Read more"
const LONG_DESC = 170
const expanded = ref({})

function toggle(title) {
  expanded.value[title] = !expanded.value[title]
}
</script>

<template>
  <section id="projects" class="section projects">
    <div class="section-inner">
      <p class="eyebrow">Projects</p>
      <h2 class="section-title">Things I've built</h2>

      <div class="filters" role="tablist" aria-label="Filter projects">
        <button
          v-for="f in filters"
          :key="f.key"
          class="filter-btn"
          :class="{ active: activeFilter === f.key }"
          role="tab"
          :aria-selected="activeFilter === f.key"
          @click="activeFilter = f.key"
        >
          {{ f.label }}
          <span class="filter-count">{{ countFor(f.key) }}</span>
        </button>
      </div>

      <TransitionGroup name="card" tag="div" class="projects-grid">
        <article v-for="p in visibleProjects" :key="p.title" class="project-card">
          <div class="project-image">
            <img v-if="p.image" :src="p.image" :alt="p.title" loading="lazy" />
            <div v-else class="image-placeholder">
              <span>Project Image</span>
            </div>
            <span class="category-badge" :class="'cat-' + p.category">
              {{ categories[p.category].label }}
            </span>
          </div>

          <div class="project-body">
            <h3 class="project-title">{{ p.title }}</h3>

            <p class="project-desc" :class="{ clamped: p.description.length > LONG_DESC && !expanded[p.title] }">
              {{ p.description }}
            </p>
            <button
              v-if="p.description.length > LONG_DESC"
              class="read-more"
              @click="toggle(p.title)"
            >
              {{ expanded[p.title] ? 'Show less' : 'Read more' }}
            </button>

            <div class="card-footer">
              <div class="tool-tags">
                <span v-for="t in p.tools" :key="t" class="tool-tag">{{ t }}</span>
              </div>

              <div v-if="p.links.length" class="project-links">
                <a
                  v-for="(l, i) in p.links"
                  :key="l.href"
                  class="project-link"
                  :class="{ primary: i === 0 }"
                  :href="l.href"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ l.label }}
                  <AppIcon name="external" :size="14" />
                </a>
              </div>
            </div>
          </div>
        </article>
      </TransitionGroup>
    </div>
  </section>
</template>

<style scoped>
/* ---------- Filter tabs ---------- */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: -12px 0 32px;
}

.filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.filter-btn:hover {
  border-color: var(--border-strong);
  color: var(--text-primary);
  transform: translateY(-1px);
}

.filter-btn.active {
  background: var(--blue-accent);
  border-color: var(--blue-accent);
  color: var(--on-accent);
  box-shadow: 0 10px 22px -12px rgba(47, 91, 234, 0.7);
}

.filter-count {
  min-width: 20px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--bg-elevated-2);
  color: var(--blue-accent);
  font-size: 0.72rem;
  text-align: center;
}

.filter-btn.active .filter-count {
  background: rgba(255, 255, 255, 0.22);
  color: var(--on-accent);
}

/* ---------- Grid + card ---------- */
.projects-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.project-card {
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(15, 27, 61, 0.04);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.project-card:hover {
  transform: translateY(-6px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-glow);
}

.project-image {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-elevated);
}

.project-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.project-card:hover .project-image img {
  transform: scale(1.06);
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px dashed var(--border-strong);
}

.image-placeholder span {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.category-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  background: var(--bg-surface);
  box-shadow: var(--shadow-soft);
}

.cat-data    { color: var(--cat-data); }
.cat-web     { color: var(--cat-web); }
.cat-mobile  { color: var(--cat-mobile); }
.cat-uiux    { color: var(--cat-uiux); }
.cat-desktop { color: var(--cat-desktop); }
.cat-pm      { color: var(--cat-pm); }

.category-badge::before {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 6px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: 1px;
}

.project-body {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.project-title {
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.4;
  margin-bottom: 10px;
  transition: color 0.2s ease;
}

.project-card:hover .project-title {
  color: var(--blue-accent);
}

.project-desc {
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--text-secondary);
}

.project-desc.clamped {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.read-more {
  align-self: flex-start;
  margin-top: 6px;
  padding: 0;
  border: none;
  background: none;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--blue-accent);
  cursor: pointer;
}

.read-more:hover {
  text-decoration: underline;
}

.card-footer {
  margin-top: auto;
  padding-top: 18px;
}

.tool-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tool-tag {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px solid var(--border-subtle);
}

.project-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  color: var(--text-primary);
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.project-link:hover {
  border-color: var(--blue-accent);
  color: var(--blue-accent);
  transform: translateY(-2px);
}

.project-link.primary {
  background: var(--blue-accent);
  border-color: var(--blue-accent);
  color: var(--on-accent);
}

.project-link.primary:hover {
  filter: brightness(0.92);
  color: var(--on-accent);
}

/* ---------- Filter transition ---------- */
.card-enter-active,
.card-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.card-enter-from,
.card-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}

.card-leave-active {
  position: absolute;
  visibility: hidden;
}

.card-move {
  transition: transform 0.35s ease;
}

@media (max-width: 640px) {
  .filters {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-right: -6vw;
    padding-right: 6vw;
    padding-bottom: 4px;
    scrollbar-width: none;
  }

  .filters::-webkit-scrollbar {
    display: none;
  }

  .filter-btn {
    flex-shrink: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-card,
  .project-image img,
  .card-enter-active,
  .card-leave-active,
  .card-move {
    transition: none;
  }
}
</style>
