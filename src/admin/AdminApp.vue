<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { supabase, isRemembered } from '../lib/supabase'
import { localRows } from '../content'
import { collections } from './collections'
import { settingsPages } from './settings'
import { isDirty } from './settingsStore'
import { resolveAccess, IDLE_LIMIT_MS } from './auth'
import BrandMark from '../components/BrandMark.vue'
import LoginScreen from './LoginScreen.vue'
import CollectionEditor from './CollectionEditor.vue'
import SettingsPage from './SettingsPage.vue'
import PasswordCard from './PasswordCard.vue'
import { theme, toggleTheme } from '../theme'
import { toasts, toast } from './toast'
import './admin.css'

// ---------- Halaman ----------
const displayPage = {
  key: 'display',
  label: 'Tampilan & teks',
  icon: 'layout',
  description: 'Sembunyikan section dan ganti teks tombol, judul, atau pesan form.'
}
const designPage = {
  key: 'design',
  label: 'Desain',
  icon: 'palette',
  description: 'Warna, huruf, bentuk, dan hero situs. Hasilnya langsung terlihat di pratinjau.'
}
const overviewPage = { key: 'overview', label: 'Ringkasan', icon: 'office', description: '' }

// urutan menu konten mengikuti urutan section di situs
const contentOrder = ['featured', 'projects', 'experiences', 'education', 'organizations', 'committees', 'publications', 'blog']
const contentPages = contentOrder.map((k) => collections.find((c) => c.key === k))
const sitePages = [...settingsPages, designPage, displayPage]
const allPages = [overviewPage, ...contentPages, ...sitePages]

