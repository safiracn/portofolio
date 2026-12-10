import { ref, watchEffect } from 'vue'
import { content } from './content'

// Bahasa situs: 'en' atau 'id'. Disimpan di browser; kunjungan pertama mengikuti bahasa browser.
function initialLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'id') return saved
  } catch (e) {
    // storage bisa diblokir (mode private)
  }
  return (navigator.language || '').toLowerCase().startsWith('id') ? 'id' : 'en'
}

export const lang = ref(initialLang())

export function setLang(value) {
  lang.value = value
  try {
    localStorage.setItem('lang', value)
  } catch (e) {
    // tetap berlaku untuk sesi ini
  }
}

watchEffect(() => {
  document.documentElement.lang = lang.value
})

// Teks di data ditulis { en, id }; teks yang sama di dua bahasa cukup string biasa.
export function tr(value) {
  if (value && typeof value === 'object' && 'en' in value) return value[lang.value] ?? value.en
  return value
}

// Label antarmuka (tombol, judul section, form). Bisa diganti dari /admin > Teks situs.
export const uiTexts = {
  'nav.about': { en: 'About', id: 'Tentang' },
  'nav.experience': { en: 'Experience', id: 'Pengalaman' },
  'nav.projects': { en: 'Projects', id: 'Proyek' },
  'nav.organization': { en: 'Organization', id: 'Organisasi' },
  'nav.contact': { en: 'Contact', id: 'Kontak' },
  'nav.menu': { en: 'Menu', id: 'Menu' },
  'nav.toLight': { en: 'Switch to light theme', id: 'Ganti ke tema terang' },
  'nav.toDark': { en: 'Switch to dark theme', id: 'Ganti ke tema gelap' },
  'nav.language': { en: 'Language', id: 'Bahasa' },

  'hero.hello': { en: "Hi, I'm", id: 'Halo, saya' },
  'hero.cv': { en: 'Download CV', id: 'Unduh CV' },
  'hero.projects': { en: 'Projects built', id: 'Proyek dibuat' },
  'hero.experiences': { en: 'Organization and committee roles', id: 'Peran organisasi dan kepanitiaan' },

  'about.title': { en: 'About me', id: 'Tentang saya' },
  'about.education': { en: 'Education', id: 'Pendidikan' },
  'about.ongoing': { en: 'Ongoing', id: 'Berjalan' },
  'about.tools': { en: 'Tools and technologies', id: 'Tools dan teknologi' },
  'about.soft': { en: 'Soft skills', id: 'Soft skill' },
  'about.languages': { en: 'Languages', id: 'Bahasa' },

  'exp.title': { en: 'Work experience', id: 'Pengalaman kerja' },
  'exp.projects': { en: 'Projects from this internship', id: 'Proyek selama magang' },
  'exp.certificate': { en: 'View certificate', id: 'Lihat sertifikat' },

  'proj.title': { en: 'Projects', id: 'Proyek' },
  'proj.internship': { en: 'Internship projects', id: 'Proyek magang' },
  'proj.internshipNote': {
    en: 'Client systems I worked on at PT. ORDO Teknologi Karya. Client figures and customer names in the screenshots are blurred.',
    id: 'Sistem klien yang saya kerjakan di PT. ORDO Teknologi Karya. Angka klien dan nama pelanggan di screenshot sudah disamarkan.'
  },
  'proj.other': { en: 'Other projects', id: 'Proyek lainnya' },
  'proj.all': { en: 'All', id: 'Semua' },
  'proj.did': { en: 'What I did', id: 'Yang saya kerjakan' },
  'proj.noShots': { en: 'Screenshots coming soon', id: 'Screenshot menyusul' },
  'proj.shot': { en: 'Screenshot', id: 'Screenshot' },
  'proj.open': { en: 'Open full size', id: 'Buka ukuran penuh' },
  'proj.kindWeb': { en: 'Web', id: 'Web' },
  'lb.close': { en: 'Close', id: 'Tutup' },
  'lb.prev': { en: 'Previous image', id: 'Gambar sebelumnya' },
  'lb.next': { en: 'Next image', id: 'Gambar berikutnya' },
  'lb.zoomIn': { en: 'Click to zoom in', id: 'Klik untuk memperbesar' },
  'lb.zoomOut': { en: 'Click to zoom out', id: 'Klik untuk memperkecil' },
  'proj.kindMobile': { en: 'Mobile', id: 'Mobile' },
  'proj.stack': { en: 'Stack', id: 'Stack' },
  'tools.title': { en: 'Tools I work with', id: 'Tools yang saya gunakan' },

  'pub.title': { en: 'Publications and blog', id: 'Publikasi dan blog' },
  'pub.publications': { en: 'Publications', id: 'Publikasi' },
  'pub.blog': { en: 'Blog', id: 'Blog' },
  'pub.read': { en: 'Read', id: 'Baca' },

  'org.title': { en: 'Organization and committees', id: 'Organisasi dan kepanitiaan' },
  'org.organization': { en: 'Organization', id: 'Organisasi' },
  'org.committee': { en: 'Committee', id: 'Kepanitiaan' },
  'org.showAll': { en: 'Show all', id: 'Tampilkan semua' },
  'org.showLess': { en: 'Show less', id: 'Tampilkan lebih sedikit' },

  'contact.title': { en: 'Get in touch', id: 'Hubungi saya' },
  'contact.lead': {
    en: 'Have an internship, a project, or a question about my work? Reach me on WhatsApp or send a message here.',
    id: 'Punya tawaran magang, proyek, atau pertanyaan tentang karya saya? Hubungi lewat WhatsApp atau kirim pesan di sini.'
  },
  'contact.name': { en: 'Your name', id: 'Nama' },
  'contact.email': { en: 'Your email', id: 'Email' },
  'contact.subject': { en: 'Subject', id: 'Subjek' },
  'contact.message': { en: 'Message', id: 'Pesan' },
  'contact.send': { en: 'Send message', id: 'Kirim pesan' },
  'contact.sending': { en: 'Sending...', id: 'Mengirim...' },
  'contact.sent': { en: 'Thank you, your message has been sent.', id: 'Terima kasih, pesan Anda sudah terkirim.' },
  'contact.missing': { en: 'Please fill in your name, email, and message.', id: 'Mohon isi nama, email, dan pesan.' },
  'contact.failed': { en: 'Something went wrong while sending. Please try again.', id: 'Pesan gagal terkirim. Silakan coba lagi.' },

  'top.label': { en: 'Back to top', id: 'Kembali ke atas' }
}

export function t(key) {
  const custom = content.texts[key]
  if (custom?.en) return tr(custom.id ? custom : { en: custom.en, id: custom.en })
  return tr(uiTexts[key]) ?? key
}
