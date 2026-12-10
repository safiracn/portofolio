// Pasang tema sebelum halaman tergambar supaya tidak berkedip terang/gelap.
// Berada di file sendiri (bukan inline) supaya Content-Security-Policy bisa melarang script inline.
(function () {
  var theme = null
  try { theme = localStorage.getItem('theme') } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.dataset.theme = theme

  // desain pilihan dari /admin > Desain (disimpan src/design.js pada kunjungan sebelumnya).
  // Hanya untuk situs; backoffice punya tampilan sendiri.
  if (location.pathname.replace(/\/+$/, '') === '/admin') return
  try {
    var d = JSON.parse(localStorage.getItem('design') || 'null')
    if (d && typeof d.css === 'string') {
      var style = document.createElement('style')
      style.id = 'design-vars'
      style.textContent = d.css
      document.head.appendChild(style)
      if (typeof d.href === 'string' && d.href.indexOf('https://fonts.googleapis.com/') === 0) {
        var link = document.createElement('link')
        link.id = 'design-font'
        link.rel = 'stylesheet'
        link.href = d.href
        document.head.appendChild(link)
      }
      for (var k in d.attrs) document.documentElement.dataset[k] = String(d.attrs[k])
    }
  } catch (e) {}
})()
