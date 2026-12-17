<script setup>
defineProps({ filter: { type: String, required: true } })

const emit = defineEmits(['change'])
</script>

<template>
  <label class="block">
    <span class="mb-2 block text-sm font-bold">Показать</span>
    <select
      :value="filter"
      class="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-3 cursor-pointer"
      @change="emit('change', $event.target.value)"
    >
      <option value="all">Все</option>
      <option value="income">Доходы</option>
      <option value="expense">Расходы</option>
    </select>
  </label>
</template>
