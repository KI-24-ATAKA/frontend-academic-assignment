<script setup>
function showMessage() {
  alert('Привет из компонента Vue!')
}
</script>

<template>
  <button
    type="button"
    class="shrink-0 rounded-lg bg-gray-900 px-4 py-3 text-sm font-medium text-gray-50 hover:bg-gray-600"
    @click="showMessage"
  >
    Проверить компонент
  </button>
</template>
