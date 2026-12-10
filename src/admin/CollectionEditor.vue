<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { supabase } from '../lib/supabase'
import { emptyRecord } from './collections'
import FieldInput from './FieldInput.vue'
import { toast } from './toast'

// `item` = bagian alamat sesudah halaman: '' (daftar), 'new' (form baru), atau id baris (form edit).
// Form tampil sebagai halaman sendiri; buka/tutupnya lewat AdminApp supaya tombol kembali browser jalan.
const props = defineProps({
  collection: { type: Object, required: true },
  item: { type: String, default: '' }
})
const emit = defineEmits(['changed', 'open', 'close'])

const rows = ref([])
const loading = ref(false)
const loadError = ref('')
const query = ref('')

const editing = ref(null) // salinan record yang sedang diedit
const openedFor = ref('') // nilai `item` yang dipakai untuk mengisi `editing`
const formError = ref('')
const saving = ref(false)
const busy = ref(0) // jumlah upload yang sedang berjalan

const confirmEl = ref(null)
const toDelete = ref(null)

// ---------- Data ----------
async function load() {
  loading.value = true
  loadError.value = ''
  let q = supabase.from(props.collection.table).select('*').order('sort')
  for (const [k, v] of Object.entries(props.collection.filter)) q = q.eq(k, v)
  const { data, error } = await q
  loading.value = false
  if (error) {
    loadError.value = error.message
    return
  }
  rows.value = data
}

watch(() => props.collection.key, () => {
  query.value = ''
  editing.value = null
  openedFor.value = ''
  load()
}, { immediate: true })

const title = (r) => r[props.collection.titleKey]
const subtitle = (r) => props.collection.subtitle?.(r) || ''
const thumb = (r) => props.collection.thumb?.(r)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return rows.value
  return rows.value.filter((r) => `${title(r)} ${subtitle(r)}`.toLowerCase().includes(q))
})

// ---------- Relasi (mis. proyek magang -> tempat magang) ----------
// Tabel lain menyimpan slug baris ini di kolom array (experiences.project_slugs). Form menampilkannya
// sebagai dropdown; saat disimpan, slug dipindahkan ke baris yang dipilih.
const relField = computed(() => props.collection.fields.find((f) => f.type === 'relation'))
const relRows = ref([])

async function loadRelation() {
  const rel = relField.value?.relation
  if (!rel) return
  const { data, error } = await supabase.from(rel.table).select(`id, ${rel.labelKey}, ${rel.imageKey}, ${rel.listKey}`).order('sort')
  if (error) toast(error.message, 'error')
  relRows.value = data || []
}

const formFields = computed(() =>
  props.collection.fields.map((f) => {
    if (f.type !== 'relation') return f
    const rel = f.relation
    return {
      ...f,
      type: 'select',
      options: [
        { value: '', label: rel.empty },
        ...relRows.value.map((r) => ({ value: r.id, label: r[rel.labelKey], image: r[rel.imageKey] || undefined }))
      ]
    }
  })
)

async function syncRelation(oldSlug, newSlug, chosenId) {
  const rel = relField.value?.relation
  if (!rel) return
  const jobs = []
  for (const r of relRows.value) {
    const list = r[rel.listKey] || []
    const next = list.filter((s) => s !== oldSlug && s !== newSlug)
    if (newSlug && r.id === chosenId) {
      // tetap di posisi lamanya kalau sudah ada, kalau belum ditaruh paling akhir
      const at = list.findIndex((s) => s === oldSlug || s === newSlug)
      next.splice(at === -1 ? next.length : at, 0, newSlug)
    }
    if (JSON.stringify(next) !== JSON.stringify(list)) {
      jobs.push(supabase.from(rel.table).update({ [rel.listKey]: next }).eq('id', r.id))
    }
  }
  const failed = (await Promise.all(jobs)).find((res) => res.error)
  if (failed) toast(`Tempat magang gagal diperbarui: ${failed.error.message}`, 'error')
}

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'proyek'

