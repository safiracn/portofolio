// Desain situs yang bisa diatur dari /admin > Desain: warna aksen, huruf isi dan judul, sudut, bentuk
// foto, latar dan tata letak hero, gaya kartu, tombol, judul bagian, latar halaman, jarak, dan animasi.
// Disimpan di site_settings.extra.design.
//
// Semua nilai disaring dulu (sanitizeDesign) sebelum dipakai, karena warna dan font masuk ke CSS.
// Hasil terakhir disimpan di localStorage supaya /theme-init.js bisa memasangnya sebelum halaman
// tergambar (tidak berkedip dari desain bawaan ke desain pilihan).
//
// Pilihan selain warna dan huruf dipasang sebagai atribut data-* di <html>; CSS-nya ada di style.css
// (kartu, tombol, judul bagian, latar halaman, jarak) dan HomeSection.vue (hero).

export const DESIGN_DEFAULT = {
  accent: '#2f5bea',
  font: 'Plus Jakarta Sans',
  font_head: 'same',
  radius: 'normal',
  shape: 'circle',
  hero_bg: 'dots',
  hero_layout: 'right',
  card: 'outline',
  button: 'gradient',
  title: 'underline',
  page_bg: 'plain',
  density: 'normal',
  motion: true
}

export const ACCENTS = [
  { value: '#2f5bea', label: 'Safir' },
  { value: '#0284c7', label: 'Langit' },
  { value: '#0e9f8a', label: 'Teal' },
  { value: '#16a34a', label: 'Hijau' },
  { value: '#65a30d', label: 'Zaitun' },
  { value: '#d97706', label: 'Kunyit' },
  { value: '#ea6a1f', label: 'Oranye' },
  { value: '#dc2626', label: 'Merah' },
  { value: '#e0457b', label: 'Rose' },
  { value: '#c026d3', label: 'Fuchsia' },
  { value: '#6d4aff', label: 'Ungu' },
  { value: '#334155', label: 'Grafit' }
]

// nama font Google -> ketebalan yang tersedia (meminta ketebalan yang tidak ada membuat Google Fonts menolak)
const FULL = '400;500;600;700;800'
const UPTO_700 = '400;500;600;700'
export const FONT_WEIGHTS = {
  'Plus Jakarta Sans': FULL,
  Inter: FULL,
  Poppins: FULL,
  'DM Sans': FULL,
  Outfit: FULL,
  Manrope: FULL,
  Sora: FULL,
  Figtree: FULL,
  Nunito: FULL,
  'Space Grotesk': UPTO_700,
  'IBM Plex Sans': UPTO_700,
  Lora: UPTO_700
}
export const FONTS = Object.keys(FONT_WEIGHTS)

// huruf khusus judul; 'same' = sama dengan huruf isi
const HEAD_WEIGHTS = {
  Fraunces: '600;700;800',
  'Playfair Display': '600;700;800',
  'Bricolage Grotesque': '600;700;800',
  Syne: '600;700;800',
  Unbounded: '600;700;800',
  'Space Grotesk': '600;700',
  'JetBrains Mono': '600;700;800'
}
export const HEAD_FONTS = ['same', ...Object.keys(HEAD_WEIGHTS)]

export const RADII = {
  square: { label: 'Kotak', radius: 0, sm: 0, btn: 0 },
  sharp: { label: 'Tajam', radius: 6, sm: 4, btn: 6 },
  normal: { label: 'Normal', radius: 14, sm: 8, btn: 10 },
  round: { label: 'Bulat', radius: 22, sm: 12, btn: 999 }
}

export const SHAPES = { circle: 'Lingkaran', squircle: 'Kotak tumpul', arch: 'Lengkung', blob: 'Blob' }
export const HERO_BGS = { dots: 'Titik', grid: 'Garis kotak', lines: 'Garis miring', aurora: 'Aurora', plain: 'Polos' }
export const HERO_LAYOUTS = { right: 'Foto kanan', left: 'Foto kiri', center: 'Tengah' }

export const CARDS = {
  outline: { label: 'Garis', note: 'Garis tipis' },
  shadow: { label: 'Bayangan', note: 'Tanpa garis, melayang' },
  flat: { label: 'Datar', note: 'Blok warna lembut' },
  glass: { label: 'Kaca', note: 'Transparan buram' },
  brutal: { label: 'Brutal', note: 'Garis tebal, bayangan tegas' }
}
export const BUTTONS = { gradient: 'Gradasi', solid: 'Polos', soft: 'Lembut', brutal: 'Brutal' }
export const TITLES = { underline: 'Garis bawah', center: 'Tengah', bar: 'Garis samping', highlight: 'Stabilo', plain: 'Polos' }
export const PAGE_BGS = { plain: 'Polos', tint: 'Warna aksen', dots: 'Titik', glow: 'Cahaya' }
export const DENSITIES = { compact: 'Rapat', normal: 'Normal', airy: 'Lega' }

