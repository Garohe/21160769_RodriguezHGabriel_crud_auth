<script setup>
defineProps({
  abierto: { type: Boolean, default: false },
  titulo: { type: String, default: '' },
})
defineEmits(['cerrar'])
</script>

<template>
  <div v-if="abierto" class="fondo" @click.self="$emit('cerrar')">
    <div class="ventana">
      <div class="encabezado">
        <h2>{{ titulo }}</h2>
        <button @click="$emit('cerrar')">✕</button>
      </div>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.fondo { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; z-index: 10; }
.ventana { background: #1e1e1e; color: white; padding: 1.5rem; border-radius: 8px; width: min(90%, 450px); }
.encabezado { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
</style>
