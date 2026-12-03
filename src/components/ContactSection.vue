<script setup>
import { ref } from 'vue'
import emailjs from '@emailjs/browser'
import AppIcon from './AppIcon.vue'
import { contact } from '../data/profile'
import { t } from '../i18n'

// Nilai dari dashboard EmailJS (Email Services, Email Templates, Account > General).
// Public key EmailJS memang dipakai di browser, jadi aman berada di sini.
const EMAILJS_SERVICE_ID = 'service_anqcjy9'
const EMAILJS_TEMPLATE_ID = 'template_gjhp94l'
const EMAILJS_PUBLIC_KEY = 'LTd367Ms-MOgbLaiR'

const form = ref({ name: '', email: '', subject: '', message: '' })
const status = ref('idle') // idle | sending | success | error
const errorKey = ref('')

async function sendMessage() {
  if (!form.value.name || !form.value.email || !form.value.message) {
    status.value = 'error'
    errorKey.value = 'contact.missing'
    return
  }

  status.value = 'sending'
  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        from_name: form.value.name,
        from_email: form.value.email,
        subject: form.value.subject || '(No subject)',
        message: form.value.message,
        to_email: contact.email
      },
      { publicKey: EMAILJS_PUBLIC_KEY }
    )
    status.value = 'success'
    form.value = { name: '', email: '', subject: '', message: '' }
  } catch (err) {
    console.error('EmailJS error:', err)
    status.value = 'error'
    errorKey.value = 'contact.failed'
  }
}
</script>

<template>
  <section id="contact" class="section">
    <div class="wrap">
      <h2 class="section-title">{{ t('contact.title') }}</h2>

      <div class="grid">
        <div class="info">
          <p class="lead">{{ t('contact.lead') }}</p>

          <a class="channel card" :href="'https://wa.me/' + contact.whatsapp" target="_blank" rel="noopener noreferrer">
            <span class="channel-icon"><AppIcon brand="whatsapp" :size="22" /></span>
            <span>
              <small class="label">WhatsApp</small>
              <strong>{{ contact.whatsappDisplay }}</strong>
            </span>
          </a>

          <a class="channel card" :href="'mailto:' + contact.email">
            <span class="channel-icon"><AppIcon brand="gmail" :size="22" /></span>
            <span>
              <small class="label">Email</small>
              <strong>{{ contact.email }}</strong>
            </span>
          </a>

          <div class="channel card address">
            <span class="channel-icon pin"><AppIcon name="mappin" :size="20" /></span>
            <span>
              <small class="label">{{ contact.address }}</small>
              <a class="text-link" :href="contact.mapsLink" target="_blank" rel="noopener noreferrer">{{ t('contact.maps') }}</a>
            </span>
          </div>

          <div class="map card">
            <iframe :src="contact.mapEmbedSrc" title="Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>
        </div>

        <form class="form card" novalidate @submit.prevent="sendMessage">
          <div class="row">
            <label class="field">
              <span>{{ t('contact.name') }}</span>
              <input v-model="form.name" type="text" autocomplete="name" required />
            </label>
            <label class="field">
              <span>{{ t('contact.email') }}</span>
              <input v-model="form.email" type="email" autocomplete="email" required />
            </label>
          </div>
          <label class="field">
            <span>{{ t('contact.subject') }}</span>
            <input v-model="form.subject" type="text" />
          </label>
          <label class="field">
            <span>{{ t('contact.message') }}</span>
            <textarea v-model="form.message" rows="6" required></textarea>
          </label>

          <button class="btn send" type="submit" :disabled="status === 'sending'">
            <AppIcon name="send" :size="16" />
            {{ status === 'sending' ? t('contact.sending') : t('contact.send') }}
          </button>
          <p v-if="status === 'success'" class="note ok" role="status">{{ t('contact.sent') }}</p>
          <p v-if="status === 'error'" class="note err" role="alert">{{ t(errorKey) }}</p>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 28px;
  align-items: start;
}

.info {
  display: grid;
  gap: 12px;
}

.lead {
  margin-bottom: 8px;
  font-size: 1rem;
  line-height: 1.75;
}

.channel {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  transition: border-color 0.2s ease;
}

a.channel:hover {
  background: var(--surface-2);
}

.channel-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--surface-2);
}

.channel-icon.pin {
  background: var(--accent-soft);
  color: var(--accent);
}

.channel small {
  display: block;
}

.channel strong {
  font-size: 0.95rem;
  word-break: break-word;
}

.address small {
  line-height: 1.5;
  margin-bottom: 4px;
}

.address .text-link {
  font-size: 0.84rem;
}

.map {
  overflow: hidden;
  height: 200px;
}

.map iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.form {
  display: grid;
  gap: 16px;
  padding: 26px;
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.field {
  display: grid;
  gap: 6px;
}

.field span {
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-2);
}

.field input,
.field textarea {
  width: 100%;
  padding: 11px 14px;
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font-family: inherit;
  font-size: 0.95rem;
  resize: vertical;
  transition: border-color 0.2s ease;
}

.field input:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.send {
  justify-self: start;
}

.send:disabled {
  opacity: 0.6;
  cursor: wait;
}

.note {
  font-size: 0.88rem;
  font-weight: 600;
}

.ok {
  color: #15803d;
}

.err {
  color: #c0262d;
}

:root[data-theme='dark'] .ok {
  color: #7fd19b;
}

:root[data-theme='dark'] .err {
  color: #ff9b93;
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .row {
    grid-template-columns: 1fr;
  }

  .form {
    padding: 20px;
  }
}
</style>
