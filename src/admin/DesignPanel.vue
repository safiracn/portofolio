<script setup>
// /admin > Desain: atur tampilan situs dan lihat hasilnya langsung di pratinjau (iframe situs sendiri).
// Nilai disimpan lewat bilah "Simpan perubahan" milik SettingsPage, ke site_settings.extra.design.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import {
  ACCENTS,
  FONTS,
  HEAD_FONTS,
  RADII,
  SHAPES,
  HERO_BGS,
  HERO_LAYOUTS,
  CARDS,
  BUTTONS,
  TITLES,
  PAGE_BGS,
  DENSITIES,
  PRESETS,
  DESIGN_DEFAULT,
  sanitizeDesign
} from '../design'
import { theme } from '../theme'

const props = defineProps({
  design: { type: Object, required: true }
})

const set = (patch) => Object.assign(props.design, patch)
const isPreset = (p) => JSON.stringify(sanitizeDesign(props.design)) === JSON.stringify(sanitizeDesign(p.design))
const customAccent = computed(() => !ACCENTS.some((a) => a.value === props.design.accent))

// ketik kode warna: hanya dipakai kalau formatnya #rrggbb
const hexDraft = ref(props.design.accent)
watch(
  () => props.design.accent,
  (v) => (hexDraft.value = v)
)
function onHex(v) {
  hexDraft.value = v
  if (/^#[0-9a-f]{6}$/i.test(v)) set({ accent: v.toLowerCase() })
}

// semua font pilihan dimuat sekali untuk contoh huruf di tombol
const headFonts = HEAD_FONTS.filter((f) => f !== 'same')
const fontsHref =
  'https://fonts.googleapis.com/css2?' +
  [...new Set([...FONTS, ...headFonts])].map((f) => `family=${f.replace(/ /g, '+')}:wght@600;700`).join('&') +
  '&display=swap'
const headFamily = (p) => `'${p.font_head === 'same' ? p.font : p.font_head}'`

// ---------- Pratinjau ----------
const frame = ref(null)
const stage = ref(null)
const device = ref('desktop')
const previewTheme = ref(theme.value)
const stageWidth = ref(800)
const deviceWidth = computed(() => (device.value === 'desktop' ? 1280 : 390))
const stageHeight = computed(() => (device.value === 'desktop' ? 620 : 700))
const scale = computed(() => Math.min(1, stageWidth.value / deviceWidth.value))

function send() {
  const win = frame.value?.contentWindow
  if (!win) return
  win.postMessage({ type: 'design-preview', design: JSON.parse(JSON.stringify(props.design)) }, location.origin)
  win.postMessage({ type: 'theme-preview', theme: previewTheme.value }, location.origin)
}

function onMessage(e) {
  if (e.origin === location.origin && e.source === frame.value?.contentWindow && e.data?.type === 'preview-ready') send()
}

watch(() => props.design, send, { deep: true })
watch(previewTheme, send)

let observer = null
onMounted(() => {
  window.addEventListener('message', onMessage)
  observer = new ResizeObserver(([entry]) => (stageWidth.value = entry.contentRect.width))
  observer.observe(stage.value)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  observer?.disconnect()
})
</script>

<template>
  <div class="design">
    <link rel="stylesheet" :href="fontsHref" />

    <!-- ---------- Pilihan ---------- -->
    <div class="controls">
      <div class="card">
        <h2 class="card-title">Preset</h2>
        <p class="card-lead">Satu klik mengganti semua pilihan di bawah. Setelah itu bebas diubah lagi.</p>
        <div class="presets">
          <button
            v-for="p in PRESETS"
            :key="p.name"
            type="button"
            class="preset"
            :class="{ on: isPreset(p) }"
            :aria-pressed="isPreset(p)"
            @click="set({ ...p.design })"
          >
            <span class="preset-art" :style="{ '--c': p.design.accent }">
              <span class="preset-dot" :class="'s-' + p.design.shape"></span>
              <span class="preset-lines"><i></i><i></i></span>
            </span>
            <strong :style="{ fontFamily: headFamily(p.design) }">{{ p.name }}</strong>
            <small>{{ p.note }}</small>
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Warna</h2>
        <div class="swatches" role="radiogroup" aria-label="Warna aksen">
          <button
            v-for="a in ACCENTS"
            :key="a.value"
            type="button"
            class="swatch"
            role="radio"
            :aria-checked="design.accent === a.value"
            :aria-label="a.label"
            :title="a.label"
            :style="{ background: a.value }"
            @click="set({ accent: a.value })"
          >
            <AppIcon v-if="design.accent === a.value" name="check" :size="16" />
          </button>
          <label class="swatch custom" :class="{ on: customAccent }" title="Warna sendiri">
            <input type="color" :value="design.accent" aria-label="Pilih warna sendiri" @input="set({ accent: $event.target.value })" />
            <AppIcon name="plus" :size="16" />
          </label>
        </div>
        <label class="field hex">
          <span class="field-label">Kode warna</span>
          <input type="text" :value="hexDraft" maxlength="7" spellcheck="false" @input="onHex($event.target.value.trim())" />
        </label>

        <span class="field-label">Latar halaman</span>
        <div class="tiles four">
          <button
            v-for="(label, key) in PAGE_BGS"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.page_bg === key }"
            :aria-pressed="design.page_bg === key"
            @click="set({ page_bg: key })"
          >
            <span class="mini-bg" :class="'pb-' + key"></span>
            {{ label }}
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Huruf</h2>
        <span class="field-label">Huruf isi</span>
        <div class="fonts">
          <button
            v-for="f in FONTS"
            :key="f"
            type="button"
            class="font-opt"
            :class="{ on: design.font === f }"
            :aria-pressed="design.font === f"
            :style="{ fontFamily: `'${f}'` }"
            @click="set({ font: f })"
          >
            <span class="aa">Aa</span>
            {{ f }}
          </button>
        </div>

        <span class="field-label">Huruf judul</span>
        <div class="fonts">
          <button
            v-for="f in HEAD_FONTS"
            :key="f"
            type="button"
            class="font-opt"
            :class="{ on: design.font_head === f }"
            :aria-pressed="design.font_head === f"
            :style="{ fontFamily: `'${f === 'same' ? design.font : f}'` }"
            @click="set({ font_head: f })"
          >
            <span class="aa">Aa</span>
            {{ f === 'same' ? 'Sama dengan isi' : f }}
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Kartu dan tombol</h2>
        <span class="field-label">Gaya kartu</span>
        <div class="tiles">
          <button
            v-for="(c, key) in CARDS"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.card === key }"
            :aria-pressed="design.card === key"
            :title="c.note"
            @click="set({ card: key })"
          >
            <span class="mini-card" :class="'c-' + key"><i></i><i></i></span>
            {{ c.label }}
          </button>
        </div>

        <span class="field-label">Tombol utama</span>
        <div class="tiles four">
          <button
            v-for="(label, key) in BUTTONS"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.button === key }"
            :aria-pressed="design.button === key"
            @click="set({ button: key })"
          >
            <span class="mini-btn" :class="'b-' + key">CV</span>
            {{ label }}
          </button>
        </div>

        <span class="field-label">Sudut kartu dan tombol</span>
        <div class="seg four">
          <button v-for="(r, key) in RADII" :key="key" type="button" :class="{ on: design.radius === key }" @click="set({ radius: key })">
            {{ r.label }}
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Judul bagian</h2>
        <div class="tiles">
          <button
            v-for="(label, key) in TITLES"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.title === key }"
            :aria-pressed="design.title === key"
            @click="set({ title: key })"
          >
            <span class="mini-title" :class="'t-' + key"><b>Proyek</b></span>
            {{ label }}
          </button>
        </div>

        <span class="field-label">Jarak antar bagian</span>
        <div class="seg three">
          <button v-for="(label, key) in DENSITIES" :key="key" type="button" :class="{ on: design.density === key }" @click="set({ density: key })">
            {{ label }}
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Hero</h2>
        <span class="field-label">Bingkai foto</span>
        <div class="tiles four">
          <button
            v-for="(label, key) in SHAPES"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.shape === key }"
            :aria-pressed="design.shape === key"
            @click="set({ shape: key })"
          >
            <span class="shape" :class="'s-' + key"></span>
            {{ label }}
          </button>
        </div>

        <span class="field-label">Latar</span>
        <div class="tiles">
          <button
            v-for="(label, key) in HERO_BGS"
            :key="key"
            type="button"
            class="tile"
            :class="{ on: design.hero_bg === key }"
            :aria-pressed="design.hero_bg === key"
            @click="set({ hero_bg: key })"
          >
            <span class="mini-bg" :class="'hb-' + key"></span>
            {{ label }}
          </button>
        </div>

        <span class="field-label">Tata letak (layar lebar)</span>
        <div class="seg three">
          <button
            v-for="(label, key) in HERO_LAYOUTS"
            :key="key"
            type="button"
            :class="{ on: design.hero_layout === key }"
            @click="set({ hero_layout: key })"
          >
            {{ label }}
          </button>
        </div>

        <label class="switch-row">
          <span>
            <span class="field-label">Animasi</span>
            <small>{{ design.motion ? 'Cahaya bergerak dan ikon mengorbit foto' : 'Hero diam' }}</small>
          </span>
          <input type="checkbox" class="switch" :checked="design.motion" @change="set({ motion: $event.target.checked })" />
        </label>
      </div>

      <button type="button" class="btn-ghost reset" @click="set({ ...DESIGN_DEFAULT })">
        <AppIcon name="x" :size="15" /> Kembalikan desain bawaan
      </button>
    </div>

    <!-- ---------- Pratinjau ---------- -->
    <div class="preview card">
      <div class="preview-bar">
        <div class="seg">
          <button type="button" :class="{ on: device === 'desktop' }" @click="device = 'desktop'">Laptop</button>
          <button type="button" :class="{ on: device === 'mobile' }" @click="device = 'mobile'">HP</button>
        </div>
        <div class="seg">
          <button type="button" :class="{ on: previewTheme === 'light' }" @click="previewTheme = 'light'">Terang</button>
          <button type="button" :class="{ on: previewTheme === 'dark' }" @click="previewTheme = 'dark'">Gelap</button>
        </div>
      </div>

      <div ref="stage" class="stage" :style="{ height: stageHeight + 'px' }">
        <iframe
          ref="frame"
          src="/?preview=1"
          title="Pratinjau situs"
          :style="{
            width: deviceWidth + 'px',
            height: stageHeight / scale + 'px',
            transform: `scale(${scale})`,
            left: Math.max(0, (stageWidth - deviceWidth * scale) / 2) + 'px'
          }"
        ></iframe>
      </div>
      <p class="card-lead">Pratinjau belum tersimpan. Klik <strong>Simpan perubahan</strong> supaya situs ikut berubah.</p>
    </div>
  </div>
