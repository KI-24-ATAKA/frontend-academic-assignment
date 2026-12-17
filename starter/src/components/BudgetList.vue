<script setup>
defineProps({
  operations: { type: Array, required: true },
  hasOperations: { type: Boolean, default: false },
})

const emit = defineEmits(['remove'])
</script>

<template>
  <ul v-if="operations.length" class="divide-y divide-gray-200">
    <li
      v-for="operation in operations"
      :key="operation.id"
      class="flex flex-wrap items-center gap-3 py-4"
    >
      <div class="min-w-0 flex-1 basis-40">
        <p class="font-bold wrap-anywhere">{{ operation.title }}</p>
        <p class="mt-1 text-xs text-gray-600">
          {{ operation.type === 'income' ? 'Доход' : 'Расход' }}
        </p>
      </div>
      <span class="font-bold">
        {{ operation.type === 'income' ? '+' : '−' }} {{ operation.amount }} ₽
      </span>
      <button
        type="button"
        class="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-50"
        @click="emit('remove', operation.id)"
      >
        Удалить
      </button>
    </li>
  </ul>
  <p v-else class="py-8 text-center text-gray-600">
    {{ hasOperations ? 'Нет операций выбранного типа' : 'Операций пока нет' }}
  </p>
</template>
