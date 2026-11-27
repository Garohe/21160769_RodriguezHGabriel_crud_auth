<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <section>
    <h1>Panel de administración</h1>
    <p>Bienvenido, <b>{{ auth.usuario?.username }}</b>. Tu rol es <b>{{ auth.rol }}</b>.</p>
    <p>Secciones a las que tienes acceso:</p>
    <ul>
      <li v-if="auth.tieneRol('admin')"><RouterLink to="/roles">Roles</RouterLink>: catálogo de roles del sistema</li>
      <li v-if="auth.tieneRol('admin')"><RouterLink to="/usuarios">Usuarios</RouterLink>: cuentas de acceso y su rol</li>
      <li v-if="auth.tieneRol('admin', 'manager')"><RouterLink to="/empleados">Empleados</RouterLink>: datos del personal ligado a cada usuario</li>
    </ul>
    <p v-if="!auth.tieneRol('admin', 'manager')">Tu rol no tiene secciones disponibles por ahora.</p>
  </section>
</template>
