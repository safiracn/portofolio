<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { supabase } from '../lib/supabase'
import { localRows } from '../content'
import { collections } from './collections'
import CollectionEditor from './CollectionEditor.vue'

// Hanya akun ini yang boleh mengubah data. Aturan yang sama dijaga di database (supabase/schema.sql),
// jadi pengecekan di sini hanya untuk tampilan; keamanannya tetap di database.
const ADMIN_EMAIL = 'firafizua@gmail.com'

const session = ref(null)
const ready = ref(false)
const email = ref('')
const sent = ref(false)
const authError = ref('')
const sending = ref(false)

const isAdmin = computed(() => session.value?.user?.email?.toLowerCase() === ADMIN_EMAIL)

const tabs = [{ key: 'settings', label: 'Pengaturan' }, ...collections.map((c) => ({ key: c.key, label: c.label }))]
const activeTab = ref('settings')
const activeCollection = computed(() => collections.find((c) => c.key === activeTab.value))

let subscription = null

onMounted(async () => {
  document.title = 'Admin, Portfolio'
  if (!supabase) {
    ready.value = true
    return
  }
  const { data } = await supabase.auth.getSession()
  session.value = data.session
  ready.value = true
  subscription = supabase.auth.onAuthStateChange((_event, s) => {
    session.value = s
  }).data.subscription
  if (isAdmin.value) loadSettings()
})

onBeforeUnmount(() => subscription?.unsubscribe())

