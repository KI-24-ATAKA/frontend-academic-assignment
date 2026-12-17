<script setup>
import { computed, ref } from 'vue'
import BudgetForm from './components/BudgetForm.vue'
import BudgetList from './components/BudgetList.vue'
import BudgetFilter from './components/BudgetFilter.vue'
import BudgetSummary from './components/BudgetSummary.vue'
import ExampleAction from './components/ExampleAction.vue'
const operations = ref([
  { id: 'demo-1', title: 'Подработка', type: 'income', amount: 18000 },
  { id: 'demo-2', title: 'Учебные материалы', type: 'expense', amount: 1500 },
  { id: 'demo-3', title: 'Проезд', type: 'expense', amount: 1200 }
])
const filter = ref('all')
const notification = ref('Нажмите кнопку: дочерний компонент передаст строку родителю.')
const notificationCount = ref(0)

function showNotification(message) {
  notification.value = message
  notificationCount.value += 1
}

const visibleOperations = computed(() => {
  if (filter.value === 'all') return operations.value
  return operations.value.filter((operation) => operation.type === filter.value)
})

const income = computed(() =>
  operations.value
    .filter((operation) => operation.type === 'income')
    .reduce((sum, operation) => sum + operation.amount, 0)
)

const expense = computed(() =>
  operations.value
    .filter((operation) => operation.type === 'expense')
    .reduce((sum, operation) => sum + operation.amount, 0)
)

const balance = computed(() => income.value - expense.value)

let nextId = 1

function addOperation(operation) {
  operations.value.push({ id: `operation-${nextId++}`, ...operation })
}

function removeOperation(id) {
  operations.value = operations.value.filter((operation) => operation.id !== id)
}

function changeFilter(value) {
  filter.value = value
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased">
    <main class="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header class="mb-6">
        <p class="mb-2 text-xs font-bold uppercase tracking-widest text-gray-600">
          Практическая работа 4.2 · Vue
        </p>
        <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Личный бюджет</h1>
        <p class="mt-2 text-gray-600">Добавляйте операции и следите за балансом.</p>
      </header>
      <aside class="mb-6 rounded-xl border border-dashed border-gray-500 p-4">
        <h2 class="mb-2 text-sm font-bold">Учебный пример · событие компонента</h2>
        <ExampleAction @notify="showNotification" />
        <div class="mt-2 text-sm text-gray-600">
          <p>{{ notification }}</p>
          <p>Получено событий: {{ notificationCount }}</p>
        </div>
      </aside>
      <BudgetSummary :income="income" :expense="expense" :balance="balance" />
      <div class="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <BudgetForm @add="addOperation" />
        <section class="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <h2 class="text-xl font-bold">Операции</h2>
            <BudgetFilter :filter="filter" @change="changeFilter" />
          </div>
          <BudgetList
            :operations="visibleOperations"
            :has-operations="operations.length > 0"
            @remove="removeOperation"
          />
        </section>
      </div>
      <footer class="mt-6 text-xs text-gray-600">
        Учебный проект: данные хранятся в памяти и сбрасываются после перезагрузки.
      </footer>
    </main>
  </div>
</template>
