// Desain situs yang bisa diatur dari /admin > Desain: warna aksen, font, sudut, bentuk foto,
// latar hero, posisi foto, dan animasi. Disimpan di site_settings.extra.design.
//
// Semua nilai disaring dulu (sanitizeDesign) sebelum dipakai, karena warna dan font masuk ke CSS.
// Hasil terakhir disimpan di localStorage supaya /theme-init.js bisa memasangnya sebelum halaman
// tergambar (tidak berkedip dari desain bawaan ke desain pilihan).

export const DESIGN_DEFAULT = {
  accent: '#2f5bea',
  font: 'Plus Jakarta Sans',
  radius: 'normal',
  shape: 'circle',
  hero_bg: 'dots',
  hero_layout: 'right',
  motion: true
}

export const ACCENTS = [
  { value: '#2f5bea', label: 'Safir' },
  { value: '#6d4aff', label: 'Ungu' },
  { value: '#0e9f8a', label: 'Teal' },
  { value: '#e0457b', label: 'Rose' },
  { value: '#ea6a1f', label: 'Oranye' },
  { value: '#334155', label: 'Grafit' }
]

export const FONTS = ['Plus Jakarta Sans', 'Inter', 'Poppins', 'DM Sans', 'Outfit', 'Space Grotesk', 'Lora']

export const RADII = {
  sharp: { label: 'Tajam', radius: 6, sm: 4, btn: 6 },
  normal: { label: 'Normal', radius: 14, sm: 8, btn: 10 },
  round: { label: 'Bulat', radius: 22, sm: 12, btn: 999 }
}

export const SHAPES = { circle: 'Lingkaran', squircle: 'Kotak tumpul', arch: 'Lengkung' }
export const HERO_BGS = { dots: 'Titik', grid: 'Garis kotak', plain: 'Polos' }
export const HERO_LAYOUTS = { right: 'Foto di kanan', left: 'Foto di kiri' }

// Kombinasi siap pakai; klik satu untuk mengisi semua pilihan sekaligus
export const PRESETS = [
  { name: 'Safir', note: 'Bawaan, biru bersih', design: { ...DESIGN_DEFAULT } },
  {
    name: 'Minimal',
    note: 'Grafit, tajam, tanpa animasi',
    design: { accent: '#334155', font: 'Inter', radius: 'sharp', shape: 'squircle', hero_bg: 'plain', hero_layout: 'right', motion: false }
  },
  {
    name: 'Hangat',
    note: 'Oranye, bulat, ramah',
    design: { accent: '#ea6a1f', font: 'Outfit', radius: 'round', shape: 'arch', hero_bg: 'dots', hero_layout: 'right', motion: true }
  },
  {
    name: 'Elegan',
    note: 'Ungu dengan font serif',
    design: { accent: '#6d4aff', font: 'Lora', radius: 'normal', shape: 'arch', hero_bg: 'plain', hero_layout: 'left', motion: true }
  },
  {
    name: 'Segar',
    note: 'Teal, kotak, latar grid',
    design: { accent: '#0e9f8a', font: 'Poppins', radius: 'round', shape: 'squircle', hero_bg: 'grid', hero_layout: 'right', motion: true }
  }
]

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback)

export function sanitizeDesign(d) {
  const x = d && typeof d === 'object' ? d : {}
  return {
    accent: /^#[0-9a-f]{6}$/i.test(x.accent || '') ? x.accent.toLowerCase() : DESIGN_DEFAULT.accent,
    font: pick(x.font, FONTS, DESIGN_DEFAULT.font),
    radius: pick(x.radius, Object.keys(RADII), DESIGN_DEFAULT.radius),
    shape: pick(x.shape, Object.keys(SHAPES), DESIGN_DEFAULT.shape),
    hero_bg: pick(x.hero_bg, Object.keys(HERO_BGS), DESIGN_DEFAULT.hero_bg),
    hero_layout: pick(x.hero_layout, Object.keys(HERO_LAYOUTS), DESIGN_DEFAULT.hero_layout),
    motion: x.motion !== false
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

export function fontHref(font) {
  if (font === DESIGN_DEFAULT.font) return ''
  const family = font.replace(/ /g, '+')
  return `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700;800&display=swap`
}

// Pasang desain ke halaman. `persist` = simpan untuk kunjungan berikutnya (bukan saat pratinjau).
export function applyDesign(design, { persist = true } = {}) {
  const d = sanitizeDesign(design)
  const root = document.documentElement
  const css = designCss(d)
  const href = fontHref(d.font)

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

  root.dataset.shape = d.shape
  root.dataset.heroBg = d.hero_bg
  root.dataset.heroLayout = d.hero_layout
  root.dataset.motion = d.motion ? 'on' : 'off'

  if (persist) {
    try {
      localStorage.setItem('design', JSON.stringify({ css, href, attrs: { shape: d.shape, heroBg: d.hero_bg, heroLayout: d.hero_layout, motion: root.dataset.motion } }))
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
