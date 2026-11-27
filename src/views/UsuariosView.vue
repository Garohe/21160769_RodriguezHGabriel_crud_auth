<script setup>
import { ref, computed, onMounted } from 'vue'
import TablaDatos from '@/components/TablaDatos.vue'
import VentanaModal from '@/components/VentanaModal.vue'
import { getUsuarios, getUsuario, crearUsuario, actualizarUsuario, eliminarUsuario } from '@/services/usuarios.service'
import { getRoles } from '@/services/roles.service'

const columnas = [
  { key: 'id', label: 'ID' },
  { key: 'username', label: 'Usuario' },
  { key: 'email', label: 'Correo' },
  { key: 'rol', label: 'Rol' },
  { key: 'estado', label: 'Estado' },
]

const usuarios = ref([])
const roles = ref([])
const error = ref('')
const detalle = ref(null)
const mostrarFormulario = ref(false)
const editandoId = ref(null)
const formVacio = () => ({ username: '', email: '', password: '', role_id: 1, is_active: true })
const form = ref(formVacio())

const mensajeError = (e) => e.response?.data?.message || e.message

// Busca el nombre del rol a partir de su id
const nombreRol = (id) => roles.value.find((r) => r.id === id)?.name || `#${id}`

// Filas para la tabla: agregamos el nombre del rol y el estado en texto
const filas = computed(() =>
  usuarios.value.map((u) => ({
    ...u,
    rol: nombreRol(u.role_id),
    estado: u.is_active ? 'Activo' : 'Inactivo',
  })),
)

const cargar = async () => {
  try {
    const [respUsuarios, respRoles] = await Promise.all([getUsuarios(), getRoles()])
    usuarios.value = respUsuarios.data.data
    roles.value = respRoles.data.data
  } catch (e) {
    error.value = mensajeError(e)
  }
}

const ver = async (usuario) => {
  try {
    const respuesta = await getUsuario(usuario.id)
    detalle.value = respuesta.data.data
  } catch (e) {
    error.value = mensajeError(e)
  }
}

const nuevo = () => {
  editandoId.value = null
  form.value = formVacio()
  error.value = ''
  mostrarFormulario.value = true
}

const editar = (usuario) => {
  editandoId.value = usuario.id
  form.value = {
    username: usuario.username,
    email: usuario.email,
    password: '',
    role_id: usuario.role_id,
    is_active: usuario.is_active,
  }
  error.value = ''
  mostrarFormulario.value = true
}

const guardar = async () => {
  // Copiamos el formulario; si la contraseña va vacía no la mandamos
  const datos = { ...form.value }
  if (!datos.password) delete datos.password

  try {
    if (editandoId.value) {
      await actualizarUsuario(editandoId.value, datos)
    } else {
      await crearUsuario(datos)
    }
    mostrarFormulario.value = false
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

const eliminar = async (usuario) => {
  if (!confirm(`¿Eliminar al usuario "${usuario.username}"?`)) return
  try {
    await eliminarUsuario(usuario.id)
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

onMounted(cargar)
</script>

<template>
  <section>
    <h1>Usuarios</h1>
    <button @click="nuevo">+ Nuevo usuario</button>
    <p v-if="error && !mostrarFormulario" class="error">{{ error }}</p>

    <TablaDatos :columnas="columnas" :filas="filas" @ver="ver" @editar="editar" @eliminar="eliminar" />

    <!-- Ver uno -->
    <VentanaModal :abierto="!!detalle" titulo="Detalle del usuario" @cerrar="detalle = null">
      <template v-if="detalle">
        <p><b>ID:</b> {{ detalle.id }}</p>
        <p><b>Usuario:</b> {{ detalle.username }}</p>
        <p><b>Correo:</b> {{ detalle.email }}</p>
        <p><b>Rol:</b> {{ nombreRol(detalle.role_id) }}</p>
        <p><b>Estado:</b> {{ detalle.is_active ? 'Activo' : 'Inactivo' }}</p>
        <p><b>Creado:</b> {{ new Date(detalle.created_at).toLocaleString() }}</p>
      </template>
    </VentanaModal>

    <!-- Crear / editar -->
    <VentanaModal :abierto="mostrarFormulario" :titulo="editandoId ? 'Editar usuario' : 'Nuevo usuario'" @cerrar="mostrarFormulario = false">
      <form class="formulario" @submit.prevent="guardar">
        <label>Usuario <input v-model="form.username" maxlength="30" required /></label>
        <label>Correo <input v-model="form.email" type="email" required /></label>
        <label>
          Contraseña {{ editandoId ? '(déjala vacía para no cambiarla)' : '' }}
          <input v-model="form.password" type="password" minlength="8" :required="!editandoId" />
        </label>
        <label>
          Rol
          <select v-model.number="form.role_id">
            <option v-for="rol in roles" :key="rol.id" :value="rol.id">{{ rol.name }}</option>
          </select>
        </label>
        <label class="check"><input v-model="form.is_active" type="checkbox" /> Activo</label>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit">{{ editandoId ? 'Guardar cambios' : 'Crear' }}</button>
      </form>
    </VentanaModal>
  </section>
</template>

<style scoped>
.error { color: #e74c3c; }
.formulario { display: flex; flex-direction: column; gap: 0.8rem; }
.formulario input:not([type='checkbox']), .formulario select { width: 100%; padding: 0.4rem; }
.check { display: flex; align-items: center; gap: 0.5rem; }
</style>