// Alamat: /admin#/<halaman>/<sub>. `sub` dipakai halaman koleksi untuk form: 'new' atau id baris.
const parseHash = () => {
  const [key = '', sub = ''] = window.location.hash.replace(/^#\/?/, '').split('/')
  return allPages.some((p) => p.key === key) ? { key, sub } : { key: 'overview', sub: '' }
}
const initialRoute = parseHash()
const activeTab = ref(initialRoute.key)
const subRoute = ref(initialRoute.sub)
const activePage = computed(() => allPages.find((p) => p.key === activeTab.value))
const activeCollection = computed(() => collections.find((c) => c.key === activeTab.value))
const menuOpen = ref(false)

const urlOf = (key, sub) => (key === 'overview' ? '/admin' : `/admin#/${key}${sub ? '/' + sub : ''}`)

function openTab(key) {
  activeTab.value = key
  subRoute.value = ''
  menuOpen.value = false
  history.replaceState(null, '', urlOf(key, ''))
  window.scrollTo(0, 0)
}

// Buka form sebagai halaman sendiri; tombol kembali browser menutupnya lagi
function openSub(sub) {
  subRoute.value = sub
  history.pushState({ form: true }, '', urlOf(activeTab.value, sub))
  window.scrollTo(0, 0)
}

function closeSub() {
  if (history.state?.form) history.back()
  else {
    subRoute.value = ''
    history.replaceState(null, '', urlOf(activeTab.value, ''))
  }
  window.scrollTo(0, 0)
}

function onPopState() {
  const r = parseHash()
  activeTab.value = r.key
  subRoute.value = r.sub
}

// ---------- Sesi & akses ----------
const session = ref(null)
const access = ref('loading') // loading | signed-out | mfa-enroll | mfa-verify | ready
const loginNotice = ref('')
let subscription = null

async function refreshAccess(s) {
  session.value = s
  try {
    const next = await resolveAccess(s)
    if (next === 'denied') {
      // akun selain admin langsung dikeluarkan; database juga menolak semua perubahannya
      loginNotice.value = `Akun ${s.user.email} tidak punya akses ke backoffice dan sudah dikeluarkan.`
      await supabase.auth.signOut()
      session.value = null
      access.value = 'signed-out'
      return
    }
    const wasReady = access.value === 'ready'
    access.value = next
    if (next === 'ready' && !wasReady) onReady()
  } catch (err) {
    loginNotice.value = err.message
    access.value = 'signed-out'
  }
}

async function signOut(notice = '') {
  await supabase.auth.signOut()
  loginNotice.value = notice
  session.value = null
  access.value = 'signed-out'
}

// ---------- Keluar otomatis kalau lama tidak aktif ----------
let lastActive = Date.now()
let idleTimer = null
const markActive = () => {
  lastActive = Date.now()
}
const activityEvents = ['pointerdown', 'keydown', 'scroll', 'visibilitychange']
// dilewati kalau "Ingat saya di komputer ini" dicentang saat masuk
function checkIdle() {
  if (isRemembered()) return
  if (access.value !== 'loading' && access.value !== 'signed-out' && Date.now() - lastActive > IDLE_LIMIT_MS) {
    signOut('Kamu dikeluarkan otomatis karena 30 menit tidak ada aktivitas.')
  }
}

// peringatan sebelum menutup tab kalau pengaturan belum disimpan
function beforeUnload(e) {
  if (isDirty()) e.preventDefault()
}

onMounted(async () => {
  document.title = 'Backoffice · Safira'
  // halaman admin tidak perlu muncul di mesin pencari
  const robots = document.createElement('meta')
  robots.name = 'robots'
  robots.content = 'noindex, nofollow'
  document.head.appendChild(robots)

  if (!supabase) return
  const { data } = await supabase.auth.getSession()
  await refreshAccess(data.session)
  // Panggilan Supabase lain tidak boleh ditunggu di dalam callback ini, jadi ditunda sebentar
  subscription = supabase.auth.onAuthStateChange((_event, s) => {
    setTimeout(() => refreshAccess(s), 0)
  }).data.subscription

  activityEvents.forEach((e) => window.addEventListener(e, markActive, { passive: true }))
  idleTimer = setInterval(checkIdle, 30 * 1000)
  window.addEventListener('beforeunload', beforeUnload)
  window.addEventListener('popstate', onPopState)
})

onBeforeUnmount(() => {
  subscription?.unsubscribe()
  activityEvents.forEach((e) => window.removeEventListener(e, markActive))
  clearInterval(idleTimer)
  window.removeEventListener('beforeunload', beforeUnload)
  window.removeEventListener('popstate', onPopState)
})

function onReady() {
  loginNotice.value = ''
  loadCounts()
  loadSecurity()
}

// ---------- Ringkasan: jumlah data per koleksi ----------
const counts = ref({})

async function loadCounts() {
  const entries = await Promise.all(
    collections.map(async (c) => {
      // tanpa `head`: permintaan HEAD ke tabel yang belum ada tidak mengembalikan error
      let q = supabase.from(c.table).select('id', { count: 'exact' }).range(0, 0)
      for (const [k, v] of Object.entries(c.filter)) q = q.eq(k, v)
      const { count, error } = await q
      // null = tabel belum ada (migrasi belum dijalankan); tidak dianggap kosong saat impor
      return [c.key, error ? null : count ?? 0]
    })
  )
  counts.value = Object.fromEntries(entries)
}

const totalItems = computed(() => Object.values(counts.value).reduce((a, b) => a + (b || 0), 0))

// ---------- Cek keamanan ----------
const security = ref({ signupClosed: null, dbRequires2fa: null })

async function loadSecurity() {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  const [authSettings, version] = await Promise.all([
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then((r) => r.json())
      .catch(() => null),
    supabase.rpc('backoffice_version')
  ])
  security.value = {
    signupClosed: authSettings ? authSettings.disable_signup === true : null,
    dbRequires2fa: !version.error && version.data >= 2
  }
}

const securityChecks = computed(() => [
  {
    ok: true,
    title: '2FA aktif di sesi ini',
    detail: 'Kamu masuk dengan link email dan kode authenticator.'
  },
  {
    ok: security.value.dbRequires2fa,
    title: 'Database mewajibkan 2FA',
    detail: security.value.dbRequires2fa
      ? 'Perubahan tanpa kode authenticator ditolak database.'
      : 'Jalankan supabase/migrations/2026-12-11-keamanan-dan-pengaturan.sql di Supabase SQL Editor.'
  },
  {
    ok: security.value.signupClosed,
    title: 'Pendaftaran akun baru ditutup',
    detail: security.value.signupClosed
      ? 'Tidak ada yang bisa membuat akun di project Supabase ini.'
      : 'Supabase > Authentication > Sign In / Providers > matikan "Allow new users to sign up".'
  },
  {
    ok: true,
    title: 'Keluar otomatis',
    detail: 'Sesi berakhir setelah 30 menit tidak ada aktivitas.'
  }
])
const securityScore = computed(() => securityChecks.value.filter((c) => c.ok).length)

// ---------- Impor data lokal (sekali, saat database masih kosong) ----------
const importing = ref(false)

// Hanya tabel yang masih kosong yang diisi, jadi data yang sudah ada tidak pernah dobel.
const emptyTables = computed(() => {
  const tables = [...new Set(collections.map((c) => c.table))]
  return tables.filter((t) => collections.filter((c) => c.table === t).every((c) => counts.value[c.key] === 0))
})
const missingTables = computed(() => Object.values(counts.value).includes(null))

async function importLocal() {
  const tables = emptyTables.value
  if (!tables.length) return
  importing.value = true
  try {
    const all = localRows()
    const done = []
    for (const table of tables) {
      const rows = all[table] || []
      if (!rows.length) continue
      // defaultToNull: false = kolom yang tidak diisi (mis. client_en pada proyek lain) memakai default tabel, bukan null
      const { error } = await supabase.from(table).insert(rows, { defaultToNull: false })
      if (error) throw error
      done.push(`${rows.length} ${table}`)
    }
    toast(`Impor selesai: ${done.join(', ')}.`)
    loadCounts()
  } catch (err) {
    toast(err.message, 'error')
  }
  importing.value = false
}

// ---------- Sapaan ----------
const greeting = (() => {
  const h = new Date().getHours()
  if (h < 11) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 18) return 'Selamat sore'
  return 'Selamat malam'
})()
const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
</script>

