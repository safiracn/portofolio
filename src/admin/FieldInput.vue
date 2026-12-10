<script setup>
// Satu isian form backoffice, dibaca dari definisi field (lihat collections.js dan settings.js).
// Tipe:
//   text / url / textarea     -> satu kolom
//   bi / bi-textarea          -> dua bahasa. Biasa disimpan di `${key}_en` + `${key}_id`;
//                                dengan `nested` (di dalam list) disimpan sebagai { en, id }
//   select                    -> dropdown SelectMenu (options: [{ value, label, hint?, image? }])
//   tags                      -> text[] (dipisah koma)
//   checkbox                  -> saklar on/off (hintOn / hintOff)
//   points                    -> [{ en, id }]
//   links                     -> [{ label, href }]
//   image / images            -> satu URL gambar / [{ src, kind }], dengan upload
//   file                      -> satu URL file PDF, dengan upload
//   list                      -> daftar objek dengan isian `item` sendiri (sosial media, tools, ...)
import { ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { uploadFile } from './storage'
import SelectMenu from './SelectMenu.vue'

defineOptions({ name: 'FieldInput' })

const props = defineProps({
  field: { type: Object, required: true },
  record: { type: Object, required: true },
  folder: { type: String, default: 'misc' },
  nested: { type: Boolean, default: false }
})
const emit = defineEmits(['busy', 'error'])

const f = props.field
const kindOptions = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'mobile', label: 'HP' }
]
const uploading = ref(false)
const dragOver = ref(false)

// ---------- Dua bahasa ----------
function biGet(lang) {
  if (props.nested) return props.record[f.key]?.[lang] ?? ''
  return props.record[`${f.key}_${lang}`] ?? ''
}
function biSet(lang, value) {
  if (props.nested) {
    props.record[f.key] = { en: '', id: '', ...props.record[f.key], [lang]: value }
  } else {
    props.record[`${f.key}_${lang}`] = value
  }
}

// ---------- Tags ----------
const tagsText = () => (props.record[f.key] || []).join(', ')
function setTags(text) {
  props.record[f.key] = text.split(',').map((s) => s.trim()).filter(Boolean)
}

// ---------- Daftar ----------
// isian berbentuk daftar selalu berupa array, juga untuk data lama yang kolomnya masih kosong
if (['points', 'links', 'images', 'list'].includes(f.type) && !Array.isArray(props.record[f.key])) {
  props.record[f.key] = []
}
const list = () => props.record[f.key]

// item daftar tertutup supaya ringkas; klik judulnya untuk membuka. Item baru langsung terbuka.
const openItems = ref(new Set())
const toggleItem = (item) => (openItems.value.has(item) ? openItems.value.delete(item) : openItems.value.add(item))
function addItem() {
  list().push(emptyItem())
  openItems.value.add(list()[list().length - 1])
}
function moveItem(items, index, step) {
  const target = index + step
  if (target < 0 || target >= items.length) return
  ;[items[index], items[target]] = [items[target], items[index]]
}
function emptyItem() {
  const item = {}
  for (const sub of f.item) {
    if (sub.type === 'bi' || sub.type === 'bi-textarea') item[sub.key] = { en: '', id: '' }
    else if (sub.type === 'image') item[sub.key] = null
    else item[sub.key] = sub.default ?? ''
  }
  return item
}

// ---------- Upload ----------
// screenshot HP biasanya lebih tinggi daripada lebar
function detectKind(file) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img.naturalHeight > img.naturalWidth ? 'mobile' : 'desktop')
    img.onerror = () => resolve('desktop')
    img.src = URL.createObjectURL(file)
  })
}

async function addFiles(fileList) {
  const files = [...fileList]
  if (!files.length) return
  uploading.value = true
  emit('busy', true)
  try {
    if (f.type === 'file') {
      props.record[f.key] = await uploadFile(files[0], props.folder, ['application/pdf'])
    } else if (f.type === 'image') {
      props.record[f.key] = await uploadFile(files[0], props.folder)
    } else {
      for (const file of files) {
        const src = await uploadFile(file, props.folder)
        list().push({ src, kind: await detectKind(file) })
      }
    }
  } catch (err) {
    emit('error', `Upload gagal: ${err.message}`)
  }
  uploading.value = false
  emit('busy', false)
}

function onDrop(e) {
  dragOver.value = false
  addFiles(e.dataTransfer.files)
}

