<script setup>
import { defineAsyncComponent } from 'vue'
import { inject as injectAnalytics } from '@vercel/analytics'
import PortfolioSite from './components/PortfolioSite.vue'

// /admin membuka backoffice. Dimuat terpisah, jadi pengunjung situs tidak ikut mengunduhnya.
const AdminApp = defineAsyncComponent(() => import('./admin/AdminApp.vue'))
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin'

// Hitung pengunjung (Vercel Web Analytics). /admin dan iframe pratinjaunya tidak ikut dihitung.
if (!isAdmin && window.self === window.top) injectAnalytics()
</script>

<template>
  <AdminApp v-if="isAdmin" />
  <PortfolioSite v-else />
</template>
