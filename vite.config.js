import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Header keamanan produksi (vercel.json) juga dipakai `npm run preview`,
// jadi Content-Security-Policy bisa dicek di lokal sebelum deploy.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
const securityHeaders = Object.fromEntries(
  vercel.headers[0].headers
    .filter((h) => h.key !== 'Strict-Transport-Security')
    .map((h) => [h.key, h.value.replace(/; upgrade-insecure-requests$/, '')])
)

export default defineConfig({
  plugins: [vue()],
  server: {
    allowedHosts: ['safira-portfolio.test']
  },
  preview: {
    headers: securityHeaders
  }
})