</template>

<style scoped>
.design {
  display: grid;
  grid-template-columns: minmax(300px, 400px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.controls {
  display: grid;
  gap: 18px;
}

.controls .card {
  display: grid;
  gap: 12px;
}

/* ---------- Preset ---------- */
.presets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.preset {
  display: grid;
  gap: 2px;
  padding: 8px 8px 10px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.preset:hover {
  border-color: var(--border-strong);
}

.preset.on {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

/* gambar kecil: bentuk foto + kartu dengan warna preset */
.preset-art {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 46px;
  margin-bottom: 6px;
  padding: 8px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--c) 12%, var(--surface));
}

.preset-dot {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--c);
}

.preset-lines {
  display: grid;
  flex: 1;
  gap: 5px;
}

.preset-lines i {
  height: 6px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--c) 45%, transparent);
}

.preset-lines i + i {
  width: 60%;
  background: color-mix(in srgb, var(--text-3) 35%, transparent);
}

.preset strong {
  font-size: 0.9rem;
  line-height: 1.2;
}

.preset small {
  font-size: 0.74rem;
  line-height: 1.35;
  color: var(--text-3);
}

/* ---------- Pilihan bergambar ---------- */
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
  gap: 8px;
}

.tiles.four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 84px;
  padding: 10px 6px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  text-align: center;
  cursor: pointer;
}

