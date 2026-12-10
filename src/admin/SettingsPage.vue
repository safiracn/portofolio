<script setup>
import { ref, computed, onMounted } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import FieldInput from './FieldInput.vue'
import DesignPanel from './DesignPanel.vue'
import { settings, loadSettings, saveSettings, isDirty } from './settingsStore'
import { SECTIONS } from './settings'
import { uiTexts } from '../i18n'
import { toast } from './toast'

// page = salah satu dari settingsPages, { key: 'design' } untuk Desain, atau { key: 'display' } untuk Tampilan & teks
const props = defineProps({
  page: { type: Object, required: true }
})

const saving = ref(false)
const busy = ref(0)
const formError = ref('')

onMounted(() => loadSettings())

async function save() {
  const missing = (props.page.groups || [])
    .flatMap((g) => g.fields)
    .find((f) => f.required && !String(settings.record[f.key] || '').trim())
  if (missing) {
    formError.value = `"${missing.label}" wajib diisi.`
    return
  }
  formError.value = ''
  saving.value = true
  try {
    await saveSettings()
    toast('Pengaturan disimpan. Muat ulang situs untuk melihatnya.')
  } catch (err) {
    formError.value = err.message
  }
  saving.value = false
}

async function discard() {
  await loadSettings(true)
  formError.value = ''
}

// ---------- Tampilan: section ----------
const hidden = () => settings.record.hidden_sections
function toggleSection(id) {
  const list = hidden()
  const i = list.indexOf(id)
  if (i === -1) list.push(id)
  else list.splice(i, 1)
}

// ---------- Tampilan: teks antarmuka ----------
const groupNames = {
  nav: 'Menu atas',
  hero: 'Hero',
  about: 'Tentang saya',
  exp: 'Pengalaman',
  proj: 'Proyek',
  lb: 'Penampil gambar',
  tools: 'Tools',
  pub: 'Publikasi dan blog',
  org: 'Organisasi',
  contact: 'Kontak',
  top: 'Lainnya'
}
const textQuery = ref('')
const textGroups = computed(() => {
  const q = textQuery.value.trim().toLowerCase()
  const groups = {}
  for (const [key, value] of Object.entries(uiTexts)) {
    const custom = settings.record?.texts?.[key]
    const haystack = `${key} ${value.en} ${value.id} ${custom?.en || ''} ${custom?.id || ''}`.toLowerCase()
    if (q && !haystack.includes(q)) continue
    const g = key.split('.')[0]
    ;(groups[g] ||= { name: groupNames[g] || g, items: [] }).items.push({ key, value })
  }
  return Object.values(groups)
})
const changedCount = computed(() => Object.keys(settings.record?.texts || {}).length)

function textValue(key, lang) {
  return settings.record.texts[key]?.[lang] ?? ''
}
function setText(key, lang, value) {
  const texts = settings.record.texts
  const next = { en: '', id: '', ...texts[key], [lang]: value }
  if (!next.en.trim() && !next.id.trim()) delete texts[key]
  else texts[key] = next
}
function resetText(key) {
  delete settings.record.texts[key]
}
</script>

