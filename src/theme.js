import { ref } from 'vue'

// Tema terang/gelap, dipakai situs dan backoffice. Tema awal sudah dipasang oleh
// public/theme-init.js sebelum halaman tampil; pilihan disimpan di localStorage.
export const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('theme', theme.value)
  } catch (e) {
    // storage bisa diblokir (mode private); tema tetap berubah untuk sesi ini
  }
}
