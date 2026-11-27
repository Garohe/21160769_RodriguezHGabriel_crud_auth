<script setup>
defineProps({
  columnas: { type: Array, required: true },
  filas: { type: Array, required: true },
})
defineEmits(['ver', 'editar', 'eliminar'])
</script>

<template>
  <table class="tabla">
    <thead>
      <tr>
        <th v-for="col in columnas" :key="col.key">{{ col.label }}</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="filas.length === 0">
        <td :colspan="columnas.length + 1">No hay registros</td>
      </tr>
      <tr v-for="fila in filas" :key="fila.id">
        <td v-for="col in columnas" :key="col.key">{{ fila[col.key] }}</td>
        <td class="acciones">
          <button @click="$emit('ver', fila)">Ver</button>
          <button @click="$emit('editar', fila)">Editar</button>
          <button class="peligro" @click="$emit('eliminar', fila)">Eliminar</button>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.tabla { width: 100%; border-collapse: collapse; margin-top: 1rem; }
.tabla th, .tabla td { border: 1px solid #444; padding: 0.5rem; text-align: left; }
.tabla th { background: #2c3e50; color: white; }
.acciones { display: flex; gap: 0.4rem; }
.peligro { background: #c0392b; color: white; }
</style>
