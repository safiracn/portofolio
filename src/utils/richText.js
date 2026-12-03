// Ubah "teks **tebal** biasa" jadi potongan [{ text, bold }] supaya bisa dirender
// tanpa v-html (aman walau nanti teksnya datang dari database).
export function parseBold(str) {
  return String(str)
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**')
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false }
    )
}
