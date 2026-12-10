<script setup>
// /admin > Desain: atur tampilan situs dan lihat hasilnya langsung di pratinjau (iframe situs sendiri).
// Nilai disimpan lewat bilah "Simpan perubahan" milik SettingsPage, ke site_settings.extra.design.
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { ACCENTS, FONTS, RADII, SHAPES, HERO_BGS, HERO_LAYOUTS, PRESETS, DESIGN_DEFAULT, sanitizeDesign } from '../design'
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

// font pilihan dimuat sekali untuk contoh huruf di tombol
const fontsHref =
  'https://fonts.googleapis.com/css2?' + FONTS.map((f) => `family=${f.replace(/ /g, '+')}:wght@600;700`).join('&') + '&display=swap'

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
            <span class="preset-swatch" :style="{ background: p.design.accent }"></span>
            <span>
              <strong :style="{ fontFamily: `'${p.design.font}'` }">{{ p.name }}</strong>
              <small>{{ p.note }}</small>
            </span>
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
      </div>

      <div class="card">
        <h2 class="card-title">Huruf</h2>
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
      </div>

      <div class="card">
        <h2 class="card-title">Bentuk</h2>
        <span class="field-label">Sudut kartu dan tombol</span>
        <div class="seg three">
          <button v-for="(r, key) in RADII" :key="key" type="button" :class="{ on: design.radius === key }" @click="set({ radius: key })">
            {{ r.label }}
          </button>
        </div>

        <span class="field-label">Bingkai foto</span>
        <div class="shapes">
          <button
            v-for="(label, key) in SHAPES"
            :key="key"
            type="button"
            class="shape-opt"
            :class="{ on: design.shape === key }"
            :aria-pressed="design.shape === key"
            @click="set({ shape: key })"
          >
            <span class="shape" :class="'s-' + key"></span>
            {{ label }}
          </button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Hero</h2>
        <span class="field-label">Latar</span>
        <div class="seg three">
          <button v-for="(label, key) in HERO_BGS" :key="key" type="button" :class="{ on: design.hero_bg === key }" @click="set({ hero_bg: key })">
            {{ label }}
          </button>
        </div>

        <span class="field-label">Posisi foto (layar lebar)</span>
        <div class="seg">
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
  gap: 8px;
}

.preset {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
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

.preset-swatch {
  flex-shrink: 0;
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.preset strong {
  display: block;
  font-size: 0.92rem;
}

.preset small {
  font-size: 0.78rem;
  color: var(--text-3);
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

.font-opt,
.shape-opt {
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

.font-opt.on,
.shape-opt.on {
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

.shapes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.shape-opt {
  flex-direction: column;
  justify-content: center;
  padding: 12px 6px;
  font-size: 0.8rem;
  text-align: center;
}

.shape {
  width: 34px;
  height: 34px;
  background: var(--accent);
}

.s-circle { border-radius: 50%; }
.s-squircle { border-radius: 30%; }
.s-arch { border-radius: 999px 999px 6px 6px; }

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
}
</style>
