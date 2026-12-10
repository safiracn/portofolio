<script setup>
// Dropdown backoffice pengganti <select> bawaan browser.
// Pola listbox ARIA: tombol membuka daftar; panah atas/bawah, Home/End, Enter/Spasi, Esc, dan
// mengetik huruf pertama untuk melompat. Klik di luar menutup daftar.
import { ref, computed, nextTick, onBeforeUnmount } from 'vue'
import AppIcon from '../components/AppIcon.vue'

const props = defineProps({
  modelValue: { type: [String, Number, Boolean, null], default: '' },
  options: { type: Array, required: true }, // [{ value, label, hint?, image? }]
  placeholder: { type: String, default: 'Pilih...' },
  label: { type: String, default: '' }, // aria-label kalau tidak ada <label> yang terlihat
  compact: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue'])

const root = ref(null)
const list = ref(null)
const open = ref(false)
const active = ref(-1)
const uid = `sel-${Math.random().toString(36).slice(2, 9)}`

const selectedIndex = computed(() => props.options.findIndex((o) => o.value === props.modelValue))
const selected = computed(() => props.options[selectedIndex.value])

function onOutside(e) {
  if (!root.value?.contains(e.target)) close()
}

async function show() {
  if (open.value) return
  open.value = true
  active.value = Math.max(0, selectedIndex.value)
  document.addEventListener('pointerdown', onOutside)
  await nextTick()
  scrollToActive()
}

function close() {
  open.value = false
  document.removeEventListener('pointerdown', onOutside)
}

function choose(i) {
  const o = props.options[i]
  if (o) emit('update:modelValue', o.value)
  close()
  root.value?.querySelector('.sel-btn')?.focus()
}

function scrollToActive() {
  list.value?.children[active.value]?.scrollIntoView({ block: 'nearest' })
}

function move(to) {
  const n = props.options.length
  if (!n) return
  active.value = Math.min(n - 1, Math.max(0, to))
  nextTick(scrollToActive)
}

function onKey(e) {
  const k = e.key
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) {
      e.preventDefault()
      show()
    }
    return
  }
  if (k === 'ArrowDown') move(active.value + 1)
  else if (k === 'ArrowUp') move(active.value - 1)
  else if (k === 'Home') move(0)
  else if (k === 'End') move(props.options.length - 1)
  else if (k === 'Enter' || k === ' ') choose(active.value)
  else if (k === 'Escape' || k === 'Tab') {
    if (k === 'Escape') e.stopPropagation()
    close()
    return
  } else if (k.length === 1) {
    // lompat ke pilihan yang diawali huruf ini
    const i = props.options.findIndex((o, idx) => idx > active.value && o.label.toLowerCase().startsWith(k.toLowerCase()))
    const j = i === -1 ? props.options.findIndex((o) => o.label.toLowerCase().startsWith(k.toLowerCase())) : i
    if (j !== -1) move(j)
    return
  } else return
  e.preventDefault()
}

onBeforeUnmount(close)
</script>

<template>
  <div ref="root" class="sel" :class="{ open, compact }">
    <button
      type="button"
      class="sel-btn"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="uid"
      :aria-activedescendant="open && active >= 0 ? `${uid}-${active}` : undefined"
      :aria-label="label || undefined"
      @click="open ? close() : show()"
      @keydown="onKey"
    >
      <img v-if="selected?.image" :src="selected.image" alt="" class="sel-img" />
      <span class="sel-text" :class="{ placeholder: !selected }">{{ selected ? selected.label : placeholder }}</span>
      <AppIcon name="chevrondown" :size="16" class="sel-chev" />
    </button>

    <ul v-show="open" :id="uid" ref="list" class="sel-list" role="listbox" :aria-label="label || undefined">
      <li
        v-for="(o, i) in options"
        :id="`${uid}-${i}`"
        :key="String(o.value)"
        role="option"
        class="sel-opt"
        :class="{ active: i === active, chosen: i === selectedIndex }"
        :aria-selected="i === selectedIndex"
        @pointerenter="active = i"
        @click="choose(i)"
      >
        <img v-if="o.image" :src="o.image" alt="" class="sel-img" />
        <span class="sel-opt-text">
          {{ o.label }}
          <small v-if="o.hint">{{ o.hint }}</small>
        </span>
        <AppIcon v-if="i === selectedIndex" name="check" :size="15" class="sel-check" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.sel {
  position: relative;
  width: 100%;
}

.sel-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.compact .sel-btn {
  min-height: 34px;
  padding: 5px 9px;
  font-size: 0.8rem;
}

.sel-btn:hover {
  border-color: var(--text-3);
}

.sel-btn:focus-visible,
.open .sel-btn {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.sel-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sel-text.placeholder {
  color: var(--text-3);
}

.sel-chev {
  flex-shrink: 0;
  color: var(--text-3);
  transition: transform 0.2s ease;
}

.open .sel-chev {
  transform: rotate(180deg);
}

.sel-img {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  object-fit: contain;
}

.sel-list {
  position: absolute;
  z-index: 30;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  min-width: 180px;
  max-height: 280px;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 18px 40px -16px rgba(15, 27, 61, 0.35);
  animation: drop 0.14s ease-out;
}

@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

.sel-opt {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 8px;
  color: var(--text);
  font-size: 0.88rem;
  cursor: pointer;
}

.compact .sel-opt {
  padding: 7px 9px;
  font-size: 0.8rem;
}

.sel-opt.active {
  background: var(--surface-2);
}

.sel-opt.chosen {
  color: var(--accent);
  font-weight: 700;
}

.sel-opt-text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.sel-opt-text small {
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--text-3);
}

.sel-check {
  flex-shrink: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sel-list,
  .sel-chev {
    animation: none;
    transition: none;
  }
}
</style>