// slug unik di seluruh tabel (kolomnya unique)
async function uniqueSlug(base, ownId) {
  const { data } = await supabase.from(props.collection.table).select('id, slug').like('slug', `${base}%`)
  const taken = new Set((data || []).filter((r) => r.id !== ownId).map((r) => r.slug))
  let slug = base
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`
  return slug
}

// ---------- Form ----------
const openForm = (row) => emit('open', row ? String(row.id) : 'new')
const closeForm = () => emit('close')

// isi form mengikuti alamat; data baru juga ikut dimuat ulang setelah daftar selesai dimuat
watch(
  [() => props.item, rows],
  async ([item]) => {
    if (!item) {
      editing.value = null
      openedFor.value = ''
      return
    }
    if (item === openedFor.value) return
    let record
    if (item === 'new') record = emptyRecord(props.collection)
    else {
      if (loading.value || !rows.value.length) return
      const row = rows.value.find((r) => String(r.id) === item)
      if (!row) {
        toast('Data tidak ditemukan.', 'error')
        closeForm()
        return
      }
      record = JSON.parse(JSON.stringify(row))
    }
    openedFor.value = item
    await loadRelation()
    const rel = relField.value
    if (rel) {
      const owner = record.slug && relRows.value.find((r) => (r[rel.relation.listKey] || []).includes(record.slug))
      // data baru: kalau hanya ada satu tempat magang, langsung terpilih
      record[rel.key] = owner ? owner.id : item === 'new' && relRows.value.length === 1 ? relRows.value[0].id : ''
    }
    editing.value = record
    formError.value = ''
    busy.value = 0
  },
  { immediate: true }
)

function payload(record) {
  const out = { ...record }
  delete out.id
  delete out.created_at
  if ('slug' in out && !out.slug) out.slug = null
  if (Array.isArray(out.points)) out.points = out.points.filter((p) => p.en || p.id)
  if (Array.isArray(out.links)) out.links = out.links.filter((l) => l.label && l.href)
  if (Array.isArray(out.images)) out.images = out.images.filter((i) => i.src)
  for (const f of props.collection.fields) if (f.type === 'relation') delete out[f.key]
  return out
}

function missingRequired(record) {
  return props.collection.fields.find((f) => {
    if (!f.required) return false
    const value = f.type === 'bi' || f.type === 'bi-textarea' ? record[`${f.key}_en`] : record[f.key]
    return !String(value || '').trim()
  })
}

async function save() {
  const missing = missingRequired(editing.value)
  if (missing) {
    formError.value = `"${missing.label}" wajib diisi.`
    return
  }
  saving.value = true
  formError.value = ''
  const data = payload(editing.value)
  const isNew = !editing.value.id
  const rel = relField.value
  const oldSlug = isNew ? null : rows.value.find((r) => r.id === editing.value.id)?.slug || null
  // proyek yang ditautkan ke tempat magang butuh slug (dipakai sebagai anchor #slug)
  if (rel && !data.slug) data.slug = await uniqueSlug(slugify(data.title_en), editing.value.id)
  let res
  if (isNew) {
    data.sort = rows.value.length ? Math.max(...rows.value.map((r) => r.sort)) + 1 : 0
    res = await supabase.from(props.collection.table).insert(data)
  } else {
    res = await supabase.from(props.collection.table).update(data).eq('id', editing.value.id)
  }
  saving.value = false
  if (res.error) {
    formError.value = res.error.message
    return
  }
  if (rel) await syncRelation(oldSlug, data.slug, editing.value[rel.key])
  closeForm()
  toast(isNew ? 'Data baru ditambahkan.' : 'Perubahan disimpan.')
  await load()
  emit('changed')
}

// ---------- Hapus ----------
async function askDelete(row) {
  toDelete.value = row
  await nextTick()
  confirmEl.value.showModal()
}

async function confirmDelete() {
  const row = toDelete.value
  confirmEl.value.close()
  const { error } = await supabase.from(props.collection.table).delete().eq('id', row.id)
  if (error) {
    toast(error.message, 'error')
    return
  }
  if (relField.value && row.slug) {
    await loadRelation()
    await syncRelation(row.slug, null, null)
  }
  toast(`"${title(row)}" dihapus.`)
  await load()
  emit('changed')
}

// ---------- Urutan & tampil/sembunyi ----------
async function move(row, step) {
  const index = rows.value.findIndex((r) => r.id === row.id)
  const other = rows.value[index + step]
  if (!other) return
  const [a, b] = await Promise.all([
    supabase.from(props.collection.table).update({ sort: other.sort }).eq('id', row.id),
    supabase.from(props.collection.table).update({ sort: row.sort }).eq('id', other.id)
  ])
  if (a.error || b.error) toast((a.error || b.error).message, 'error')
  load()
}

async function togglePublished(row) {
  const { error } = await supabase.from(props.collection.table).update({ published: !row.published }).eq('id', row.id)
  if (error) {
    toast(error.message, 'error')
    return
  }
  toast(row.published ? 'Disembunyikan dari situs.' : 'Ditampilkan di situs.')
  load()
}

</script>

<template>
  <section class="collection">
    <!-- ---------- Form (halaman sendiri) ---------- -->
    <div v-if="editing" class="form-page">
      <button type="button" class="back-link" @click="closeForm">
        <AppIcon name="arrowup" :size="15" class="back-arrow" /> Kembali ke {{ collection.label.toLowerCase() }}
      </button>
      <header class="form-head">
        <p class="eyebrow">{{ collection.label }}</p>
        <h2>{{ editing.id ? title(editing) || 'Edit data' : 'Tambah ' + collection.label.toLowerCase() }}</h2>
      </header>

      <form id="collection-form" class="form-card" novalidate @submit.prevent="save">
        <FieldInput
          v-for="f in formFields"
          :key="collection.key + f.key"
          :field="f"
          :record="editing"
          :folder="collection.key"
          @busy="busy += $event ? 1 : -1"
          @error="formError = $event"
        />
      </form>

      <div class="save-bar show">
        <p v-if="formError" class="form-error" role="alert"><AppIcon name="alert" :size="16" /> {{ formError }}</p>
        <p v-else class="save-note">{{ editing.id ? 'Mengedit data yang sudah ada' : 'Data baru' }}</p>
        <div class="foot-actions">
          <button type="button" class="btn-ghost" @click="closeForm">Batal</button>
          <button type="submit" form="collection-form" class="btn-primary" :disabled="saving || busy > 0">
            <AppIcon name="check" :size="16" />
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <template v-else>
    <!-- ---------- Toolbar ---------- -->
    <div class="toolbar">
      <label class="search">
        <AppIcon name="search" :size="16" />
        <input v-model="query" type="search" :placeholder="`Cari di ${collection.label.toLowerCase()}...`" />
      </label>
      <button class="btn-primary" @click="openForm(null)">
        <AppIcon name="plus" :size="16" />
        Tambah
      </button>
    </div>

    <!-- ---------- Daftar ---------- -->
    <div v-if="loading" class="state">
      <span class="spinner" aria-hidden="true"></span>
      Memuat data...
    </div>

    <div v-else-if="loadError" class="state error">
      <AppIcon name="alert" :size="20" />
      {{ loadError }}
      <button class="btn-ghost" @click="load">Coba lagi</button>
    </div>

    <div v-else-if="!rows.length" class="state empty">
      <span class="empty-icon"><AppIcon :name="collection.icon" :size="26" /></span>
      <strong>Belum ada {{ collection.label.toLowerCase() }}</strong>
      <p>Tambahkan yang pertama, atau impor data lokal dari halaman Ringkasan.</p>
      <button class="btn-primary" @click="openForm(null)">
        <AppIcon name="plus" :size="16" />
        Tambah
      </button>
    </div>

    <div v-else-if="!filtered.length" class="state">Tidak ada yang cocok dengan "{{ query }}".</div>

    <ul v-else class="list">
      <li v-for="row in filtered" :key="row.id" class="row" :class="{ hidden: row.published === false }">
        <button class="row-main" @click="openForm(row)">
          <span class="thumb" :class="{ none: !thumb(row) }">
            <img v-if="thumb(row)" :src="thumb(row)" alt="" loading="lazy" />
            <AppIcon v-else :name="collection.icon" :size="20" />
          </span>
          <span class="row-text">
            <span class="row-title">{{ title(row) }}</span>
            <span v-if="subtitle(row)" class="row-sub">{{ subtitle(row) }}</span>
          </span>
          <span v-if="'published' in row" class="pill" :class="row.published ? 'on' : 'off'">
            {{ row.published ? 'Tampil' : 'Disembunyikan' }}
          </span>
        </button>

        <div class="row-actions">
          <button
            v-if="'published' in row"
            class="icon-btn"
            :title="row.published ? 'Sembunyikan' : 'Tampilkan'"
            :aria-label="row.published ? 'Sembunyikan' : 'Tampilkan'"
            @click="togglePublished(row)"
          >
            <AppIcon :name="row.published ? 'eye' : 'eyeoff'" :size="17" />
          </button>
          <button class="icon-btn" title="Naikkan" aria-label="Naikkan" :disabled="query || row.id === rows[0].id" @click="move(row, -1)">
            <AppIcon name="chevronup" :size="17" />
          </button>
          <button class="icon-btn" title="Turunkan" aria-label="Turunkan" :disabled="query || row.id === rows[rows.length - 1].id" @click="move(row, 1)">
            <AppIcon name="chevrondown" :size="17" />
          </button>
          <button class="icon-btn" title="Edit" aria-label="Edit" @click="openForm(row)">
            <AppIcon name="pencil" :size="16" />
          </button>
          <button class="icon-btn danger" title="Hapus" aria-label="Hapus" @click="askDelete(row)">
            <AppIcon name="trash" :size="16" />
          </button>
        </div>
      </li>
    </ul>

    </template>

    <!-- ---------- Konfirmasi hapus ---------- -->
    <dialog ref="confirmEl" class="confirm" @close="toDelete = null">
      <div v-if="toDelete" class="confirm-box">
        <span class="confirm-icon"><AppIcon name="trash" :size="22" /></span>
        <h3>Hapus data ini?</h3>
        <p>"{{ title(toDelete) }}" akan dihapus permanen dari database.</p>
        <div class="foot-actions">
          <button class="btn-ghost" @click="confirmEl.close()">Batal</button>
          <button class="btn-danger" @click="confirmDelete">Hapus</button>
        </div>
      </div>
    </dialog>
  </section>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text-3);
}

.search input {
  flex: 1;
  min-height: 42px;
  border: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
  outline: none;
}

/* ---------- Status kosong / memuat / gagal ---------- */
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 24px;
  border: 1px dashed var(--border-strong);
  border-radius: 14px;
  color: var(--text-2);
  text-align: center;
}

.state.error {
  border-color: #f3b4b4;
  color: #b42318;
}

.state p {
  max-width: 380px;
  font-size: 0.9rem;
}

.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: var(--accent-soft);
  color: var(--accent);
}

.spinner {
  width: 22px;
  height: 22px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Daftar ---------- */
.list {
  display: grid;
  gap: 10px;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px 10px 10px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  transition: background 0.15s ease;
}

.row:hover {
  background: var(--surface-2);
}

.row.hidden .thumb,
.row.hidden .row-text {
  opacity: 0.55;
}

.row-main {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 14px;
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.thumb {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 56px;
  overflow: hidden;
  border-radius: 10px;
  background: var(--surface-2);
  color: var(--accent);
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

.row-text {
  display: grid;
  min-width: 0;
}

.row-title {
  overflow: hidden;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row-sub {
  overflow: hidden;
  font-size: 0.82rem;
  color: var(--text-3);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pill {
  flex-shrink: 0;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
}

.pill.on {
  background: #dcfce7;
  color: #15803d;
}

.pill.off {
  background: var(--surface-2);
  color: var(--text-3);
}

.row-actions {
  display: flex;
  gap: 2px;
}

/* ---------- Form halaman ---------- */
.form-page {
  padding-bottom: 96px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  padding: 0;
  border: none;
  background: none;
  color: var(--text-2);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.back-link:hover {
  color: var(--accent);
}

.back-arrow {
  transform: rotate(-90deg);
}

.form-head {
  margin-bottom: 18px;
}

.eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent);
}

.form-head h2 {
  font-size: 1.35rem;
  font-weight: 800;
}

/* isian pendek berdua sebaris, isian panjang selebar kartu */
.form-card {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px 20px;
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}

.form-card > :not(.t-text, .t-select, .t-tags, .t-relation) {
  grid-column: 1 / -1;
}

.foot-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.form-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  color: #b42318;
  font-size: 0.86rem;
  font-weight: 600;
}

/* ---------- Konfirmasi hapus ---------- */
.confirm {
  width: min(400px, calc(100vw - 32px));
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  color: var(--text);
}

.confirm::backdrop {
  background: rgba(8, 13, 28, 0.45);
}

.confirm-box {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 26px 24px 20px;
  text-align: center;
}

.confirm-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fee2e2;
  color: #b42318;
}

.confirm-box h3 {
  font-size: 1.1rem;
  font-weight: 800;
}

.confirm-box p {
  font-size: 0.9rem;
}

.confirm-box .foot-actions {
  width: 100%;
  margin-top: 10px;
  justify-content: stretch;
}

.confirm-box .foot-actions > * {
  flex: 1;
}

@media (max-width: 760px) {
  .form-card {
    grid-template-columns: 1fr;
    padding: 18px;
  }
}

@media (max-width: 640px) {
  .row {
    flex-wrap: wrap;
  }

  .row-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .pill {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
}
</style>
