<script setup>
import { ref, watch } from 'vue'
import { supabase, STORAGE_BUCKET } from '../lib/supabase'
import { emptyRecord } from './collections'

const props = defineProps({
  collection: { type: Object, required: true }
})

const rows = ref([])
const loading = ref(false)
const error = ref('')
const editing = ref(null) // record yang sedang diedit (salinan), null = form tertutup
const saving = ref(false)
const uploading = ref(false)
const notice = ref('')

async function load() {
  loading.value = true
  error.value = ''
  let query = supabase.from(props.collection.table).select('*').order('sort')
  for (const [k, v] of Object.entries(props.collection.filter)) query = query.eq(k, v)
  const { data, error: err } = await query
  loading.value = false
  if (err) {
    error.value = err.message
    return
  }
  rows.value = data
}

watch(() => props.collection.key, () => {
  editing.value = null
  notice.value = ''
  load()
}, { immediate: true })

function startNew() {
  editing.value = emptyRecord(props.collection)
}

function startEdit(row) {
  editing.value = JSON.parse(JSON.stringify(row))
}

// Siapkan data untuk disimpan: buang kolom milik database, rapikan nilai kosong
function payload(record) {
  const out = { ...record }
  delete out.id
  delete out.created_at
  if ('slug' in out && !out.slug) out.slug = null
  if (Array.isArray(out.points)) out.points = out.points.filter((p) => p.en || p.id)
  if (Array.isArray(out.links)) out.links = out.links.filter((l) => l.label && l.href)
  if (Array.isArray(out.images)) out.images = out.images.filter((i) => i.src)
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
    error.value = `"${missing.label}" wajib diisi.`
    return
  }
  saving.value = true
  error.value = ''
  const data = payload(editing.value)
  let res
  if (editing.value.id) {
    res = await supabase.from(props.collection.table).update(data).eq('id', editing.value.id)
  } else {
    data.sort = rows.value.length ? Math.max(...rows.value.map((r) => r.sort)) + 1 : 0
    res = await supabase.from(props.collection.table).insert(data)
  }
  saving.value = false
  if (res.error) {
    error.value = res.error.message
    return
  }
  editing.value = null
  notice.value = 'Tersimpan. Situs memakai data baru saat halaman dimuat ulang.'
  load()
}

async function remove(row) {
  const name = row[props.collection.titleKey]
  if (!window.confirm(`Hapus "${name}"? Ini tidak bisa dibatalkan.`)) return
  const { error: err } = await supabase.from(props.collection.table).delete().eq('id', row.id)
  if (err) {
    error.value = err.message
    return
  }
  notice.value = `"${name}" dihapus.`
  load()
}

// Tukar urutan dengan baris di atas / di bawahnya
async function move(index, step) {
  const a = rows.value[index]
  const b = rows.value[index + step]
  if (!b) return
  const table = supabase.from(props.collection.table)
  const [r1, r2] = await Promise.all([
    table.update({ sort: b.sort }).eq('id', a.id),
    supabase.from(props.collection.table).update({ sort: a.sort }).eq('id', b.id)
  ])
  if (r1.error || r2.error) error.value = (r1.error || r2.error).message
  load()
}

// ---------- Upload gambar ke Supabase Storage ----------
async function upload(file) {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
  const path = `${props.collection.key}/${Date.now()}-${safeName}`
  const { error: err } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: false })
  if (err) throw err
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl
}

async function addImages(field, event) {
  const files = [...event.target.files]
  event.target.value = ''
  if (!files.length) return
  uploading.value = true
  error.value = ''
  try {
    for (const file of files) {
      const src = await upload(file)
      if (field.type === 'image') {
        editing.value[field.key] = src
      } else {
        // screenshot HP biasanya lebih tinggi daripada lebar
        const kind = await new Promise((resolve) => {
          const img = new Image()
          img.onload = () => resolve(img.naturalHeight > img.naturalWidth ? 'mobile' : 'desktop')
          img.onerror = () => resolve('desktop')
          img.src = URL.createObjectURL(file)
        })
        editing.value[field.key].push({ src, kind })
      }
    }
  } catch (err) {
    error.value = `Upload gagal: ${err.message}`
  }
  uploading.value = false
}

function moveItem(list, index, step) {
  const target = index + step
  if (target < 0 || target >= list.length) return
  ;[list[index], list[target]] = [list[target], list[index]]
}

