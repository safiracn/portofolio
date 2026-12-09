import { reactive } from 'vue'

// Satu popup gambar untuk seluruh situs. Komponen mana pun cukup memanggil openLightbox().
export const lightbox = reactive({
  open: false,
  title: '',
  images: [], // [{ src, kind: 'desktop' | 'mobile' }]
  index: 0
})

export function openLightbox(images, index = 0, title = '') {
  lightbox.images = images.filter((img) => img?.src)
  if (!lightbox.images.length) return
  lightbox.index = Math.min(Math.max(index, 0), lightbox.images.length - 1)
  lightbox.title = title
  lightbox.open = true
}

export function closeLightbox() {
  lightbox.open = false
}

export function stepLightbox(step) {
  const n = lightbox.images.length
  if (n > 1) lightbox.index = (lightbox.index + step + n) % n
}
