<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { supabase, STORAGE_BUCKET } from '../lib/supabase'
import { emptyRecord } from './collections'
import { toast } from './toast'

const props = defineProps({
  collection: { type: Object, required: true }
})
const emit = defineEmits(['changed'])

const rows = ref([])
const loading = ref(false)
const loadError = ref('')
const query = ref('')

const drawer = ref(null)
const editing = ref(null) // salinan record yang sedang diedit
const formError = ref('')
const saving = ref(false)
const uploading = ref(false)
const dragOver = ref('')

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

// ---------- Form ----------
async function openForm(row) {
  editing.value = row ? JSON.parse(JSON.stringify(row)) : emptyRecord(props.collection)
  formError.value = ''
  await nextTick()
  drawer.value.showModal()
}

function closeForm() {
  drawer.value.close()
}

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
    formError.value = `"${missing.label}" wajib diisi.`
    return
  }
  saving.value = true
  formError.value = ''
  const data = payload(editing.value)
  const isNew = !editing.value.id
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

// ---------- Upload gambar ----------
async function upload(file) {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
  const path = `${props.collection.key}/${Date.now()}-${safeName}`
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file)
  if (error) throw error
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl
}

// screenshot HP biasanya lebih tinggi daripada lebar
function detectKind(file) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img.naturalHeight > img.naturalWidth ? 'mobile' : 'desktop')
    img.onerror = () => resolve('desktop')
    img.src = URL.createObjectURL(file)
  })
}

async function addFiles(field, fileList) {
  const files = [...fileList].filter((f) => f.type.startsWith('image/'))
  if (!files.length) return
  uploading.value = true
  try {
    for (const file of field.type === 'image' ? files.slice(0, 1) : files) {
      const src = await upload(file)
      if (field.type === 'image') editing.value[field.key] = src
      else editing.value[field.key].push({ src, kind: await detectKind(file) })
    }
  } catch (err) {
    formError.value = `Upload gagal: ${err.message}`
  }
  uploading.value = false
}

function onDrop(field, e) {
  dragOver.value = ''
  addFiles(field, e.dataTransfer.files)
}

function onPick(field, e) {
  addFiles(field, e.target.files)
  e.target.value = ''
}

function moveItem(list, index, step) {
  const target = index + step
  if (target < 0 || target >= list.length) return
  ;[list[index], list[target]] = [list[target], list[index]]
}

const tagsText = (field) => (editing.value[field.key] || []).join(', ')
function setTags(field, text) {
  editing.value[field.key] = text.split(',').map((s) => s.trim()).filter(Boolean)
}
</script>

