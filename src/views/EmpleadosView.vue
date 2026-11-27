<script setup>
import { ref, computed, onMounted } from 'vue'
import TablaDatos from '@/components/TablaDatos.vue'
import VentanaModal from '@/components/VentanaModal.vue'
import { getEmpleados, getEmpleado, crearEmpleado, actualizarEmpleado, eliminarEmpleado } from '@/services/empleados.service'
import { getUsuarios } from '@/services/usuarios.service'
import { useAuthStore } from '@/stores/auth'

// Solo el admin puede consultar usuarios; el manager escribe el id del usuario
const auth = useAuthStore()

const columnas = [
  { key: 'id', label: 'ID' },
  { key: 'nombre', label: 'Nombre' },
  { key: 'job_title', label: 'Puesto' },
  { key: 'usuario', label: 'Usuario' },
  { key: 'fecha', label: 'Contratado' },
  { key: 'estado', label: 'Estado' },
]

const empleados = ref([])
const usuarios = ref([])
const error = ref('')
const detalle = ref(null)
const mostrarFormulario = ref(false)
const editandoId = ref(null)
const formVacio = () => ({
  user_id: null, first_name: '', last_name: '', phone: '',
  address: '', job_title: '', hired_at: '', is_active: true,
})
const form = ref(formVacio())

const mensajeError = (e) => e.response?.data?.message || e.message
const nombreUsuario = (id) => usuarios.value.find((u) => u.id == id)?.username || `#${id}`
const soloFecha = (valor) => (valor ? String(valor).slice(0, 10) : '')

const filas = computed(() =>
  empleados.value.map((e) => ({
    ...e,
    nombre: `${e.first_name} ${e.last_name}`,
    usuario: nombreUsuario(e.user_id),
    fecha: soloFecha(e.hired_at),
    estado: e.is_active ? 'Activo' : 'Inactivo',
  })),
)

// Usuarios que todavía no tienen empleado (más el actual cuando se edita)
const usuariosDisponibles = computed(() =>
  usuarios.value.filter(
    (u) => u.id == form.value.user_id || !empleados.value.some((e) => e.user_id == u.id),
  ),
)

const cargar = async () => {
  try {
    const [respEmpleados, respUsuarios] = await Promise.all([
      getEmpleados(),
      auth.esAdmin ? getUsuarios() : Promise.resolve({ data: { data: [] } }),
    ])
    empleados.value = respEmpleados.data.data
    usuarios.value = respUsuarios.data.data
  } catch (e) {
    error.value = mensajeError(e)
  }
}

const ver = async (empleado) => {
  try {
    const respuesta = await getEmpleado(empleado.id)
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

const editar = (empleado) => {
  editandoId.value = empleado.id
  form.value = {
    user_id: empleado.user_id,
    first_name: empleado.first_name,
    last_name: empleado.last_name,
    phone: empleado.phone ?? '',
    address: empleado.address ?? '',
    job_title: empleado.job_title ?? '',
    hired_at: soloFecha(empleado.hired_at),
    is_active: empleado.is_active,
  }
  error.value = ''
  mostrarFormulario.value = true
}

const guardar = async () => {
  const datos = { ...form.value }
  // El backend no acepta textos vacíos en estos campos: se mandan como null
  for (const campo of ['phone', 'address', 'job_title']) {
    if (!datos[campo]) datos[campo] = null
  }
  // Sin fecha, el backend pone la de hoy
  if (!datos.hired_at) delete datos.hired_at

  try {
    if (editandoId.value) {
      await actualizarEmpleado(editandoId.value, datos)
    } else {
      await crearEmpleado(datos)
    }
    mostrarFormulario.value = false
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

const eliminar = async (empleado) => {
  if (!confirm(`¿Eliminar al empleado "${empleado.first_name} ${empleado.last_name}"?`)) return
  try {
    await eliminarEmpleado(empleado.id)
    await cargar()
  } catch (e) {
    error.value = mensajeError(e)
  }
}

onMounted(cargar)
</script>

<template>
  <section>
    <h1>Empleados</h1>
    <button @click="nuevo">+ Nuevo empleado</button>
    <p v-if="error && !mostrarFormulario" class="error">{{ error }}</p>

    <TablaDatos :columnas="columnas" :filas="filas" @ver="ver" @editar="editar" @eliminar="eliminar" />

    <!-- Ver uno -->
    <VentanaModal :abierto="!!detalle" titulo="Detalle del empleado" @cerrar="detalle = null">
      <template v-if="detalle">
        <p><b>ID:</b> {{ detalle.id }}</p>
        <p><b>Nombre:</b> {{ detalle.first_name }} {{ detalle.last_name }}</p>
        <p><b>Usuario:</b> {{ nombreUsuario(detalle.user_id) }}</p>
        <p><b>Puesto:</b> {{ detalle.job_title || '—' }}</p>
        <p><b>Teléfono:</b> {{ detalle.phone || '—' }}</p>
        <p><b>Dirección:</b> {{ detalle.address || '—' }}</p>
        <p><b>Contratado:</b> {{ soloFecha(detalle.hired_at) }}</p>
        <p><b>Estado:</b> {{ detalle.is_active ? 'Activo' : 'Inactivo' }}</p>
      </template>
    </VentanaModal>

    <!-- Crear / editar -->
    <VentanaModal :abierto="mostrarFormulario" :titulo="editandoId ? 'Editar empleado' : 'Nuevo empleado'" @cerrar="mostrarFormulario = false">
      <form class="formulario" @submit.prevent="guardar">
        <label v-if="auth.esAdmin">
          Usuario
          <select v-model="form.user_id" required>
            <option :value="null" disabled>Elige un usuario</option>
            <option v-for="u in usuariosDisponibles" :key="u.id" :value="u.id">{{ u.username }}</option>
          </select>
        </label>
        <label v-else>
          Id del usuario
          <input v-model.number="form.user_id" type="number" min="1" required />
        </label>
        <label>Nombre(s) <input v-model="form.first_name" maxlength="100" required /></label>
        <label>Apellidos <input v-model="form.last_name" maxlength="100" required /></label>
        <label>Puesto <input v-model="form.job_title" maxlength="60" /></label>
        <label>Teléfono <input v-model="form.phone" maxlength="20" /></label>
        <label>Dirección <input v-model="form.address" /></label>
        <label>Fecha de contratación <input v-model="form.hired_at" type="date" /></label>
        <label class="check"><input v-model="form.is_active" type="checkbox" /> Activo</label>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit">{{ editandoId ? 'Guardar cambios' : 'Crear' }}</button>
      </form>
    </VentanaModal>
  </section>
</template>

<style scoped>
.error { color: #e74c3c; }
.formulario { display: flex; flex-direction: column; gap: 0.6rem; }
.formulario input:not([type='checkbox']), .formulario select { width: 100%; padding: 0.4rem; }
.check { display: flex; align-items: center; gap: 0.5rem; }
</style>
