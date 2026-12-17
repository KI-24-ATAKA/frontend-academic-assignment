<script setup>
import { ref } from 'vue'

const emit = defineEmits(['add'])

const title = ref('')
const type = ref('expense')
const amount = ref('')
const error = ref('')

function submitOperation() {
  const normalizedTitle = title.value.trim()

  if (!normalizedTitle) {
    error.value = 'Укажите название операции.'
    return
  }

  if (type.value !== 'income' && type.value !== 'expense') {
    error.value = 'Выберите корректный тип операции.'
    return
  }

  if (!Number.isInteger(amount.value) || amount.value <= 0) {
    error.value = 'Введите целую положительную сумму.'
    return
  }

  error.value = ''
  emit('add', { title: normalizedTitle, type: type.value, amount: amount.value })
  title.value = ''
  amount.value = ''
}
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
    <h2 class="mb-5 text-xl font-bold">Новая операция</h2>
    <form novalidate class="space-y-4" @submit.prevent="submitOperation">
      <label class="block">
        <span class="mb-2 block text-sm font-bold">Название</span>
        <input
          v-model="title"
          class="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-3"
          placeholder="Например, учебные материалы"
          required
        />
      </label>
      <label class="block">
        <span class="mb-2 block text-sm font-bold">Тип операции</span>
        <select
          v-model="type"
          class="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-3 cursor-pointer"
        >
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </label>
      <div>
        <label class="block">
          <span class="mb-2 block text-sm font-bold">Сумма, ₽</span>
          <input
            v-model.number="amount"
            class="w-full min-w-0 rounded-xl border border-gray-200 bg-white px-3 py-3"
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            required
          />
        </label>
        <p class="mt-2 text-xs text-gray-600">Целое число рублей, больше нуля.</p>
      </div>
      <p class="text-sm font-bold">{{ error }}</p>
      <button
        type="submit"
        class="cursor-pointer rounded-xl bg-lime-300 px-4 py-3 font-bold hover:bg-gray-900 hover:text-white w-full"
      >
        Добавить операцию
      </button>
    </form>
  </section>
</template>