<template>
  <section class="settings-page">
    <div v-if="settings.loading && !settings.record" class="state">
      <span class="spinner" aria-hidden="true"></span>
      Memuat pengaturan...
    </div>

    <div v-else-if="settings.error" class="state error">
      <AppIcon name="alert" :size="20" />
      {{ settings.error }}
      <button class="btn-ghost" @click="loadSettings(true)">Coba lagi</button>
    </div>

    <template v-else-if="settings.record">
      <p v-if="!settings.hasExtra" class="notice warn">
        <AppIcon name="alert" :size="17" />
        <span>
          Kolom pengaturan belum ada di database, jadi hanya teks hero dan about yang tersimpan. Jalankan
          <code>supabase/migrations/2026-12-11-keamanan-dan-pengaturan.sql</code> di Supabase SQL Editor.
        </span>
      </p>

      <!-- ---------- Halaman berbasis definisi (Profil, Kontak, Keahlian) ---------- -->
      <form v-if="page.groups" class="card-stack" @submit.prevent="save">
        <div v-for="g in page.groups" :key="g.title" class="card">
          <h2 class="card-title">{{ g.title }}</h2>
          <div class="card-fields">
            <FieldInput
              v-for="f in g.fields"
              :key="page.key + f.key"
              :field="f"
              :record="settings.record"
              :folder="'settings'"
              @busy="busy += $event ? 1 : -1"
              @error="formError = $event"
            />
          </div>
        </div>
      </form>

      <!-- ---------- Desain ---------- -->
      <DesignPanel v-else-if="page.key === 'design'" :design="settings.record.design" />

      <!-- ---------- Tampilan & teks ---------- -->
      <div v-else class="card-stack">
        <div class="card">
          <h2 class="card-title">Section yang tampil</h2>
          <p class="card-lead">Matikan untuk menyembunyikan section beserta menunya. Isinya tetap tersimpan.</p>
          <div class="section-grid">
            <label v-for="s in SECTIONS" :key="s.id" class="switch-row">
              <span>
                <span class="field-label">{{ s.label }}</span>
                <small>{{ hidden().includes(s.id) ? 'Disembunyikan' : 'Tampil' }}</small>
              </span>
              <input type="checkbox" class="switch" :checked="!hidden().includes(s.id)" @change="toggleSection(s.id)" />
            </label>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Teks situs</h2>
              <p class="card-lead">
                Judul section, label tombol, dan pesan form. Kosong = memakai teks bawaan (abu-abu).
                <strong v-if="changedCount">{{ changedCount }} teks diubah.</strong>
              </p>
            </div>
            <label class="search">
              <AppIcon name="search" :size="16" />
              <input v-model="textQuery" type="search" placeholder="Cari teks..." />
            </label>
          </div>

          <div v-for="g in textGroups" :key="g.name" class="text-group">
            <h3>{{ g.name }}</h3>
            <div v-for="item in g.items" :key="item.key" class="text-row" :class="{ changed: settings.record.texts[item.key] }">
              <code class="text-key">{{ item.key }}</code>
              <div class="bi">
                <label v-for="lang in ['en', 'id']" :key="lang" class="lang-input">
                  <span class="lang">{{ lang.toUpperCase() }}</span>
                  <input
                    type="text"
                    :value="textValue(item.key, lang)"
                    :placeholder="item.value[lang]"
                    @input="setText(item.key, lang, $event.target.value)"
                  />
                </label>
              </div>
              <button
                type="button"
                class="icon-btn"
                title="Kembalikan ke teks bawaan"
                aria-label="Kembalikan ke teks bawaan"
                :disabled="!settings.record.texts[item.key]"
                @click="resetText(item.key)"
              >
                <AppIcon name="x" :size="16" />
              </button>
            </div>
          </div>
          <p v-if="!textGroups.length" class="card-lead">Tidak ada teks yang cocok dengan "{{ textQuery }}".</p>
        </div>
      </div>

      <!-- ---------- Bilah simpan ---------- -->
      <div class="save-bar" :class="{ show: isDirty() || formError }">
        <p v-if="formError" class="form-error" role="alert"><AppIcon name="alert" :size="16" /> {{ formError }}</p>
        <p v-else class="save-note"><span class="dot-live"></span> Ada perubahan yang belum disimpan</p>
        <div class="foot-actions">
          <button type="button" class="btn-ghost" :disabled="saving" @click="discard">Batalkan</button>
          <button type="button" class="btn-primary" :disabled="saving || busy > 0" @click="save">
            <AppIcon name="check" :size="16" />
            {{ saving ? 'Menyimpan...' : 'Simpan perubahan' }}
          </button>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.settings-page {
  padding-bottom: 90px;
}

.card-stack {
  display: grid;
  gap: 18px;
}

.card-fields {
  display: grid;
  gap: 20px;
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 8px;
}

.card-head .search {
  width: min(280px, 100%);
}

.section-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}

.text-group {
  display: grid;
  gap: 8px;
  padding-top: 18px;
}

.text-group h3 {
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-3);
}

.text-row {
  display: grid;
  grid-template-columns: 150px 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
}

.text-row.changed {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent-soft) 45%, transparent);
}

.text-row .bi {
  grid-template-columns: 1fr 1fr;
}

.text-key {
  overflow: hidden;
  font-size: 0.76rem !important;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .text-row {
    grid-template-columns: 1fr auto;
  }

  .text-row .bi {
    grid-column: 1 / -1;
    grid-template-columns: 1fr;
  }
}
</style>
