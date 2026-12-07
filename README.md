# Safira Choirun Nisa', Personal Portfolio

A single-page portfolio for an Information Systems student and full stack developer: internship work on client back office systems, other projects, writing, campus organizations, and a contact form.

**Live site:** [portofoliosafira.vercel.app](https://portofoliosafira.vercel.app)

![Vue](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)

---

## Design

Clean white and royal blue, one font (Plus Jakarta Sans), cards with thin borders, brand logos for tools and links. Motion is limited to hover states. Light and dark themes both work, and the theme follows the visitor's system setting until they switch it.

## Languages

The site is in English and Indonesian. The `EN | ID` switch in the navbar changes every text on the page; the choice is saved in the browser, and the first visit follows the browser language. Interface labels live in `src/i18n.js`; content texts in `src/data/` are written as `{ en: '...', id: '...' }` (a plain string is used for text that is the same in both languages).

## Sections

| Section | Description |
|---|---|
| **Home** | Name, typed roles, status badge (`profile.status.show` turns it on or off), CV download, social links, and counts |
| **Tools strip** | Two rows of tool logos scrolling in opposite directions; pauses on hover |
| **About** | Summary, quick facts, soft skills, languages, and education as a route map |
| **Work experience** | Internship at PT. ORDO Teknologi Karya, with links to its projects |
| **Projects** | Internship projects as a showcase with a screenshot switcher, then other projects with filters, links shown on each card (no popups) |
| **Publications and blog** | Published research and articles |
| **Organization and committees** | Organization and committee cards with photos |
| **Contact** | WhatsApp, email, address with map, and a working message form |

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
| Internship projects and other projects | `src/data/projects.js` |
| Tools, soft skills, languages | `src/data/skills.js` |
| Education | `src/data/education.js` |
| Publications and blog posts | `src/data/publications.js` |

Project screenshots are in `public/images/projects/`. Screenshots of client systems must have client figures and customer names blurred before they go here.

## Backoffice (`/admin`)

Projects, organizations, committees, publications, blog posts, and the hero status badge can be edited at `/admin` once Supabase is connected. Until then (or if Supabase is unreachable) the site shows the data in `src/data/`. Profile, education, and skills stay in code.

One-time setup:

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor** > New query > paste `supabase/schema.sql` > Run. It creates the tables, the access rules (anyone can read, only the admin email can write), and the `portfolio` image bucket. The admin email is set in `public.is_admin()` in that file and in `ADMIN_EMAIL` in `src/admin/AdminApp.vue`.
3. **Authentication > Users** > Add user > the admin email (sign-ups from the site are off).
4. **Authentication > URL Configuration**: Site URL = the live site, and add `http://localhost:5173/admin` and `https://<live site>/admin` to Redirect URLs.
5. **Project Settings > API**: copy the Project URL and the `anon` public key into `.env.local` (see `.env.example`) and into Vercel > Settings > Environment Variables. Never use the `service_role` key here.
6. Open `/admin`, sign in with the link sent to the email, then **Pengaturan > Impor data lokal** once to copy `src/data/` into the database.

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
    AppIcon.vue                    -> UI icons and brand logos
    NavBar.vue                     -> section links, language switch, theme switch, phone menu
    HomeSection.vue
    AboutSection.vue
    ExperienceSection.vue
    ProjectsSection.vue            -> internship showcase and other projects catalog
    ToolMarquee.vue                -> scrolling tool logos
    PublicationBlogSection.vue
    OrganizationCommitteeSection.vue
    ContactSection.vue
    BackToTop.vue                  -> floating button with a reading-progress ring
  data/                            -> all portfolio content (EN and ID)
  i18n.js                          -> current language, EN/ID switch, interface labels
  content.js                       -> editable content: local data first, then Supabase
  lib/supabase.js                  -> Supabase client (only when env vars are set)
  admin/                           -> /admin backoffice (login, editors, image upload)
supabase/schema.sql                -> tables, access rules, and image bucket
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
