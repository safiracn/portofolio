import { reactive } from 'vue'
import { profile } from './data/profile'
import { featuredProjects, projects } from './data/projects'
import { organizations, committees } from './data/experience'
import { publications, blogPosts } from './data/publications'

// Konten yang bisa diubah dari /admin. Dimulai dengan data lokal (src/data/), lalu diganti
// data Supabase kalau tersedia. Kalau Supabase mati / belum diisi, data lokal tetap tampil.
export const content = reactive({
  status: { ...profile.status },
  featuredProjects,
  projects,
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

export function featuredFromRow(r) {
  return {
    id: r.slug || r.id,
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

// Data lokal sebagai baris tabel (dipakai tombol "Impor data lokal" di /admin)
export function localRows() {
  const projectRows = [
    ...featuredProjects.map((p, i) => ({
      slug: p.id,
      featured: true,
      sort: i,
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

  return { projectRows, activityRows, writingRows }
}

function activityRow(a) {
  return { name_en: en(a.name), name_id: id(a.name), role_en: en(a.role), role_id: id(a.role), image: a.image }
}

// ---------- Muat dari Supabase ----------
export async function loadContent() {
  // tanpa env Supabase, library-nya tidak perlu diunduh sama sekali
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return

  try {
    // dimuat terpisah supaya halaman pertama tetap ringan
    const { supabase } = await import('./lib/supabase')
    const [settings, projectRes, activityRes, writingRes] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('projects').select('*').eq('published', true).order('sort'),
      supabase.from('activities').select('*').order('sort'),
      supabase.from('writings').select('*').order('sort')
    ])

    for (const res of [settings, projectRes, activityRes, writingRes]) {
      if (res.error) throw res.error
    }

    if (settings.data) {
      content.status = {
        show: settings.data.status_show,
        text: bi(settings.data.status_en, settings.data.status_id)
      }
    }

    // Tabel yang masih kosong tidak menimpa data lokal (misalnya sebelum impor pertama)
    const rows = projectRes.data
    if (rows.length) {
      content.featuredProjects = rows.filter((r) => r.featured).map(featuredFromRow)
      content.projects = rows.filter((r) => !r.featured).map(projectFromRow)
    }

    if (activityRes.data.length) {
      content.organizations = activityRes.data.filter((r) => r.kind === 'organization').map(activityFromRow)
      content.committees = activityRes.data.filter((r) => r.kind === 'committee').map(activityFromRow)
    }

    if (writingRes.data.length) {
      content.publications = writingRes.data.filter((r) => r.kind === 'publication').map(publicationFromRow)
      content.blogPosts = writingRes.data.filter((r) => r.kind === 'blog').map(blogFromRow)
    }

    content.source = 'supabase'
  } catch (err) {
    console.warn('Konten Supabase gagal dimuat, memakai data lokal:', err.message || err)
  }
}
