import { reactive } from 'vue'
import { profile as localProfile } from './data/profile'
import { featuredProjects, projects } from './data/projects'
import { organizations, committees, internships } from './data/experience'
import { education } from './data/education'
import { publications, blogPosts } from './data/publications'

// Konten yang bisa diubah dari /admin. Dimulai dengan data lokal (src/data/), lalu diganti
// data Supabase kalau tersedia. Tiap bagian berdiri sendiri: tabel yang kosong, belum dibuat,
// atau gagal dimuat tidak menimpa data lokal bagian itu, dan tidak mengganggu bagian lain.
export const content = reactive({
  status: { ...localProfile.status },
  // teks profil yang bisa diubah dari admin; sisanya (nama, foto, fakta) tetap dari data lokal
  profile: {
    roles: localProfile.roles,
    tagline: localProfile.tagline,
    about: localProfile.about,
    cv: localProfile.cv
  },
  featuredProjects,
  projects,
  internships,
  education,
  organizations,
  committees,
  publications,
  blogPosts,
  source: 'local'
})

// ---------- Pemetaan baris tabel <-> bentuk data situs ----------
const en = (v) => (v && typeof v === 'object' ? v.en : v) || ''
const id = (v) => (v && typeof v === 'object' ? v.id : v) || ''
// teks ID kosong = sama dengan EN
const bi = (e, i) => (i && i !== e ? { en: e, id: i } : e)
// baris tanpa kolom `published` (sebelum migrasi) dianggap tampil
const shown = (r) => r.published !== false