.tile:hover {
  border-color: var(--border-strong);
}

.tile.on {
  border-color: var(--accent);
  background: var(--accent-soft);
}

/* contoh kartu */
.mini-card {
  display: grid;
  gap: 4px;
  width: 52px;
  height: 34px;
  padding: 7px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--surface);
}

.mini-card i {
  height: 5px;
  border-radius: 3px;
  background: var(--border-strong);
}

.mini-card i + i {
  width: 60%;
}

.mini-card.c-shadow {
  border-color: transparent;
  box-shadow: 0 6px 14px -6px rgba(15, 27, 61, 0.45);
}

.mini-card.c-flat {
  border-color: transparent;
  background: var(--surface-2);
}

.mini-card.c-glass {
  border-color: color-mix(in srgb, var(--accent) 30%, transparent);
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 18%, transparent), transparent);
}

.mini-card.c-brutal {
  border: 2px solid var(--text);
  border-radius: 3px;
  box-shadow: 3px 3px 0 var(--text);
}

/* contoh tombol */
.mini-btn {
  padding: 5px 14px;
  border: 2px solid transparent;
  border-radius: 7px;
  font-size: 0.72rem;
  font-weight: 800;
  color: #fff;
  background: var(--accent);
}

.mini-btn.b-gradient {
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 60%, #fff), var(--accent));
  box-shadow: 0 6px 12px -6px var(--accent);
}

