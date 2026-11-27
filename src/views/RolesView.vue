
 <script setup>
import { ref, onMounted } from 'vue'
import TablaDatos from '@/components/TablaDatos.vue'
import VentanaModal from '@/components/VentanaModal.vue'
import { getRoles, getRol, crearRol, actualizarRol, eliminarRol } from '@/services/roles.service'

const columnas = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Nombre' },
  { key: 'description', label: 'Descripción' },
]

const roles = ref([])
const error = ref('')
const detalle = ref(null)              // rol que se está viendo
const mostrarFormulario = ref(false)
const editandoId = ref(null)           // null = creando, número = editando
const form = ref({ name: '', description: '' })

// El backend manda el motivo del error en message
const mensajeError = (e) => e.response?.data?.message || e.message

// Ver todos
const cargar = async () => {
  try {
    const respuesta = await getRoles()
    roles.value = respuesta.data.data
  } catch (e) {
    error.value = mensajeError(e)
  }
}

// Ver uno
const ver = async (rol) => {
  try {
    const respuesta = await getRol(rol.id)
    detalle.value = respuesta.data.data
  } catch (e) {
    error.value = mensajeError(e)
  }
}

// Abrir el formulario vacío (crear) o con datos (editar)
const nuevo = () => {
  editandoId.value = null
  form.value = { name: '', description: '' }
  error.value = ''
  mostrarFormulario.value = true
}

const editar = (rol) => {
  editandoId.value = rol.id
  form.value = { name: rol.name, description: rol.description ?? '' }
  error.value = ''
  mostrarFormulario.value = true
}

// Crear o actualizar
const guardar = async () => {
  try {
    if (editandoId.value) {
      await actualizarRol(editandoId.value, form.value)
    } else {
      await crearRol(form.value)
    }
    mostrarFormulario.value = false
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

// Eliminar
const eliminar = async (rol) => {
  if (!confirm(`¿Eliminar el rol "${rol.name}"?`)) return
  try {
    await eliminarRol(rol.id)
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

onMounted(cargar)
</script>

<template>
  <section>
    <h1>Roles</h1>
    <button @click="nuevo">+ Nuevo rol</button>
    <p v-if="error && !mostrarFormulario" class="error">{{ error }}</p>

    <TablaDatos :columnas="columnas" :filas="roles" @ver="ver" @editar="editar" @eliminar="eliminar" />

    <!-- Ver uno -->
    <VentanaModal :abierto="!!detalle" titulo="Detalle del rol" @cerrar="detalle = null">
      <p v-if="detalle"><b>ID:</b> {{ detalle.id }}</p>
      <p v-if="detalle"><b>Nombre:</b> {{ detalle.name }}</p>
      <p v-if="detalle"><b>Descripción:</b> {{ detalle.description || '—' }}</p>
    </VentanaModal>

    <!-- Crear / editar -->
    <VentanaModal :abierto="mostrarFormulario" :titulo="editandoId ? 'Editar rol' : 'Nuevo rol'" @cerrar="mostrarFormulario = false">
      <form class="formulario" @submit.prevent="guardar">
        <label>Nombre <input v-model="form.name" required /></label>
        <label>Descripción <input v-model="form.description" /></label>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit">{{ editandoId ? 'Guardar cambios' : 'Crear' }}</button>
      </form>
    </VentanaModal>
  </section>
</template>

<style scoped>
.error { color: #e74c3c; }
.formulario { display: flex; flex-direction: column; gap: 0.8rem; }
.formulario input { width: 100%; padding: 0.4rem; }
</style>