// paragraf dipisah baris kosong; bahasa ID kosong = pakai EN
function paragraphs(textEn, textId) {
  const split = (t) => (t || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  const e = split(textEn)
  const i = split(textId)
  return e.map((p, k) => bi(p, i[k]))
}

export function featuredFromRow(r) {
  return {
    id: r.slug || r.id,
    category: r.category || 'web',
    title: bi(r.title_en, r.title_id),
    client: bi(r.client_en, r.client_id),
    period: bi(r.period_en, r.period_id),
    summary: bi(r.summary_en, r.summary_id),
    points: r.points || [],
    stack: r.tools || [],
    images: r.images || []
  }
}

export function projectFromRow(r) {
  return {
    title: bi(r.title_en, r.title_id),
    category: r.category || 'web',
    description: bi(r.summary_en, r.summary_id),
    tools: r.tools || [],
    image: r.images?.[0]?.src || null,
    links: r.links || []
  }
}

const activityFromRow = (r) => ({ name: bi(r.name_en, r.name_id), role: bi(r.role_en, r.role_id), image: r.image })

const publicationFromRow = (r) => ({
  type: bi(r.type_en, r.type_id),
  title: r.title,
  source: r.source,
  date: bi(r.date_en, r.date_id),
  href: r.href
})

const blogFromRow = (r) => ({ platform: r.source, title: r.title, href: r.href })

const internshipFromRow = (r) => ({
  company: r.company,
  logo: r.logo,
  role: bi(r.role_en, r.role_id),
  period: bi(r.period_en, r.period_id),
  location: r.location,
  description: bi(r.description_en, r.description_id),
  highlights: r.highlights || [],
  projects: r.project_slugs || [],
  certificate: r.certificate
})

const educationFromRow = (r) => ({
  school: r.school,
  degree: bi(r.degree_en, r.degree_id),
  meta: r.meta_en ? bi(r.meta_en, r.meta_id) : null,
  location: r.location,
  period: bi(r.period_en, r.period_id),
  current: r.current,
  logo: r.logo,
  initials: r.initials
})

// Data lokal sebagai baris tabel (dipakai tombol "Impor data lokal" di /admin)
export function localRows() {
  const projectRows = [
    ...featuredProjects.map((p, i) => ({
      slug: p.id,
      featured: true,
      sort: i,
      category: p.category,
      title_en: en(p.title),
      title_id: id(p.title),
      client_en: en(p.client),
      client_id: id(p.client),
      period_en: en(p.period),
      period_id: id(p.period),
      summary_en: en(p.summary),
      summary_id: id(p.summary),
      points: p.points,
      tools: p.stack,
      images: p.images,
      links: []
    })),
    ...projects.map((p, i) => ({
      featured: false,
      sort: i,
      category: p.category,
      title_en: en(p.title),
      title_id: id(p.title),
      summary_en: en(p.description),
      summary_id: id(p.description),
      points: [],
      tools: p.tools,
      images: p.image ? [{ src: p.image, kind: 'desktop' }] : [],
      links: p.links
    }))
  ]

  const activityRows = [
    ...organizations.map((o, i) => ({ kind: 'organization', sort: i, ...activityRow(o) })),
    ...committees.map((c, i) => ({ kind: 'committee', sort: i, ...activityRow(c) }))
  ]

  const writingRows = [
    ...publications.map((p, i) => ({
      kind: 'publication',
      sort: i,
      title: p.title,
      type_en: en(p.type),
      type_id: id(p.type),
      source: p.source,
      date_en: en(p.date),
      date_id: id(p.date),
      href: p.href
    })),
    ...blogPosts.map((b, i) => ({ kind: 'blog', sort: i, title: b.title, source: b.platform, href: b.href }))
  ]

  const experienceRows = internships.map((j, i) => ({
    sort: i,
    company: j.company,
    logo: j.logo,
    role_en: en(j.role),
    role_id: id(j.role),
    period_en: en(j.period),
    period_id: id(j.period),
    location: j.location,
    description_en: en(j.description),
    description_id: id(j.description),
    highlights: j.highlights,
    project_slugs: j.projects,
    certificate: j.certificate
  }))

  const educationRows = education.map((e, i) => ({
    sort: i,
    school: e.school,
    degree_en: en(e.degree),
    degree_id: id(e.degree),
    meta_en: en(e.meta),
    meta_id: id(e.meta),
    location: e.location,
    period_en: en(e.period),
    period_id: id(e.period),
    current: e.current,
    logo: e.logo,
    initials: e.initials
  }))

  return {
    projects: projectRows,
    activities: activityRows,
    writings: writingRows,
    experiences: experienceRows,
    education: educationRows
  }
}

function activityRow(a) {
  return { name_en: en(a.name), name_id: id(a.name), role_en: en(a.role), role_id: id(a.role), image: a.image }
}

// ---------- Muat dari Supabase ----------
export async function loadContent() {
  // tanpa env Supabase, library-nya tidak perlu diunduh sama sekali
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return

  let supabase
  try {
    // dimuat terpisah supaya halaman pertama tetap ringan
    ;({ supabase } = await import('./lib/supabase'))
  } catch (err) {
    console.warn('Supabase gagal dimuat, memakai data lokal:', err.message || err)
    return
  }

  const rowsOf = async (table, single = false) => {
    let q = supabase.from(table).select('*')
    q = single ? q.eq('id', 1).maybeSingle() : q.order('sort')
    const { data, error } = await q
    if (error) {
      console.warn(`Tabel ${table} gagal dimuat, memakai data lokal:`, error.message)
      return null
    }
    return data
  }

  const [settings, projectRows, activityRows, writingRows, experienceRows, educationRows] = await Promise.all([
    rowsOf('site_settings', true),
    rowsOf('projects'),
    rowsOf('activities'),
    rowsOf('writings'),
    rowsOf('experiences'),
    rowsOf('education')
  ])

  if (settings) {
    content.status = {
      show: settings.status_show,
      text: bi(settings.status_en, settings.status_id)
    }
    if (settings.tagline_en) content.profile.tagline = bi(settings.tagline_en, settings.tagline_id)
    if (settings.about_en) content.profile.about = paragraphs(settings.about_en, settings.about_id)
    if (settings.roles?.length) content.profile.roles = settings.roles
    if (settings.cv_url) content.profile.cv = settings.cv_url
  }

  // Tabel yang masih kosong tidak menimpa data lokal (misalnya sebelum impor pertama).
  // Yang disembunyikan disaring sesudahnya, jadi menyembunyikan semuanya tetap menyembunyikan semuanya.
  if (projectRows?.length) {
    const visible = projectRows.filter(shown)
    content.featuredProjects = visible.filter((r) => r.featured).map(featuredFromRow)
    content.projects = visible.filter((r) => !r.featured).map(projectFromRow)
  }

  if (activityRows?.length) {
    const visible = activityRows.filter(shown)
    content.organizations = visible.filter((r) => r.kind === 'organization').map(activityFromRow)
    content.committees = visible.filter((r) => r.kind === 'committee').map(activityFromRow)
  }

  if (writingRows?.length) {
    const visible = writingRows.filter(shown)
    content.publications = visible.filter((r) => r.kind === 'publication').map(publicationFromRow)
    content.blogPosts = visible.filter((r) => r.kind === 'blog').map(blogFromRow)
  }

  if (experienceRows?.length) content.internships = experienceRows.filter(shown).map(internshipFromRow)
  if (educationRows?.length) content.education = educationRows.filter(shown).map(educationFromRow)

  if ([settings, projectRows, activityRows, writingRows, experienceRows, educationRows].some(Boolean)) {
    content.source = 'supabase'
  }
}