function tagsText(field) {
  return (editing.value[field.key] || []).join(', ')
}

function setTags(field, text) {
  editing.value[field.key] = text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}
</script>

<template>
  <div class="editor">
    <header class="head">
      <h2>{{ collection.label }}</h2>
      <button v-if="!editing" class="a-btn" @click="startNew">+ Tambah</button>
    </header>

    <p v-if="notice && !editing" class="notice">{{ notice }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <!-- ---------- Daftar ---------- -->
    <template v-if="!editing">
      <p v-if="loading" class="muted">Memuat...</p>
      <p v-else-if="!rows.length" class="muted">Belum ada data. Klik "+ Tambah", atau impor data lokal dari menu Pengaturan.</p>

      <ul v-else class="list">
        <li v-for="(row, i) in rows" :key="row.id" class="row">
          <img v-if="collection.thumb && collection.thumb(row)" :src="collection.thumb(row)" alt="" class="thumb" />
          <span v-else class="thumb empty"></span>
          <span class="row-title">
            {{ row[collection.titleKey] }}
            <small v-if="row.published === false" class="badge">Disembunyikan</small>
          </span>
          <span class="row-actions">
            <button class="icon" :disabled="i === 0" aria-label="Naikkan" @click="move(i, -1)">↑</button>
            <button class="icon" :disabled="i === rows.length - 1" aria-label="Turunkan" @click="move(i, 1)">↓</button>
            <button class="a-btn ghost" @click="startEdit(row)">Edit</button>
            <button class="a-btn danger" @click="remove(row)">Hapus</button>
          </span>
        </li>
      </ul>
    </template>

    <!-- ---------- Form ---------- -->
    <form v-else class="form" @submit.prevent="save">
      <div v-for="f in collection.fields" :key="f.key" class="field">
        <span class="label">{{ f.label }}<b v-if="f.required"> *</b></span>

        <input v-if="f.type === 'text'" v-model="editing[f.key]" type="text" :placeholder="f.placeholder" />

        <textarea v-else-if="f.type === 'textarea'" v-model="editing[f.key]" rows="3"></textarea>

        <div v-else-if="f.type === 'bi' || f.type === 'bi-textarea'" class="bi">
          <label>
            <small>English</small>
            <input v-if="f.type === 'bi'" v-model="editing[f.key + '_en']" type="text" />
            <textarea v-else v-model="editing[f.key + '_en']" rows="3"></textarea>
          </label>
          <label>
            <small>Indonesia (kosongkan kalau sama)</small>
            <input v-if="f.type === 'bi'" v-model="editing[f.key + '_id']" type="text" />
            <textarea v-else v-model="editing[f.key + '_id']" rows="3"></textarea>
          </label>
        </div>

        <select v-else-if="f.type === 'select'" v-model="editing[f.key]">
          <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>

        <input
          v-else-if="f.type === 'tags'"
          type="text"
          :value="tagsText(f)"
          placeholder="Laravel, MySQL, Figma"
          @change="setTags(f, $event.target.value)"
        />

        <label v-else-if="f.type === 'checkbox'" class="check">
          <input v-model="editing[f.key]" type="checkbox" />
          Ya
        </label>

        <!-- poin dua bahasa -->
        <div v-else-if="f.type === 'points'" class="stack">
          <div v-for="(pt, k) in editing[f.key]" :key="k" class="bi item">
            <input v-model="pt.en" type="text" placeholder="English" />
            <input v-model="pt.id" type="text" placeholder="Indonesia" />
            <button type="button" class="icon" aria-label="Hapus poin" @click="editing[f.key].splice(k, 1)">✕</button>
          </div>
          <button type="button" class="a-btn ghost small" @click="editing[f.key].push({ en: '', id: '' })">+ Poin</button>
        </div>

        <!-- tautan -->
        <div v-else-if="f.type === 'links'" class="stack">
          <div v-for="(l, k) in editing[f.key]" :key="k" class="link-row item">
            <input v-model="l.label" type="text" placeholder="GitHub" />
            <input v-model="l.href" type="url" placeholder="https://..." />
            <button type="button" class="icon" aria-label="Hapus tautan" @click="editing[f.key].splice(k, 1)">✕</button>
          </div>
          <button type="button" class="a-btn ghost small" @click="editing[f.key].push({ label: '', href: '' })">+ Tautan</button>
        </div>

        <!-- beberapa gambar -->
        <div v-else-if="f.type === 'images'" class="stack">
          <div class="images">
            <figure v-for="(img, k) in editing[f.key]" :key="img.src" class="image">
              <img :src="img.src" alt="" />
              <figcaption>
                <select v-model="img.kind" aria-label="Jenis gambar">
                  <option value="desktop">Desktop</option>
                  <option value="mobile">HP</option>
                </select>
                <button type="button" class="icon" aria-label="Geser kiri" @click="moveItem(editing[f.key], k, -1)">←</button>
                <button type="button" class="icon" aria-label="Geser kanan" @click="moveItem(editing[f.key], k, 1)">→</button>
                <button type="button" class="icon" aria-label="Hapus gambar" @click="editing[f.key].splice(k, 1)">✕</button>
              </figcaption>
            </figure>
          </div>
          <label class="a-btn ghost small upload">
            {{ uploading ? 'Mengunggah...' : '+ Upload gambar' }}
            <input type="file" accept="image/*" multiple :disabled="uploading" @change="addImages(f, $event)" />
          </label>
        </div>

        <!-- satu gambar -->
        <div v-else-if="f.type === 'image'" class="stack">
          <img v-if="editing[f.key]" :src="editing[f.key]" alt="" class="single" />
          <div class="row-actions">
            <label class="a-btn ghost small upload">
              {{ uploading ? 'Mengunggah...' : editing[f.key] ? 'Ganti foto' : '+ Upload foto' }}
              <input type="file" accept="image/*" :disabled="uploading" @change="addImages(f, $event)" />
            </label>
            <button v-if="editing[f.key]" type="button" class="a-btn ghost small" @click="editing[f.key] = null">Hapus foto</button>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button class="a-btn" type="submit" :disabled="saving || uploading">{{ saving ? 'Menyimpan...' : 'Simpan' }}</button>
        <button class="a-btn ghost" type="button" @click="editing = null; error = ''">Batal</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.head h2 {
  font-size: 1.3rem;
  font-weight: 800;
}

.list {
  display: grid;
  gap: 8px;
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
}

.thumb {
  flex-shrink: 0;
  width: 64px;
  height: 42px;
  object-fit: cover;
  border-radius: 6px;
  background: var(--surface-2);
}

.row-title {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  font-size: 0.92rem;
}

.badge {
  margin-left: 6px;
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--surface-2);
  color: var(--text-3);
  font-size: 0.72rem;
}