.mini-btn.b-soft {
  background: color-mix(in srgb, var(--accent) 16%, var(--surface));
  color: var(--accent);
}

.mini-btn.b-brutal {
  border-color: var(--text);
  border-radius: 3px;
  box-shadow: 2px 2px 0 var(--text);
}

/* contoh judul bagian */
.mini-title {
  display: grid;
  width: 64px;
  font-size: 0.82rem;
  text-align: left;
}

.mini-title b {
  position: relative;
  width: fit-content;
}

.mini-title b::after {
  content: '';
  display: block;
  width: 18px;
  height: 3px;
  margin-top: 3px;
  border-radius: 2px;
  background: var(--accent);
}

.mini-title.t-center b {
  justify-self: center;
}

.mini-title.t-center b::after {
  margin: 3px auto 0;
}

.mini-title.t-bar b {
  padding-left: 7px;
}

.mini-title.t-bar b::after {
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: 0;
  width: 3px;
  height: auto;
  margin: 0;
}

.mini-title.t-highlight b {
  background: linear-gradient(transparent 55%, color-mix(in srgb, var(--accent) 35%, transparent) 55% 90%, transparent 90%);
}

.mini-title.t-highlight b::after,
.mini-title.t-plain b::after {
  display: none;
}

/* contoh latar */
.mini-bg {
  width: 52px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background-color: var(--surface);
}

.pb-tint {
  background-color: color-mix(in srgb, var(--accent) 12%, var(--surface));
}

.pb-dots,
.hb-dots {
  background-image: radial-gradient(var(--text-3) 0.8px, transparent 1.2px);
  background-size: 7px 7px;
}

.pb-glow {
  background-image: radial-gradient(circle at 100% 0, color-mix(in srgb, var(--accent) 35%, transparent), transparent 70%);
}

.hb-grid {
  background-image: linear-gradient(var(--border-strong) 1px, transparent 1px), linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);
  background-size: 9px 9px;
}

.hb-lines {
  background-image: repeating-linear-gradient(135deg, var(--border-strong) 0 1px, transparent 1px 6px);
}

.hb-aurora {
  background-image: radial-gradient(circle at 20% 20%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 60%),
    radial-gradient(circle at 85% 90%, rgba(245, 165, 36, 0.45), transparent 60%);
}

/* ---------- Warna ---------- */
.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.swatch {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 12px;
  color: #fff;
  cursor: pointer;
}

.swatch[aria-checked='true'],
.swatch.custom.on {
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--text);
}

.swatch.custom {
  border: 1.5px dashed var(--border-strong);
  background: var(--surface-2);
  color: var(--text-2);
}

/* input warna menutupi kotaknya, jadi klik di mana saja membuka pemilih warna */
.swatch.custom input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.hex input {
  font-family: ui-monospace, monospace;
  text-transform: lowercase;
}

/* ---------- Huruf ---------- */
.fonts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.font-opt {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text);
  font-size: 0.86rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.font-opt.on {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.aa {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--accent);
}

/* ---------- Bentuk ---------- */
.seg.three {
  grid-template-columns: repeat(3, 1fr);
}

.seg.four {
  grid-template-columns: repeat(4, 1fr);
}

.shape {
  width: 30px;
  height: 30px;
  background: var(--accent);
}

.s-circle { border-radius: 50%; }
.s-squircle { border-radius: 30%; }
.s-arch { border-radius: 999px 999px 6px 6px; }
.s-blob { border-radius: 58% 42% 46% 54% / 52% 44% 56% 48%; }

.reset {
  justify-self: start;
}

/* ---------- Pratinjau ---------- */
.preview {
  position: sticky;
  top: 96px;
  display: grid;
  gap: 12px;
}

.preview-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
}

.preview-bar .seg {
  min-width: 190px;
}

.stage {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
}

.stage iframe {
  position: absolute;
  top: 0;
  border: none;
  background: #fff;
  transform-origin: top left;
}

@media (max-width: 1100px) {
  .design {
    grid-template-columns: 1fr;
  }

  .preview {
    position: static;
    order: -1;
  }
}

@media (max-width: 420px) {
  .fonts {
    grid-template-columns: 1fr;
  }

  .tiles.four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
