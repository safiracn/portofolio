<script setup>
import { ref } from 'vue'
import emailjs from '@emailjs/browser'
import { contact } from '../data/profile'

// Nilai dari dashboard EmailJS (Email Services, Email Templates, Account > General).
// Public key EmailJS memang dipakai di browser, jadi aman berada di sini.
const EMAILJS_SERVICE_ID = 'service_anqcjy9'
const EMAILJS_TEMPLATE_ID = 'template_gjhp94l'
const EMAILJS_PUBLIC_KEY = 'LTd367Ms-MOgbLaiR'

const form = ref({ name: '', email: '', subject: '', message: '' })
const status = ref('idle') // idle | sending | success | error
const errorMessage = ref('')

async function sendMessage() {
  if (!form.value.name || !form.value.email || !form.value.message) {
    status.value = 'error'
    errorMessage.value = 'Please fill in your name, email, and message.'
    return
  }

  status.value = 'sending'
  errorMessage.value = ''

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
    errorMessage.value = err?.text || 'Something went wrong while sending. Please try again.'
  }
}
</script>

<template>
  <section id="contact" class="section">
    <div class="wrap">
      <header class="sec-head">
        <span class="sec-no">06</span>
        <h2 class="sec-title">Contact</h2>
      </header>

      <div class="contact-grid">
        <div class="direct">
          <p class="invite">Have an internship, a project, or a question about my work? Write to me.</p>

          <dl class="channels">
            <div>
              <dt class="label">Email</dt>
              <dd><a class="link big" :href="'mailto:' + contact.email">{{ contact.email }}</a></dd>
            </div>
            <div>
              <dt class="label">WhatsApp</dt>
              <dd>
                <a class="link" :href="'https://wa.me/' + contact.whatsapp" target="_blank" rel="noopener noreferrer">
                  {{ contact.whatsappDisplay }}
                </a>
              </dd>
            </div>
            <div>
              <dt class="label">Address</dt>
              <dd class="address">
                {{ contact.address }}
                <a class="link" :href="contact.mapsLink" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
              </dd>
            </div>
          </dl>
        </div>

        <form class="form" novalidate @submit.prevent="sendMessage">
          <div class="field-row">
            <label class="field">
              <span class="label">Your name</span>
              <input v-model="form.name" type="text" autocomplete="name" required />
            </label>
            <label class="field">
              <span class="label">Your email</span>
              <input v-model="form.email" type="email" autocomplete="email" required />
            </label>
          </div>
          <label class="field">
            <span class="label">Subject</span>
            <input v-model="form.subject" type="text" />
          </label>
          <label class="field">
            <span class="label">Message</span>
            <textarea v-model="form.message" rows="5" required></textarea>
          </label>

          <div class="form-foot">
            <button class="btn" type="submit" :disabled="status === 'sending'">
              {{ status === 'sending' ? 'Sending...' : 'Send message' }}
            </button>
            <p v-if="status === 'success'" class="note ok" role="status">Thank you. Your message has been sent.</p>
            <p v-if="status === 'error'" class="note err" role="alert">{{ errorMessage }}</p>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 72px;
}

.invite {
  max-width: 440px;
  font-family: var(--font-serif);
  font-size: clamp(1.4rem, 2.6vw, 1.8rem);
  line-height: 1.4;
  color: var(--ink);
}

.channels {
  display: grid;
  gap: 22px;
  margin: 36px 0 0;
}

.channels dd {
  margin: 4px 0 0;
}

.big {
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 2.4vw, 1.6rem);
  word-break: break-word;
}

.address {
  display: grid;
  gap: 6px;
  max-width: 420px;
  font-size: 0.95rem;
  color: var(--ink-2);
}

.address .link {
  justify-self: start;
  font-size: 0.9rem;
}

/* Form bergaya isian kertas: hanya garis bawah */
.form {
  display: grid;
  gap: 22px;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
}

.field {
  display: grid;
  gap: 4px;
}

.field input,
.field textarea {
  width: 100%;
  padding: 10px 0;
  border: none;
  border-bottom: 1px solid var(--ink-3);
  border-radius: 0;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 1rem;
  resize: vertical;
}

.field input:focus,
.field textarea:focus {
  outline: none;
  border-bottom: 2px solid var(--accent);
}

.form-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: wait;
}

.note {
  font-size: 0.9rem;
  font-weight: 500;
}

.ok {
  color: #2f7a4b;
}

.err {
  color: #b3261e;
}

:root[data-theme='dark'] .ok {
  color: #7fd19b;
}

:root[data-theme='dark'] .err {
  color: #ff9b93;
}

@media (max-width: 860px) {
  .contact-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }
}

@media (max-width: 520px) {
  .field-row {
    grid-template-columns: 1fr;
  }
}
</style>
