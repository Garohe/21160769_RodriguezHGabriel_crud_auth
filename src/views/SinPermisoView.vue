<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <section>
    <h1>Acceso denegado</h1>
    <p>Tu rol (<b>{{ auth.rol }}</b>) no tiene permiso para ver esa sección.</p>
    <RouterLink to="/">Volver al inicio</RouterLink>
  </section>
</template>