function onPick(e) {
  addFiles(e.target.files)
  e.target.value = ''
}
</script>

<template>
  <div class="field" :class="['t-' + f.type, { compact: nested }]">
    <span v-if="f.type !== 'checkbox'" class="field-label">
      {{ f.label }}<b v-if="f.required"> *</b>
    </span>

    <input v-if="f.type === 'text'" v-model="record[f.key]" type="text" :placeholder="f.placeholder" />
    <input v-else-if="f.type === 'url'" v-model="record[f.key]" type="url" :placeholder="f.placeholder || 'https://...'" />
    <textarea v-else-if="f.type === 'textarea'" v-model="record[f.key]" :rows="f.rows || 3" :placeholder="f.placeholder"></textarea>

    <!-- dua bahasa -->
    <div v-else-if="f.type === 'bi' || f.type === 'bi-textarea'" class="bi">
      <label v-for="lang in ['en', 'id']" :key="lang" class="lang-input">
        <span class="lang">{{ lang.toUpperCase() }}</span>
        <input
          v-if="f.type === 'bi'"
          type="text"
          :value="biGet(lang)"
          :placeholder="lang === 'id' ? 'Kosongkan kalau sama' : f.placeholder"
          @input="biSet(lang, $event.target.value)"
        />
        <textarea
          v-else
          :rows="f.rows || 3"
          :value="biGet(lang)"
          :placeholder="lang === 'id' ? 'Kosongkan kalau sama' : f.placeholder"
          @input="biSet(lang, $event.target.value)"
        ></textarea>
      </label>
    </div>

    <SelectMenu
      v-else-if="f.type === 'select'"
      v-model="record[f.key]"
      :options="f.options"
      :label="f.label"
      :placeholder="f.placeholder || 'Pilih...'"
      :compact="nested"
    />

    <input
      v-else-if="f.type === 'tags'"
      type="text"
      :value="tagsText()"
      :placeholder="f.placeholder || 'Laravel, MySQL, Figma'"
      @change="setTags($event.target.value)"
    />

    <!-- saklar on/off -->
    <label v-else-if="f.type === 'checkbox'" class="switch-row">
      <span>
        <span class="field-label">{{ f.label }}</span>
        <small>{{ record[f.key] ? f.hintOn || 'Terlihat oleh pengunjung' : f.hintOff || 'Tersimpan, tapi tidak tampil di situs' }}</small>
      </span>
      <input v-model="record[f.key]" type="checkbox" class="switch" />
    </label>

    <!-- poin dua bahasa -->
    <div v-else-if="f.type === 'points'" class="stack">
      <div v-for="(pt, k) in list()" :key="k" class="point">
        <span class="point-no">{{ k + 1 }}</span>
        <div class="point-inputs">
          <input v-model="pt.en" type="text" placeholder="English" />
          <input v-model="pt.id" type="text" placeholder="Indonesia (kosongkan kalau sama)" />
        </div>
        <button type="button" class="icon-btn danger" aria-label="Hapus" @click="list().splice(k, 1)">
          <AppIcon name="trash" :size="15" />
        </button>
      </div>
      <button type="button" class="btn-ghost small" @click="list().push({ en: '', id: '' })">
        <AppIcon name="plus" :size="15" /> {{ f.addLabel || 'Tambah poin' }}
      </button>
    </div>

    <!-- tautan -->
    <div v-else-if="f.type === 'links'" class="stack">
      <div v-for="(l, k) in list()" :key="k" class="link-row">
        <input v-model="l.label" type="text" placeholder="GitHub" />
        <input v-model="l.href" type="url" placeholder="https://..." />
        <button type="button" class="icon-btn danger" aria-label="Hapus tautan" @click="list().splice(k, 1)">
          <AppIcon name="trash" :size="15" />
        </button>
      </div>
      <button type="button" class="btn-ghost small" @click="list().push({ label: '', href: '' })">
        <AppIcon name="plus" :size="15" /> Tambah tautan
      </button>
    </div>

    <!-- daftar objek -->
    <div v-else-if="f.type === 'list'" class="stack">
      <div v-for="(item, k) in list()" :key="k" class="list-item">
        <div class="list-item-head">
          <button type="button" class="list-item-toggle" :aria-expanded="openItems.has(item)" @click="toggleItem(item)">
            <span class="point-no">{{ k + 1 }}</span>
            <AppIcon v-if="item.brand" :brand="item.brand" :size="20" />
            <img v-else-if="item.image" class="list-item-img" :src="item.image" alt="" />
            <strong>{{ (f.itemTitle && f.itemTitle(item)) || 'Item baru' }}</strong>
            <AppIcon class="list-item-caret" :name="openItems.has(item) ? 'chevronup' : 'chevrondown'" :size="16" />
          </button>
          <button type="button" class="icon-btn mini" aria-label="Naikkan" :disabled="k === 0" @click="moveItem(list(), k, -1)">
            <AppIcon name="chevronup" :size="15" />
          </button>
          <button type="button" class="icon-btn mini" aria-label="Turunkan" :disabled="k === list().length - 1" @click="moveItem(list(), k, 1)">
            <AppIcon name="chevrondown" :size="15" />
          </button>
          <button type="button" class="icon-btn mini danger" aria-label="Hapus" @click="list().splice(k, 1)">
            <AppIcon name="trash" :size="14" />
          </button>
        </div>
        <div v-if="openItems.has(item)" class="list-item-body">
          <FieldInput
            v-for="sub in f.item"
            :key="sub.key"
            :field="sub"
            :record="item"
            :folder="folder"
            nested
            @busy="emit('busy', $event)"
            @error="emit('error', $event)"
          />
        </div>
      </div>
      <button type="button" class="btn-ghost small" @click="addItem">
        <AppIcon name="plus" :size="15" /> {{ f.addLabel || 'Tambah' }}
      </button>
    </div>

    <!-- gambar / file -->
    <div v-else-if="['image', 'images', 'file'].includes(f.type)" class="stack">
      <div v-if="f.type === 'images' && list().length" class="gallery">
        <figure v-for="(img, k) in list()" :key="img.src" class="shot">
          <img :src="img.src" alt="" />
          <span v-if="k === 0" class="cover">Cover</span>
          <figcaption>
            <SelectMenu v-model="img.kind" :options="kindOptions" label="Jenis gambar" compact class="kind-select" />
            <button type="button" class="icon-btn mini" aria-label="Geser ke kiri" @click="moveItem(list(), k, -1)">←</button>
            <button type="button" class="icon-btn mini" aria-label="Geser ke kanan" @click="moveItem(list(), k, 1)">→</button>
            <button type="button" class="icon-btn mini danger" aria-label="Hapus gambar" @click="list().splice(k, 1)">
              <AppIcon name="trash" :size="14" />
            </button>
          </figcaption>
        </figure>
      </div>

      <figure v-if="f.type === 'image' && record[f.key]" class="shot single">
        <img :src="record[f.key]" alt="" />
        <figcaption>
          <button type="button" class="btn-ghost small" @click="record[f.key] = null">Hapus gambar</button>
        </figcaption>
      </figure>

      <div v-if="f.type === 'file' && record[f.key]" class="file-row">
        <AppIcon name="download" :size="16" />
        <a :href="record[f.key]" target="_blank" rel="noopener">Lihat file yang dipakai</a>
        <button type="button" class="btn-ghost small" @click="record[f.key] = null">Hapus</button>
      </div>

      <label
        class="drop"
        :class="{ over: dragOver, busy: uploading, slim: nested }"
        @dragover.prevent="dragOver = true"
        @dragleave="dragOver = false"
        @drop.prevent="onDrop"
      >
        <AppIcon :name="uploading ? 'upload' : f.type === 'file' ? 'download' : 'image'" :size="nested ? 18 : 22" />
        <strong>{{ uploading ? 'Mengunggah...' : nested ? 'Unggah gambar' : 'Tarik file ke sini, atau klik untuk memilih' }}</strong>
        <small v-if="!nested">
          {{ f.type === 'file' ? 'PDF, maksimal 15 MB' : 'PNG, JPG, WebP, atau GIF, maksimal 15 MB' }}{{ f.type === 'images' ? '. Bisa beberapa sekaligus.' : '' }}
        </small>
        <input
          type="file"
          :accept="f.type === 'file' ? 'application/pdf' : 'image/png,image/jpeg,image/webp,image/gif'"
          :multiple="f.type === 'images'"
          :disabled="uploading"
          @change="onPick"
        />
      </label>
    </div>

    <small v-if="f.hint" class="field-hint">{{ f.hint }}</small>
  </div>
</template>
