<script setup>
// Buat / ganti password backoffice. Password ini milik akun Supabase, bukan password Gmail.
// Masuk dengan password tetap wajib kode 2FA sesudahnya.
import { reactive, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import { supabase } from '../lib/supabase'
import { toast } from './toast'

const MIN_LENGTH = 10

const password = ref('')
const confirm = ref('')
const nonce = ref('')
const needsNonce = ref(false) // Supabase minta kode konfirmasi dari email dulu
const saving = ref(false)
const error = ref('')
// tiap kolom punya tombol mata sendiri
const show = reactive({ password: false, confirm: false })
const fields = [
  { key: 'password', label: `Password baru (minimal ${MIN_LENGTH} karakter)`, model: password },
  { key: 'confirm', label: 'Ulangi password', model: confirm }
]

function validate() {
  if (password.value.length < MIN_LENGTH) return `Password minimal ${MIN_LENGTH} karakter.`
  if (password.value !== confirm.value) return 'Kedua password tidak sama.'
  if (needsNonce.value && !/^\d{6}$/.test(nonce.value.trim())) return 'Isi 6 angka kode dari email.'
  return ''
}

async function save() {
  error.value = validate()
  if (error.value) return
  saving.value = true
  const attrs = { password: password.value }
  if (needsNonce.value) attrs.nonce = nonce.value.trim()
  const { error: err } = await supabase.auth.updateUser(attrs)
  if (err && /reauthenticat/i.test(err.message) && !needsNonce.value) {
    // pengaturan "Secure password change" aktif: kirim kode ke email, lalu simpan ulang dengan kode itu
    const { error: reErr } = await supabase.auth.reauthenticate()
    saving.value = false
    if (reErr) {
      error.value = reErr.message
      return
    }
    needsNonce.value = true
    toast('Kode konfirmasi dikirim ke email kamu.')
    return
  }
  saving.value = false
  if (err) {
    error.value = /same/i.test(err.message)
      ? 'Password baru sama dengan yang lama.'
      : /weak|pwned|characters/i.test(err.message)
        ? 'Password terlalu lemah. Pakai gabungan huruf, angka, dan simbol.'
        : err.message
    return
  }
  password.value = ''
  confirm.value = ''
  nonce.value = ''
  needsNonce.value = false
  toast('Password disimpan. Berikutnya bisa masuk dengan email + password.')
}
</script>

<template>
  <form class="card" @submit.prevent="save">
    <div class="card-head">
      <h2 class="card-title">Password masuk</h2>
      <AppIcon name="lock" :size="18" />
    </div>
    <p class="card-lead">
      Supaya tidak perlu membuka link di Gmail setiap kali masuk. Ini password khusus backoffice, jangan pakai password Gmail.
      Kode 2FA tetap diminta.
    </p>

    <label v-for="f in fields" :key="f.key" class="field">
      <span class="field-label">{{ f.label }}</span>
      <span class="pass-wrap">
        <input v-model="f.model.value" :type="show[f.key] ? 'text' : 'password'" autocomplete="new-password" />
        <button
          type="button"
          class="icon-btn eye"
          :aria-label="show[f.key] ? 'Sembunyikan password' : 'Tampilkan password'"
          :aria-pressed="show[f.key]"
          @click="show[f.key] = !show[f.key]"
        >
          <AppIcon :name="show[f.key] ? 'eyeoff' : 'eye'" :size="17" />
        </button>
      </span>
    </label>

    <div v-if="needsNonce" class="field">
      <span class="field-label">Kode konfirmasi dari email</span>
      <input v-model="nonce" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" />
    </div>

    <p v-if="error" class="form-error" role="alert"><AppIcon name="alert" :size="16" /> {{ error }}</p>

    <button class="btn-primary" type="submit" :disabled="saving">
      <AppIcon name="check" :size="16" />
      {{ saving ? 'Menyimpan...' : needsNonce ? 'Konfirmasi & simpan' : 'Simpan password' }}
    </button>
  </form>
</template>

<style scoped>
.pass-wrap {
  position: relative;
  display: block;
}

/* lebih spesifik dari aturan .admin .field input[type=...] supaya ada ruang untuk tombol mata */
.field .pass-wrap input[type] {
  width: 100%;
  padding-right: 48px;
}

.eye {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
}

.card-head svg {
  color: var(--text-3);
}
</style>
