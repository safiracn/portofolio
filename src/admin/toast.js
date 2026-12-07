import { reactive } from 'vue'

// Notifikasi kecil di pojok layar backoffice. Hilang sendiri setelah beberapa detik.
export const toasts = reactive([])
let nextId = 1

export function toast(message, type = 'success') {
  const id = nextId++
  toasts.push({ id, message, type })
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id)
    if (i !== -1) toasts.splice(i, 1)
  }, type === 'error' ? 6000 : 3000)
}