.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.form {
  display: grid;
  gap: 18px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text);
}

.label b {
  color: #c0262d;
}

.bi {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.bi label {
  display: grid;
  gap: 4px;
}

.bi small {
  font-size: 0.74rem;
  color: var(--text-3);
}

.item {
  grid-template-columns: 1fr 1fr auto;
  align-items: center;
}

.link-row {
  display: grid;
  grid-template-columns: 0.6fr 1.4fr auto;
  gap: 10px;
}

.stack {
  display: grid;
  gap: 8px;
  justify-items: start;
}

.stack > * {
  width: 100%;
}

.stack > .a-btn,
.stack > .upload {
  width: auto;
}

input[type='text'],
input[type='url'],
select,
textarea {
  width: 100%;
  padding: 9px 11px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-family: inherit;
  font-size: 0.9rem;
}

.check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.image {
  width: 180px;
  margin: 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  background: var(--surface-2);
}

.image img {
  width: 100%;
  height: 110px;
  object-fit: cover;
  object-position: top left;
}

.image figcaption {
  display: flex;
  gap: 4px;
  padding: 6px;
}

.image select {
  padding: 4px 6px;
  font-size: 0.78rem;
}

.single {
  max-width: 260px;
  border-radius: 8px;
  border: 1px solid var(--border);
}

.upload {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.upload input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.form-actions {
  display: flex;
  gap: 10px;
}

.muted {
  color: var(--text-3);
}

.notice {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
  font-size: 0.88rem;
}

.error {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 0.88rem;
}

@media (max-width: 640px) {
  .bi,
  .item,
  .link-row {
    grid-template-columns: 1fr;
  }

  .row {
    flex-wrap: wrap;
  }
}
</style>
