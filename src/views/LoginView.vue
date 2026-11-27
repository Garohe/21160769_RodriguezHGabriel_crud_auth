<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const identifier = ref('')
const password = ref('')
const error = ref('')
const cargando = ref(false)

const entrar = async () => {
  error.value = ''
  cargando.value = true
  try {
    await auth.iniciarSesion(identifier.value.trim(), password.value)
    // Regresa a la página que se quería abrir antes del login
    router.replace(route.query.redirect || '/')
  } catch (e) {
    error.value = e.response?.data?.message || 'No se pudo conectar con el servidor'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <section class="login">
    <h1>Iniciar sesión</h1>
    <p v-if="route.query.expirada" class="aviso">Tu sesión expiró. Vuelve a iniciar sesión.</p>

    <form class="formulario" @submit.prevent="entrar">
      <label>
        Usuario o correo
        <input v-model="identifier" autocomplete="username" required />
      </label>
      <label>
        Contraseña
        <input v-model="password" type="password" autocomplete="current-password" required />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button type="submit" :disabled="cargando">{{ cargando ? 'Entrando...' : 'Entrar' }}</button>
    </form>
  </section>
</template>

<style scoped>
.login { max-width: 360px; margin: 3rem auto; }
.formulario { display: flex; flex-direction: column; gap: 0.8rem; margin-top: 1rem; }
.formulario input { width: 100%; padding: 0.5rem; }
.formulario button { padding: 0.5rem; }
.error { color: #e74c3c; }
.aviso { color: #e6a23c; }
</style>