// Kombinasi siap pakai; klik satu untuk mengisi semua pilihan sekaligus
const preset = (name, note, design) => ({ name, note, design: { ...DESIGN_DEFAULT, ...design } })
export const PRESETS = [
  preset('Safir', 'Bawaan, biru bersih', {}),
  preset('Minimal', 'Grafit, tajam, tenang', {
    accent: '#334155', font: 'Inter', radius: 'sharp', shape: 'squircle', hero_bg: 'plain', button: 'solid', title: 'plain', density: 'airy', motion: false
  }),
  preset('Hangat', 'Oranye, bulat, ramah', {
    accent: '#ea6a1f', font: 'Outfit', radius: 'round', shape: 'arch', card: 'shadow', button: 'solid', page_bg: 'tint'
  }),
  preset('Elegan', 'Ungu, judul serif', {
    accent: '#6d4aff', font: 'DM Sans', font_head: 'Playfair Display', shape: 'arch', hero_bg: 'plain', hero_layout: 'left', card: 'shadow', title: 'center', density: 'airy'
  }),
  preset('Segar', 'Teal, latar grid', {
    accent: '#0e9f8a', font: 'Poppins', radius: 'round', shape: 'squircle', hero_bg: 'grid', card: 'flat', button: 'soft'
  }),
  preset('Brutal', 'Garis tebal, berani', {
    accent: '#d97706', font: 'Space Grotesk', font_head: 'Unbounded', radius: 'square', shape: 'squircle', hero_bg: 'grid', card: 'brutal', button: 'brutal', title: 'highlight', density: 'compact'
  }),
  preset('Kaca', 'Aurora dan kartu transparan', {
    accent: '#6d4aff', font: 'Sora', radius: 'round', shape: 'blob', hero_bg: 'aurora', card: 'glass', page_bg: 'glow'
  }),
  preset('Editorial', 'Seperti majalah', {
    accent: '#dc2626', font: 'Lora', font_head: 'Fraunces', radius: 'square', shape: 'arch', hero_bg: 'plain', hero_layout: 'center', button: 'solid', title: 'bar', density: 'airy'
  }),
  preset('Teknis', 'Huruf kode, garis miring', {
    accent: '#16a34a', font: 'IBM Plex Sans', font_head: 'JetBrains Mono', radius: 'sharp', shape: 'squircle', hero_bg: 'lines', card: 'outline', button: 'solid', title: 'bar', page_bg: 'dots'
  }),
  preset('Pastel', 'Rose lembut, blob', {
    accent: '#e0457b', font: 'Nunito', radius: 'round', shape: 'blob', hero_bg: 'aurora', card: 'flat', button: 'soft', title: 'highlight', page_bg: 'tint'
  }),
  preset('Korporat', 'Biru langit, rapi', {
    accent: '#0284c7', font: 'Manrope', radius: 'sharp', shape: 'squircle', hero_bg: 'plain', card: 'shadow', button: 'solid', title: 'bar', density: 'compact'
  }),
  preset('Kreatif', 'Fuchsia, judul nyentrik', {
    accent: '#c026d3', font: 'Figtree', font_head: 'Syne', radius: 'round', shape: 'blob', hero_bg: 'dots', hero_layout: 'center', card: 'shadow', title: 'center', page_bg: 'glow'
  })
]

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback)

export function sanitizeDesign(d) {
  const x = d && typeof d === 'object' ? d : {}
  const D = DESIGN_DEFAULT
  return {
    accent: /^#[0-9a-f]{6}$/i.test(x.accent || '') ? x.accent.toLowerCase() : D.accent,
    font: pick(x.font, FONTS, D.font),
    font_head: pick(x.font_head, HEAD_FONTS, D.font_head),
    radius: pick(x.radius, Object.keys(RADII), D.radius),
    shape: pick(x.shape, Object.keys(SHAPES), D.shape),
    hero_bg: pick(x.hero_bg, Object.keys(HERO_BGS), D.hero_bg),
    hero_layout: pick(x.hero_layout, Object.keys(HERO_LAYOUTS), D.hero_layout),
    card: pick(x.card, Object.keys(CARDS), D.card),
    button: pick(x.button, Object.keys(BUTTONS), D.button),
    title: pick(x.title, Object.keys(TITLES), D.title),
    page_bg: pick(x.page_bg, Object.keys(PAGE_BGS), D.page_bg),
    density: pick(x.density, Object.keys(DENSITIES), D.density),
    motion: x.motion !== false
  }
}

// atribut data-* di <html> untuk pilihan yang diatur lewat CSS
function designAttrs(d) {
  return {
    shape: d.shape,
    heroBg: d.hero_bg,
    heroLayout: d.hero_layout,
    card: d.card,
    button: d.button,
    title: d.title,
    pageBg: d.page_bg,
    density: d.density,
    motion: d.motion ? 'on' : 'off'
  }
}

