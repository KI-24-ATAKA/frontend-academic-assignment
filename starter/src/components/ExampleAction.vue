<script setup>
const emit = defineEmits(['notify'])
</script>

<template>
  <button
    type="button"
    class="cursor-pointer rounded-lg border border-gray-900 px-3 py-2 text-sm font-bold hover:bg-lime-300"
    @click="emit('notify', 'Сообщение от дочернего компонента')"
  >
    Отправить событие
  </button>
</template>