<template>
  <section class="collection">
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

    <!-- ---------- Panel edit (geser dari kanan) ---------- -->
    <dialog ref="drawer" class="drawer" @close="editing = null">
      <form v-if="editing" class="drawer-box" @submit.prevent="save">
        <header class="drawer-head">
          <div>
            <p class="eyebrow">{{ collection.label }}</p>
            <h3>{{ editing.id ? 'Edit data' : 'Tambah data' }}</h3>
          </div>
          <button type="button" class="icon-btn" aria-label="Tutup" @click="closeForm">
            <AppIcon name="x" :size="18" />
          </button>
        </header>

        <div class="drawer-body">
          <div v-for="f in collection.fields" :key="f.key" class="field">
            <span v-if="f.type !== 'checkbox'" class="field-label">
              {{ f.label }}<b v-if="f.required"> *</b>
            </span>

            <input v-if="f.type === 'text'" v-model="editing[f.key]" type="text" :placeholder="f.placeholder" />
            <textarea v-else-if="f.type === 'textarea'" v-model="editing[f.key]" rows="3"></textarea>

            <!-- dua bahasa -->
            <div v-else-if="f.type === 'bi' || f.type === 'bi-textarea'" class="bi">
              <label class="lang-input">
                <span class="lang">EN</span>
                <input v-if="f.type === 'bi'" v-model="editing[f.key + '_en']" type="text" />
                <textarea v-else v-model="editing[f.key + '_en']" rows="3"></textarea>
              </label>
              <label class="lang-input">
                <span class="lang">ID</span>
                <input v-if="f.type === 'bi'" v-model="editing[f.key + '_id']" type="text" placeholder="Kosongkan kalau sama" />
                <textarea v-else v-model="editing[f.key + '_id']" rows="3" placeholder="Kosongkan kalau sama"></textarea>
              </label>
            </div>

            <select v-else-if="f.type === 'select'" v-model="editing[f.key]">
              <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>

            <input
              v-else-if="f.type === 'tags'"
              type="text"
              :value="tagsText(f)"
              :placeholder="f.placeholder || 'Laravel, MySQL, Figma'"
              @change="setTags(f, $event.target.value)"
            />

            <!-- saklar on/off -->
            <label v-else-if="f.type === 'checkbox'" class="switch-row">
              <span>
                <span class="field-label">{{ f.label }}</span>
                <small>{{ editing[f.key] ? f.hintOn || 'Terlihat oleh pengunjung' : f.hintOff || 'Tersimpan, tapi tidak tampil di situs' }}</small>
              </span>
              <input v-model="editing[f.key]" type="checkbox" class="switch" />
            </label>

            <!-- poin dua bahasa -->
            <div v-else-if="f.type === 'points'" class="stack">
              <div v-for="(pt, k) in editing[f.key]" :key="k" class="point">
                <span class="point-no">{{ k + 1 }}</span>
                <div class="point-inputs">
                  <input v-model="pt.en" type="text" placeholder="English" />
                  <input v-model="pt.id" type="text" placeholder="Indonesia" />
                </div>
                <button type="button" class="icon-btn danger" aria-label="Hapus poin" @click="editing[f.key].splice(k, 1)">
                  <AppIcon name="trash" :size="15" />
                </button>
              </div>
              <button type="button" class="btn-ghost small" @click="editing[f.key].push({ en: '', id: '' })">
                <AppIcon name="plus" :size="15" /> Tambah poin
              </button>
            </div>

            <!-- tautan -->
            <div v-else-if="f.type === 'links'" class="stack">
              <div v-for="(l, k) in editing[f.key]" :key="k" class="link-row">
                <input v-model="l.label" type="text" placeholder="GitHub" />
                <input v-model="l.href" type="url" placeholder="https://..." />
                <button type="button" class="icon-btn danger" aria-label="Hapus tautan" @click="editing[f.key].splice(k, 1)">
                  <AppIcon name="trash" :size="15" />
                </button>
              </div>
              <button type="button" class="btn-ghost small" @click="editing[f.key].push({ label: '', href: '' })">
                <AppIcon name="plus" :size="15" /> Tambah tautan
              </button>
            </div>

            <!-- gambar (satu atau banyak) -->
            <div v-else-if="f.type === 'images' || f.type === 'image'" class="stack">
              <div v-if="f.type === 'images' && editing[f.key].length" class="gallery">
                <figure v-for="(img, k) in editing[f.key]" :key="img.src" class="shot">
                  <img :src="img.src" alt="" />
                  <span v-if="k === 0" class="cover">Cover</span>
                  <figcaption>
                    <select v-model="img.kind" aria-label="Jenis gambar">
                      <option value="desktop">Desktop</option>
                      <option value="mobile">HP</option>
                    </select>
                    <button type="button" class="icon-btn mini" aria-label="Geser ke kiri" @click="moveItem(editing[f.key], k, -1)">←</button>
                    <button type="button" class="icon-btn mini" aria-label="Geser ke kanan" @click="moveItem(editing[f.key], k, 1)">→</button>
                    <button type="button" class="icon-btn mini danger" aria-label="Hapus gambar" @click="editing[f.key].splice(k, 1)">
                      <AppIcon name="trash" :size="14" />
                    </button>
                  </figcaption>
                </figure>
              </div>

              <figure v-if="f.type === 'image' && editing[f.key]" class="shot single">
                <img :src="editing[f.key]" alt="" />
                <figcaption>
                  <button type="button" class="btn-ghost small" @click="editing[f.key] = null">Hapus foto</button>
                </figcaption>
              </figure>

              <label
                class="drop"
                :class="{ over: dragOver === f.key, busy: uploading }"
                @dragover.prevent="dragOver = f.key"
                @dragleave="dragOver = ''"
                @drop.prevent="onDrop(f, $event)"
              >
                <AppIcon :name="uploading ? 'upload' : 'image'" :size="22" />
                <strong>{{ uploading ? 'Mengunggah...' : 'Tarik gambar ke sini, atau klik untuk memilih' }}</strong>
                <small>PNG, JPG, atau WebP{{ f.type === 'images' ? '. Bisa beberapa sekaligus.' : '' }}</small>
                <input type="file" accept="image/*" :multiple="f.type === 'images'" :disabled="uploading" @change="onPick(f, $event)" />
              </label>
            </div>
          </div>
        </div>

        <footer class="drawer-foot">
          <p v-if="formError" class="form-error" role="alert">
            <AppIcon name="alert" :size="16" /> {{ formError }}
          </p>
          <div class="foot-actions">
            <button type="button" class="btn-ghost" @click="closeForm">Batal</button>
            <button type="submit" class="btn-primary" :disabled="saving || uploading">
              <AppIcon name="check" :size="16" />
              {{ saving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </footer>
      </form>
    </dialog>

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

/* ---------- Panel edit ---------- */
.drawer {
  width: min(620px, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0 0 0 auto;
  padding: 0;
  border: none;
  border-left: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
}

.drawer[open] {
  animation: slide-in 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer::backdrop {
  background: rgba(8, 13, 28, 0.45);
}

@keyframes slide-in {
  from {
    transform: translateX(40px);
    opacity: 0;
  }
}

.drawer-box {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
}

.eyebrow {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--accent);
}

.drawer-head h3 {
  font-size: 1.2rem;
  font-weight: 800;
}

.drawer-body {
  display: grid;
  flex: 1;
  align-content: start;
  gap: 22px;
  padding: 22px 24px 32px;
  overflow-y: auto;
}

.drawer-foot {
  padding: 14px 24px;
  border-top: 1px solid var(--border);
  background: var(--surface);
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

/* ---------- Isian ---------- */
.field {
  display: grid;
  gap: 8px;
}

.field-label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--text);
}

.field-label b {
  color: #c0262d;
}

input[type='text'],
input[type='url'],
select,
textarea {
  width: 100%;
  min-height: 42px;
  padding: 9px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

textarea {
  resize: vertical;
}

.bi {
  display: grid;
  gap: 8px;
}

/* label bahasa menempel di kiri isian */
.lang-input {
  display: grid;
  grid-template-columns: 38px 1fr;
  align-items: start;
}

.lang {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  border: 1px solid var(--border-strong);
  border-right: none;
  border-radius: 10px 0 0 10px;
  background: var(--surface-2);
  color: var(--text-2);
  font-size: 0.72rem;
  font-weight: 800;
}

.lang-input input,
.lang-input textarea {
  border-radius: 0 10px 10px 0;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  cursor: pointer;
}

.switch-row > span {
  display: grid;
  gap: 2px;
}

.switch-row small {
  font-size: 0.8rem;
  color: var(--text-3);
}

/* saklar on/off dari checkbox */
.switch {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 24px;
  margin: 0;
  border-radius: 999px;
  background: var(--border-strong);
  appearance: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.switch::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s ease;
}

.switch:checked {
  background: var(--accent);
}

.switch:checked::after {
  transform: translateX(20px);
}

.stack {
  display: grid;
  gap: 8px;
}

.stack > .btn-ghost {
  justify-self: start;
}

.point {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  gap: 8px;
  align-items: start;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 12px;
}

.point-no {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  margin-top: 8px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.78rem;
  font-weight: 800;
}

.point-inputs {
  display: grid;
  gap: 6px;
}

.link-row {
  display: grid;
  grid-template-columns: 0.6fr 1.4fr auto;
  gap: 8px;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}

.shot {
  position: relative;
  margin: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
}

.shot img {
  width: 100%;
  height: 100px;
  object-fit: cover;
  object-position: top left;
}

.shot.single {
  max-width: 260px;
}

.shot.single img {
  height: 160px;
}

.cover {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 0.7rem;
  font-weight: 700;
}

.shot figcaption {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
}

.shot select {
  min-height: 30px;
  padding: 2px 6px;
  font-size: 0.76rem;
}

.drop {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 22px 16px;
  border: 2px dashed var(--border-strong);
  border-radius: 12px;
  color: var(--text-2);
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.drop:hover,
.drop.over {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.drop.busy {
  cursor: wait;
  opacity: 0.7;
}

.drop strong {
  font-size: 0.88rem;
}

.drop small {
  font-size: 0.78rem;
  color: var(--text-3);
}

.drop input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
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

  .link-row {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drawer[open],
  .spinner {
    animation: none;
  }
}
</style>
