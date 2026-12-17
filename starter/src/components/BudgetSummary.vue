<script setup>
defineProps({
  income: { type: Number, required: true },
  expense: { type: Number, required: true },
  balance: { type: Number, required: true },
})
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
    <h2 class="mb-4 text-xl font-bold">Сводка по всем операциям</h2>
    <dl class="grid gap-4 sm:grid-cols-3">
      <div>
        <dt class="text-sm text-gray-600">Доходы</dt>
        <dd class="mt-1 text-2xl font-bold">+ {{ income }} ₽</dd>
      </div>
      <div>
        <dt class="text-sm text-gray-600">Расходы</dt>
        <dd class="mt-1 text-2xl font-bold">− {{ expense }} ₽</dd>
      </div>
      <div>
        <dt class="text-sm text-gray-600">Баланс</dt>
        <dd class="mt-1 text-2xl font-bold">{{ balance }} ₽</dd>
      </div>
    </dl>
    <p v-if="balance < 0" class="mt-4 rounded-lg border border-amber-700 p-3 text-sm">
      Внимание: расходы превышают доходы.
    </p>
  </section>
</template>