<template>
  <div class="admin">
    <!-- ---------- Belum tersambung ---------- -->
    <div v-if="!supabase" class="auth-page single">
      <div class="auth-card">
        <BrandMark :size="44" />
        <h1>Backoffice belum tersambung</h1>
        <p class="muted">
          Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> di <code>.env.local</code> (lokal) atau
          Environment Variables di Vercel, lalu jalankan ulang.
        </p>
        <a class="btn-ghost" href="/">Kembali ke situs</a>
      </div>
    </div>

    <div v-else-if="access === 'loading'" class="auth-page single">
      <span class="spinner" aria-label="Memuat"></span>
    </div>

    <!-- ---------- Login + 2FA ---------- -->
    <LoginScreen
      v-else-if="access !== 'ready'"
      :step="access === 'signed-out' ? 'email' : access"
      :email="session?.user?.email || ''"
      :notice="loginNotice"
      @verified="supabase.auth.getSession().then(({ data }) => refreshAccess(data.session))"
      @signout="signOut()"
    />

    <!-- ---------- Dashboard ---------- -->
    <div v-else class="shell">
      <aside class="side" :class="{ open: menuOpen }">
        <div class="brand">
          <BrandMark :size="38" />
          <span>
            <strong>Safira's Portfolio</strong>
            <small>Backoffice</small>
          </span>
        </div>

        <nav class="nav" aria-label="Menu backoffice">
          <button class="nav-item" :class="{ on: activeTab === 'overview' }" @click="openTab('overview')">
            <AppIcon name="office" :size="18" />
            <span>Ringkasan</span>
          </button>

          <p class="nav-group">Konten</p>
          <button
            v-for="c in contentPages"
            :key="c.key"
            class="nav-item"
            :class="{ on: activeTab === c.key }"
            @click="openTab(c.key)"
          >
            <AppIcon :name="c.icon" :size="18" />
            <span>{{ c.label }}</span>
            <small v-if="counts[c.key] != null" class="count">{{ counts[c.key] }}</small>
          </button>

          <p class="nav-group">Situs</p>
          <button
            v-for="p in sitePages"
            :key="p.key"
            class="nav-item"
            :class="{ on: activeTab === p.key }"
            @click="openTab(p.key)"
          >
            <AppIcon :name="p.icon" :size="18" />
            <span>{{ p.label }}</span>
          </button>
        </nav>

        <div class="side-foot">
          <div class="who">
            <span class="avatar">{{ session.user.email.charAt(0).toUpperCase() }}</span>
            <span class="who-text">
              <span class="who-mail">{{ session.user.email }}</span>
              <small><span class="dot-live"></span> 2FA aktif</small>
            </span>
          </div>
          <button class="side-logout" @click="signOut()">
            <AppIcon name="logout" :size="16" />
            Keluar
          </button>
        </div>
      </aside>

      <!-- HP: klik area gelap untuk menutup menu -->
      <div v-if="menuOpen" class="scrim" aria-hidden="true" @click="menuOpen = false"></div>

      <div class="body">
        <header class="topbar">
          <button class="icon-btn menu-btn" aria-label="Menu" @click="menuOpen = !menuOpen">
            <AppIcon :name="menuOpen ? 'x' : 'menu'" :size="20" />
          </button>
          <div class="topbar-title">
            <h1>{{ activePage.label }}</h1>
            <p v-if="activePage.description">{{ activePage.description }}</p>
          </div>
          <button
            class="icon-btn theme-btn"
            :aria-label="theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'"
            :title="theme === 'dark' ? 'Tema terang' : 'Tema gelap'"
            @click="toggleTheme"
          >
            <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" :size="18" />
          </button>
          <a class="btn-ghost" href="/" target="_blank" rel="noopener">
            <AppIcon name="external" :size="15" />
            <span class="hide-sm">Lihat situs</span>
          </a>
        </header>

        <main class="content">
          <!-- ---------- Ringkasan ---------- -->
          <div v-if="activeTab === 'overview'" class="overview">
            <section class="welcome">
              <div>
                <p class="welcome-date">{{ today }}</p>
                <h2>{{ greeting }}, Safira</h2>
                <p>{{ totalItems }} item konten tersimpan. Ubah apa saja di sini, situs ikut berubah tanpa perlu edit kode.</p>
              </div>
              <div class="welcome-actions">
                <button class="btn-light" @click="openTab('featured')">
                  <AppIcon name="plus" :size="16" /> Tambah proyek
                </button>
                <button class="btn-outline-light" @click="openTab('profile')">
                  <AppIcon name="pencil" :size="15" /> Edit profil
                </button>
              </div>
            </section>

            <section>
              <h2 class="section-label">Konten</h2>
              <div class="stat-grid">
                <button v-for="c in contentPages" :key="c.key" class="stat" @click="openTab(c.key)">
                  <span class="stat-icon"><AppIcon :name="c.icon" :size="19" /></span>
                  <strong>{{ counts[c.key] ?? '–' }}</strong>
                  <span>{{ c.label }}</span>
                  <AppIcon class="stat-go" name="arrowupright" :size="15" />
                </button>
              </div>
            </section>

            <div class="panels">
              <div class="panel-col">
                <section class="card">
                  <div class="card-head">
                    <h2 class="card-title">Keamanan</h2>
                    <span class="pill" :class="securityScore === securityChecks.length ? 'on' : 'warn'">
                      {{ securityScore }}/{{ securityChecks.length }} aman
                    </span>
                  </div>
                  <ul class="checks">
                    <li v-for="c in securityChecks" :key="c.title" :class="c.ok === null ? 'wait' : c.ok ? 'ok' : 'bad'">
                      <span class="check-icon">
                        <AppIcon :name="c.ok === null ? 'search' : c.ok ? 'check' : 'alert'" :size="15" />
                      </span>
                      <span>
                        <strong>{{ c.title }}</strong>
                        <small>{{ c.ok === null ? 'Memeriksa...' : c.detail }}</small>
                      </span>
                    </li>
                  </ul>
                </section>

                <PasswordCard />
              </div>

              <div class="panel-col">
                <section class="card">
                  <h2 class="card-title">Atur situs</h2>
                  <div class="quick">
                    <button v-for="p in sitePages" :key="p.key" class="quick-item" @click="openTab(p.key)">
                      <span class="stat-icon small"><AppIcon :name="p.icon" :size="16" /></span>
                      <span>
                        <strong>{{ p.label }}</strong>
                        <small>{{ p.description }}</small>
                      </span>
                    </button>
                  </div>
                </section>

                <section class="card">
                  <h2 class="card-title">Impor data lokal</h2>
                  <p class="card-lead">
                    Salin isi <code>src/data/</code> ke database. Hanya bagian yang masih kosong yang diisi, jadi aman diklik kapan saja.
                  </p>
                  <p v-if="missingTables" class="notice warn">
                    <AppIcon name="alert" :size="15" />
                    <span>Sebagian tabel belum ada. Jalankan dulu <code>supabase/migrations/2026-12-10-konten-dinamis.sql</code>.</span>
                  </p>
                  <p v-else-if="!emptyTables.length" class="notice ok">
                    <AppIcon name="check" :size="15" /> <span>Semua bagian sudah berisi data.</span>
                  </p>
                  <button class="btn-ghost" :disabled="importing || !emptyTables.length" @click="importLocal">
                    <AppIcon name="upload" :size="16" />
                    {{ importing ? 'Mengimpor...' : 'Impor data lokal' }}
                  </button>
                </section>
              </div>
            </div>
          </div>

          <CollectionEditor
            v-else-if="activeCollection"
            :collection="activeCollection"
            :item="subRoute"
            @open="openSub"
            @close="closeSub"
            @changed="loadCounts"
          />
          <SettingsPage v-else :key="activePage.key" :page="activePage" />
        </main>
      </div>
    </div>

    <!-- ---------- Toast ---------- -->
    <div class="toasts" aria-live="polite">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.type">
        <AppIcon :name="t.type === 'error' ? 'alert' : 'check'" :size="17" />
        {{ t.message }}
      </div>
    </div>
  </div>
</template>
