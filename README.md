# Safira Choirun Nisa', Personal Portfolio

A single-page portfolio for an Information Systems student and full stack developer: internship work on client back office systems, other projects, writing, campus organizations, and a contact form.

**Live site:** [portofoliosafira.vercel.app](https://portofoliosafira.vercel.app)

![Vue](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)

---

## Design

Editorial, like a printed report: off-white paper, near-black ink, and one deep blue accent. Headings use Newsreader (a serif made for reading), body text uses Plus Jakarta Sans. Every section opens with a thin rule, an italic section number, and a serif title. Motion is limited to hover states. Light and dark themes both work, and the theme follows the visitor's system setting until they switch it.

## Sections

| Section | Description |
|---|---|
| **Home** | Name, role, CV download, and links |
| **01 About** | Summary, quick facts, education, tools, soft skills, and languages |
| **02 Experience** | Internship at PT. ORDO Teknologi Karya, with links to the projects from it |
| **03 Selected work** | Four internship case studies with real screenshots, then an index of other projects (opens a detail dialog) |
| **04 Writing** | Publications and blog posts |
| **05 Organization and committees** | Organizations with photos, committees as a compact list |
| **06 Contact** | Email, WhatsApp, address, and a working message form |

## Tech Stack

- **[Vue 3](https://vuejs.org/)**, Composition API with `<script setup>`
- **[Vite](https://vitejs.dev/)** for the dev server and build
- **[EmailJS](https://www.emailjs.com/)** sends contact form messages to my email with no backend
- Plain CSS with custom properties for the design tokens
- Content lives in `src/data/`, separate from the components

## Editing content

| To change | Edit |
|---|---|
| Name, intro, facts, links, contact | `src/data/profile.js` |
| Internship (add the certificate path to `certificate` when it arrives) | `src/data/experience.js` |
| Organizations and committees | `src/data/experience.js` |
| Case studies and other projects | `src/data/projects.js` |
| Tools, soft skills, languages | `src/data/skills.js` |
| Education | `src/data/education.js` |
| Publications and blog posts | `src/data/publications.js` |

Project screenshots are in `public/images/projects/`. Screenshots of client systems must have client figures and customer names blurred before they go here.

## Getting Started

Requires [Node.js](https://nodejs.org/) 18 or later.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

## Deployment

Deployed on [Vercel](https://vercel.com/) with `npm run build` and the `dist` output directory. Every push to the main branch triggers a new deployment.

## Project Structure

```
src/
  components/
    NavBar.vue                     -> section links, active section, theme switch, phone menu
    HomeSection.vue
    AboutSection.vue
    ExperienceSection.vue
    ProjectsSection.vue            -> case studies, project index, detail dialog
    PublicationBlogSection.vue
    OrganizationCommitteeSection.vue
    ContactSection.vue
    BackToTop.vue                  -> floating button with a reading-progress ring
  data/                            -> all portfolio content
  utils/richText.js                -> renders **bold** text without v-html
  App.vue                          -> page layout, footer, scroll-spy for the nav
  main.js
  style.css                        -> design tokens and shared styles
public/
  cv/                              -> CV file
  images/                          -> photos, project screenshots, organization photos
```

## Contact

- **LinkedIn:** [safiracn](https://www.linkedin.com/in/safiracn)
- **GitHub:** [@safiracn](https://github.com/safiracn)
- **Instagram:** [@safiracn_](https://www.instagram.com/safiracn_)
- **Email:** firafizua@gmail.com

---

© 2026 Safira Choirun Nisa'