async function sendLink() {
  authError.value = ''
  if (!email.value.trim()) {
    authError.value = 'Isi email dulu.'
    return
  }
  sending.value = true
  const { error } = await supabase.auth.signInWithOtp({
    email: email.value.trim(),
    // akun admin dibuat manual di dashboard Supabase; email lain tidak bisa mendaftar dari sini
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` }
  })
  sending.value = false
  if (error) {
    authError.value = /fetch/i.test(error.message)
      ? 'Tidak bisa terhubung ke Supabase. Cek internet dan isi VITE_SUPABASE_URL.'
      : /signups not allowed|not found/i.test(error.message)
        ? 'Email ini belum terdaftar sebagai pengguna di Supabase (Authentication > Users).'
        : error.message
    return
  }
  sent.value = true
}

async function signOut() {
  await supabase.auth.signOut()
  session.value = null
  sent.value = false
}

// ---------- Pengaturan: badge status ----------
const settings = ref({ status_show: true, status_en: '', status_id: '' })
const settingsMsg = ref('')
const settingsErr = ref('')

async function loadSettings() {
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
  if (error) settingsErr.value = error.message
  else if (data) settings.value = data
}

async function saveSettings() {
  settingsMsg.value = ''
  settingsErr.value = ''
  const { status_show, status_en, status_id } = settings.value
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 1, status_show, status_en, status_id, updated_at: new Date().toISOString() })
  if (error) settingsErr.value = error.message
  else settingsMsg.value = 'Pengaturan tersimpan.'
}

// ---------- Impor data lokal (sekali, saat database masih kosong) ----------
const importing = ref(false)
const importMsg = ref('')

async function importLocal() {
  if (!window.confirm('Salin semua data dari src/data/ ke database? Lakukan sekali saja saat tabel masih kosong.')) return
  importing.value = true
  importMsg.value = ''
  settingsErr.value = ''
  try {
    const counts = await Promise.all(
      ['projects', 'activities', 'writings'].map((t) =>
        supabase.from(t).select('id', { count: 'exact', head: true }).then((r) => {
          if (r.error) throw r.error
          return r.count
        })
      )
    )
    if (counts.some((c) => c > 0)) {
      throw new Error('Database sudah berisi data. Impor dibatalkan supaya tidak dobel.')
    }
    const { projectRows, activityRows, writingRows } = localRows()
    for (const [table, rows] of [['projects', projectRows], ['activities', activityRows], ['writings', writingRows]]) {
      const { error } = await supabase.from(table).insert(rows)
      if (error) throw error
    }
    importMsg.value = `Berhasil: ${projectRows.length} proyek, ${activityRows.length} organisasi/kepanitiaan, ${writingRows.length} tulisan.`
  } catch (err) {
    settingsErr.value = err.message
  }
  importing.value = false
}
</script>

<template>
  <div class="admin">
    <!-- Supabase belum diisi -->
    <div v-if="!supabase" class="center card">
      <h1>Backoffice belum tersambung</h1>
      <p>Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di <code>.env.local</code> (lokal) atau Environment Variables di Vercel, lalu build ulang.</p>
      <a class="a-btn ghost" href="/">Kembali ke situs</a>
    </div>

    <div v-else-if="!ready" class="center"><p>Memuat...</p></div>

    <!-- Login -->
    <div v-else-if="!session" class="center card">
      <h1>Masuk ke backoffice</h1>
      <template v-if="!sent">
        <p>Masukkan email admin. Link masuk akan dikirim ke email itu.</p>
        <form class="login" @submit.prevent="sendLink">
          <input v-model="email" type="email" autocomplete="email" placeholder="email@contoh.com" required />
          <button class="a-btn" type="submit" :disabled="sending">{{ sending ? 'Mengirim...' : 'Kirim link masuk' }}</button>
        </form>
        <p v-if="authError" class="error" role="alert">{{ authError }}</p>
      </template>
      <p v-else class="notice">Link masuk sudah dikirim ke <strong>{{ email }}</strong>. Buka email itu di perangkat ini.</p>
      <a class="back" href="/">Kembali ke situs</a>
    </div>

    <!-- Bukan admin -->
    <div v-else-if="!isAdmin" class="center card">
      <h1>Akses ditolak</h1>
      <p>Akun {{ session.user.email }} bukan admin.</p>
      <button class="a-btn ghost" @click="signOut">Keluar</button>
    </div>

    <!-- Dashboard -->
    <div v-else class="layout">
      <aside class="side">
        <p class="brand">Backoffice</p>
        <nav>
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="side-link"
            :class="{ on: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </nav>
        <div class="side-foot">
          <a href="/" target="_blank" rel="noopener">Lihat situs</a>
          <button class="a-btn ghost small" @click="signOut">Keluar</button>
        </div>
      </aside>

      <main class="main">
        <section v-if="activeTab === 'settings'" class="settings">
          <h2>Pengaturan</h2>

          <form class="panel" @submit.prevent="saveSettings">
            <h3>Badge status di hero</h3>
            <label class="check">
              <input v-model="settings.status_show" type="checkbox" />
              Tampilkan badge
            </label>
            <label>
              <small>English</small>
              <input v-model="settings.status_en" type="text" />
            </label>
            <label>
              <small>Indonesia</small>
              <input v-model="settings.status_id" type="text" />
            </label>
            <button class="a-btn" type="submit">Simpan</button>
            <p v-if="settingsMsg" class="notice">{{ settingsMsg }}</p>
          </form>

          <div class="panel">
            <h3>Impor data lokal</h3>
            <p>Salin isi <code>src/data/</code> (proyek, organisasi, kepanitiaan, publikasi, blog) ke database. Cukup sekali, saat database masih kosong.</p>
            <button class="a-btn ghost" :disabled="importing" @click="importLocal">
              {{ importing ? 'Mengimpor...' : 'Impor data lokal' }}
            </button>
            <p v-if="importMsg" class="notice">{{ importMsg }}</p>
          </div>

          <p v-if="settingsErr" class="error" role="alert">{{ settingsErr }}</p>
        </section>

        <CollectionEditor v-else :collection="activeCollection" />
      </main>
    </div>
  </div>
</template>

<style>
/* Gaya backoffice; memakai token warna situs dari style.css */
.admin {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

.admin h1 {
  font-size: 1.4rem;
  font-weight: 800;
}

.admin h2 {
  margin-bottom: 16px;
  font-size: 1.3rem;
  font-weight: 800;
}

.admin h3 {
  font-size: 1rem;
  font-weight: 700;
}

.admin code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--surface-2);
  font-size: 0.85em;
}

.admin .a-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--accent);
  color: var(--on-accent);
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

.admin .a-btn:disabled {
  opacity: 0.6;
  cursor: wait;
}

.admin .a-btn.ghost {
  background: transparent;
  border-color: var(--border-strong);
  color: var(--text);
}

.admin .a-btn.ghost:hover {
  background: var(--surface-2);
}

.admin .a-btn.danger {
  background: transparent;
  border-color: #f3b4b4;
  color: #b42318;
}

.admin .a-btn.danger:hover {
  background: #fee2e2;
}

.admin .a-btn.small {
  min-height: 34px;
  padding: 0 12px;
  font-size: 0.8rem;
}

.admin .icon {
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
  cursor: pointer;
}

.admin .icon:disabled {
  opacity: 0.35;
  cursor: default;
}

.admin .card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
}

.admin .center {
  display: grid;
  gap: 14px;
  max-width: 440px;
  margin: 12vh auto 0;
  padding: 28px;
}

.admin .login {
  display: grid;
  gap: 10px;
}

.admin input[type='email'],
.admin .settings input[type='text'] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-family: inherit;
  font-size: 0.92rem;
}

.admin .back {
  font-size: 0.86rem;
  color: var(--accent);
}

.admin .notice {
  padding: 10px 12px;
  border-radius: 8px;
  background: #dcfce7;
  color: #166534;
  font-size: 0.88rem;
}

.admin .error {
  padding: 10px 12px;
  border-radius: 8px;
  background: #fee2e2;
  color: #991b1b;
  font-size: 0.88rem;
}

.admin .layout {
  display: grid;
  grid-template-columns: 230px 1fr;
  min-height: 100vh;
}

.admin .side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 14px;
  border-right: 1px solid var(--border);
  background: var(--surface);
}

.admin .brand {
  padding: 0 8px;
  font-weight: 800;
  color: var(--text);
}

.admin .side nav {
  display: grid;
  gap: 2px;
}

.admin .side-link {
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-2);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.admin .side-link:hover {
  background: var(--surface-2);
}

.admin .side-link.on {
  background: var(--accent-soft);
  color: var(--accent);
}

.admin .side-foot {
  display: grid;
  gap: 10px;
  margin-top: auto;
  padding: 0 8px;
  font-size: 0.86rem;
}

.admin .side-foot a {
  color: var(--accent);
  font-weight: 600;
}

.admin .main {
  padding: 28px clamp(16px, 4vw, 40px);
  max-width: 980px;
}

.admin .settings {
  display: grid;
  gap: 16px;
}

.admin .panel {
  display: grid;
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
}

.admin .panel label {
  display: grid;
  gap: 4px;
}

.admin .panel label.check {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admin .panel small {
  font-size: 0.76rem;
  color: var(--text-3);
}

.admin .panel .a-btn {
  justify-self: start;
}

@media (max-width: 760px) {
  .admin .layout {
    grid-template-columns: 1fr;
  }

  .admin .side {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .admin .side nav {
    display: flex;
    flex-wrap: wrap;
  }
}
</style>
