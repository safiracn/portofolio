// Pasang tema sebelum halaman tergambar supaya tidak berkedip terang/gelap.
// Berada di file sendiri (bukan inline) supaya Content-Security-Policy bisa melarang script inline.
(function () {
  var theme = null
  try { theme = localStorage.getItem('theme') } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.dataset.theme = theme
})()
