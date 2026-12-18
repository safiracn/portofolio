import { reactive } from 'vue'
import { profile as localProfile, socials as localSocials, contact as localContact } from './data/profile'
import { tools as localTools, softSkills as localSoftSkills, languages as localLanguages } from './data/skills'
import { featuredProjects, projects } from './data/projects'
import { organizations, committees, internships } from './data/experience'
import { education } from './data/education'
import { publications, blogPosts } from './data/publications'
import { applyDesign, isPreview, DESIGN_DEFAULT } from './design'

// Konten yang bisa diubah dari /admin. Dimulai dengan data lokal (src/data/), lalu diganti
// data Supabase kalau tersedia. Tiap bagian berdiri sendiri: tabel yang kosong, belum dibuat,
// atau gagal dimuat tidak menimpa data lokal bagian itu, dan tidak mengganggu bagian lain.
export const content = reactive({
  status: { ...localProfile.status },
  profile: {
    firstName: localProfile.firstName,
    lastName: localProfile.lastName,
    photo: localProfile.photo,
    roles: localProfile.roles,
    tagline: localProfile.tagline,
    about: localProfile.about,
    cv: localProfile.cv,
    facts: localProfile.facts
  },
  socials: localSocials,
  contact: { ...localContact },
  tools: localTools,
  softSkills: localSoftSkills,
  languages: localLanguages,
  // teks antarmuka yang diganti dari admin: { 'nav.about': { en, id } }
  texts: {},
  // id section yang disembunyikan dari admin
  hiddenSections: [],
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

export const fullName = () => `${content.profile.firstName} ${content.profile.lastName}`.trim()

// Tautan dari database hanya boleh http(s), mailto, tel, atau alamat di situs ini.
// Mencegah `javascript:` ikut tersimpan lalu jalan saat pengunjung mengklik.
export function safeUrl(href) {
  const v = String(href || '').trim()
  if (/^(https?:|mailto:|tel:)/i.test(v) || /^[/#](?!\/)/.test(v)) return v
  return null
}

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
    links: (r.links || []).map((l) => ({ ...l, href: safeUrl(l.href) })).filter((l) => l.href)
  }
}

const activityFromRow = (r) => ({
  name: bi(r.name_en, r.name_id),
  role: bi(r.role_en, r.role_id),
  image: r.image,
  certificate: safeUrl(r.certificate)
})

const publicationFromRow = (r) => ({
  type: bi(r.type_en, r.type_id),
  title: r.title,
  source: r.source,
  date: bi(r.date_en, r.date_id),
  href: safeUrl(r.href)
})

const blogFromRow = (r) => ({ platform: r.source, title: r.title, href: safeUrl(r.href) })

const internshipFromRow = (r) => ({
  company: r.company,
  logo: r.logo,
  role: bi(r.role_en, r.role_id),
  period: bi(r.period_en, r.period_id),
  location: r.location,
  description: bi(r.description_en, r.description_id),
  highlights: r.highlights || [],
  projects: r.project_slugs || [],
  certificate: safeUrl(r.certificate)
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
  return {
    name_en: en(a.name),
    name_id: id(a.name),
    role_en: en(a.role),
    role_id: id(a.role),
    image: a.image,
    certificate: a.certificate || null
  }
}

// ---------- Pengaturan situs (kolom `extra` di site_settings) ----------
// Kunci yang tidak ada di `extra` tetap memakai data lokal.
function applyExtra(x) {
  const p = content.profile
  if (x.first_name) p.firstName = x.first_name
  if (x.last_name !== undefined && x.first_name) p.lastName = x.last_name
  if (x.photo) p.photo = x.photo
  if (Array.isArray(x.facts)) p.facts = x.facts.filter((f) => f.value)
  if (Array.isArray(x.socials)) {
    content.socials = x.socials
      .map((s) => ({ ...s, href: safeUrl(s.href) }))
      .filter((s) => s.label && s.href)
  }
  const c = content.contact
  if (x.whatsapp !== undefined) c.whatsapp = String(x.whatsapp).replace(/\D/g, '')
  if (x.whatsapp_display !== undefined) c.whatsappDisplay = x.whatsapp_display
  if (x.email !== undefined) c.email = x.email
  if (x.address !== undefined) c.address = x.address
  // peta hanya dari Google Maps embed
  if (x.map_embed !== undefined) {
    c.mapEmbedSrc = /^https:\/\/www\.google\.com\/maps\/embed/.test(x.map_embed) ? x.map_embed : ''
  }
  if (Array.isArray(x.tools)) content.tools = x.tools.filter((t) => t.label)
  if (Array.isArray(x.soft_skills)) content.softSkills = x.soft_skills.filter((s) => s.en)
  if (Array.isArray(x.languages)) content.languages = x.languages.filter((l) => l.name?.en)
  if (x.texts && typeof x.texts === 'object') content.texts = x.texts
  if (Array.isArray(x.hidden_sections)) content.hiddenSections = x.hidden_sections
  // di iframe pratinjau /admin > Desain, desain datang dari halaman admin, bukan dari database
  if (!isPreview) applyDesign(x.design)
}

// Isi awal form pengaturan di /admin: data lokal dalam bentuk yang sama dengan `extra`
export function localExtra() {
  const clone = (v) => JSON.parse(JSON.stringify(v))
  return {
    first_name: localProfile.firstName,
    last_name: localProfile.lastName,
    photo: localProfile.photo,
    facts: clone(localProfile.facts),
    socials: localSocials.map((s) => ({ label: s.label, href: s.href, brand: s.brand || '', image: s.image || null })),
    whatsapp: localContact.whatsapp,
    whatsapp_display: localContact.whatsappDisplay,
    email: localContact.email,
    address: localContact.address,
    map_embed: localContact.mapEmbedSrc,
    design: { ...DESIGN_DEFAULT },
    tools: localTools.map((t) => ({ label: t.label, brand: t.brand || '', image: t.image || null })),
    soft_skills: clone(localSoftSkills),
    languages: clone(localLanguages),
    texts: {},
    hidden_sections: []
  }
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
    if (safeUrl(settings.cv_url)) content.profile.cv = settings.cv_url
    applyExtra(settings.extra || {})
  }

  // Tabel yang berhasil dimuat selalu menang, walau hasilnya kosong: database tidak mengirim baris
  // yang disembunyikan ke pengunjung, jadi "semua disembunyikan" juga tiba sebagai daftar kosong.
  // Data lokal hanya dipakai kalau tabelnya gagal dimuat atau belum dibuat (null).
  // Section yang isinya kosong disembunyikan oleh PortfolioSite.
  if (projectRows) {
    const visible = projectRows.filter(shown)
    content.featuredProjects = visible.filter((r) => r.featured).map(featuredFromRow)
    content.projects = visible.filter((r) => !r.featured).map(projectFromRow)
  }

  if (activityRows) {
    const visible = activityRows.filter(shown)
    content.organizations = visible.filter((r) => r.kind === 'organization').map(activityFromRow)
    content.committees = visible.filter((r) => r.kind === 'committee').map(activityFromRow)
  }

  if (writingRows) {
    const visible = writingRows.filter(shown)
    content.publications = visible.filter((r) => r.kind === 'publication').map(publicationFromRow)
    content.blogPosts = visible.filter((r) => r.kind === 'blog').map(blogFromRow)
  }

  if (experienceRows) content.internships = experienceRows.filter(shown).map(internshipFromRow)
  if (educationRows) content.education = educationRows.filter(shown).map(educationFromRow)

  if ([settings, projectRows, activityRows, writingRows, experienceRows, educationRows].some(Boolean)) {
    content.source = 'supabase'
  }
}
