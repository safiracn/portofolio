<script setup>
import { defineAsyncComponent } from 'vue'
import PortfolioSite from './components/PortfolioSite.vue'

// /admin membuka backoffice. Dimuat terpisah, jadi pengunjung situs tidak ikut mengunduhnya.
const AdminApp = defineAsyncComponent(() => import('./admin/AdminApp.vue'))
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin'
</script>

<template>
  <AdminApp v-if="isAdmin" />
  <PortfolioSite v-else />
</template>
