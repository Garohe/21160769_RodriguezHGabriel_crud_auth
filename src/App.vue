<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const salir = () => {
  auth.cerrarSesion()
  router.push({ name: 'login' })
}
</script>

<template>
  <header v-if="auth.autenticado">
    <nav>
      <RouterLink to="/">Inicio</RouterLink>
      <RouterLink v-if="auth.tieneRol('admin')" to="/roles">Roles</RouterLink>
      <RouterLink v-if="auth.tieneRol('admin')" to="/usuarios">Usuarios</RouterLink>
      <RouterLink v-if="auth.tieneRol('admin', 'manager')" to="/empleados">Empleados</RouterLink>
    </nav>
    <div class="sesion">
      <span>{{ auth.usuario?.username }} <small>({{ auth.rol }})</small></span>
      <button @click="salir">Cerrar sesión</button>
    </div>
  </header>

  <RouterView />
</template>

<style scoped>
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 1.5rem;
}

nav {
  display: flex;
  gap: 0.5rem;
  padding: 1rem 0;
}

nav a {
  padding: 0.3rem 0.8rem;
  border-radius: 4px;
}

nav a.router-link-exact-active {
  color: var(--color-text);
  background-color: var(--color-background-mute);
}

.sesion {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
</style>
