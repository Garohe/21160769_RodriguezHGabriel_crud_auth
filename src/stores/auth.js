import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { login, getUsuarioActual } from '@/services/auth.service'

const CLAVE = 'sesion'

// Fecha de vencimiento del token (campo exp del JWT, en segundos)
function venceEn(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload.exp * 1000
  } catch {
    return 0
  }
}

function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || {}
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', () => {
  const guardada = leerSesion()
  const token = ref(guardada.token || null)
  const usuario = ref(guardada.usuario || null)

  const autenticado = computed(() => !!token.value && venceEn(token.value) > Date.now())
  const rol = computed(() => usuario.value?.role || null)
  const esAdmin = computed(() => rol.value === 'admin')

  // ¿El usuario tiene alguno de estos roles?
  const tieneRol = (...roles) => roles.includes(rol.value)

  function guardar() {
    localStorage.setItem(CLAVE, JSON.stringify({ token: token.value, usuario: usuario.value }))
  }

  async function iniciarSesion(identifier, password) {
    const { data } = await login(identifier, password)
    token.value = data.accessToken
    usuario.value = data.user
    guardar()
  }

  // Vuelve a pedir los datos del usuario (por si cambió su rol)
  async function refrescarUsuario() {
    const { data } = await getUsuarioActual()
    usuario.value = data.data
    guardar()
  }

  function cerrarSesion() {
    token.value = null
    usuario.value = null
    localStorage.removeItem(CLAVE)
  }

  return { token, usuario, autenticado, rol, esAdmin, tieneRol, iniciarSesion, refrescarUsuario, cerrarSesion }
})