// ---------- Warna ----------
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l * 100]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s * 100, l * 100]
}

const hsl = (h, s, l, a = 1) =>
  `hsl(${h.toFixed(1)} ${Math.min(100, s).toFixed(1)}% ${Math.max(0, Math.min(100, l)).toFixed(1)}%${a < 1 ? ` / ${a}` : ''})`

// kecerahan relatif (WCAG) untuk memilih teks putih atau gelap di atas warna aksen
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16)
  const lin = (v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255)
}

// CSS variabel untuk tema terang dan gelap. Selector `html:root` sedikit lebih spesifik dari `:root`
// di style.css, jadi tetap menang walau style.css dimuat sesudahnya. Warna bawaan tidak ditulis ulang.
export function designCss(design) {
  const d = sanitizeDesign(design)
  const r = RADII[d.radius]
  const rules = [`--radius: ${r.radius}px; --radius-sm: ${r.sm}px; --radius-btn: ${r.btn}px;`]
  if (d.font !== DESIGN_DEFAULT.font) rules.push(`--font: '${d.font}';`)
  if (d.font_head !== 'same') rules.push(`--font-head: '${d.font_head}';`)

  let css = ''
  if (d.accent !== DESIGN_DEFAULT.accent) {
    const [h, s, l] = hexToHsl(d.accent)
    const onLight = luminance(d.accent) > 0.36 ? '#0b1020' : '#ffffff'
    css +=
      `html:root{--accent:${d.accent};--accent-soft:${hsl(h, s * 0.8, 94)};--on-accent:${onLight};` +
      `--accent-grad:linear-gradient(135deg,${hsl(h, s, l + 14)} 0%,${hsl(h, s, l + 4)} 55%,${d.accent} 100%);` +
      `--accent-glow:${hsl(h, s, l, 0.35)};}` +
      `html:root[data-theme='dark']{--accent:${hsl(h, Math.min(s, 90), 72)};--accent-soft:${hsl(h, Math.min(s, 45), 20)};--on-accent:#0b1020;` +
      `--accent-grad:linear-gradient(135deg,${hsl(h, Math.min(s, 95), 82)} 0%,${hsl(h, Math.min(s, 90), 72)} 55%,${hsl(h, Math.min(s, 85), 65)} 100%);` +
      `--accent-glow:${hsl(h, s, 70, 0.28)};}`
  }
  return `html:root{${rules.join('')}}` + css
}

// satu link Google Fonts untuk huruf isi dan huruf judul (kosong kalau semuanya bawaan)
export function fontHref(design) {
  const d = sanitizeDesign(design)
  const families = []
  if (d.font !== DESIGN_DEFAULT.font) families.push([d.font, FONT_WEIGHTS[d.font]])
  if (d.font_head !== 'same' && d.font_head !== d.font) families.push([d.font_head, HEAD_WEIGHTS[d.font_head]])
  if (!families.length) return ''
  const q = families.map(([f, w]) => `family=${f.replace(/ /g, '+')}:wght@${w}`).join('&')
  return `https://fonts.googleapis.com/css2?${q}&display=swap`
}

// Pasang desain ke halaman. `persist` = simpan untuk kunjungan berikutnya (bukan saat pratinjau).
export function applyDesign(design, { persist = true } = {}) {
  const d = sanitizeDesign(design)
  const root = document.documentElement
  const css = designCss(d)
  const href = fontHref(d)
  const attrs = designAttrs(d)

  let style = document.getElementById('design-vars')
  if (!style) {
    style = document.createElement('style')
    style.id = 'design-vars'
    document.head.appendChild(style)
  }
  style.textContent = css

  let link = document.getElementById('design-font')
  if (href) {
    if (!link) {
      link = document.createElement('link')
      link.id = 'design-font'
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }
    if (link.href !== href) link.href = href
  } else if (link) {
    link.remove()
  }

  Object.assign(root.dataset, attrs)

  if (persist) {
    try {
      localStorage.setItem('design', JSON.stringify({ css, href, attrs }))
    } catch (e) {}
  }
}

// Halaman situs di dalam iframe pratinjau /admin > Desain: terima desain dan tema dari halaman admin
// (asal yang sama saja), tanpa menyimpannya.
export const isPreview = window.parent !== window && new URLSearchParams(location.search).has('preview')

export function listenForPreview() {
  if (!isPreview) return
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent) return
    const msg = e.data || {}
    if (msg.type === 'design-preview') applyDesign(msg.design, { persist: false })
    if (msg.type === 'theme-preview' && (msg.theme === 'light' || msg.theme === 'dark')) {
      document.documentElement.dataset.theme = msg.theme
    }
  })
  window.parent.postMessage({ type: 'preview-ready' }, location.origin)
}
