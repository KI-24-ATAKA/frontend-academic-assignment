<script setup>
import ProgramCard from './ProgramCard.vue'

const programItems = [
  {
    id: 1,
    number: '01',
    time: '10:00 — 11:30',
    title: 'Собрать из частей',
    description:
      'Разберём страницу на компоненты и найдём границы их ответственности.',
    tag: 'Компоненты',
  },
  {
    id: 2,
    number: '02',
    time: '12:00 — 13:30',
    title: 'Описать через данные',
    description:
      'Заменим повторяющуюся разметку списком данных и передадим их через props.',
    tag: 'Props и списки',
  },
  {
    id: 3,
    number: '03',
    time: '14:30 — 16:00',
    title: 'Добавить реактивность',
    description:
      'Свяжем действие пользователя с состоянием и увидим, как обновляется интерфейс.',
    tag: 'Состояние',
  },
]
</script>

<template>
  <section
    id="program"
    class="scroll-mt-6 border-y border-gray-200 bg-white/40"
  >
    <div class="mx-auto max-w-6xl px-6 py-14 md:py-18">
      <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            class="mb-3 font-mono text-xs uppercase tracking-widest text-gray-600"
          >
            План на день
          </p>
          <h2
            class="text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Меньше теории. Больше связей.
          </h2>
        </div>
        <p class="text-sm text-gray-600">Практика · один цельный интерфейс</p>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <ProgramCard
          v-for="program in programItems"
          :key="program.id"
          :program="program"
        />
      </div>
    </div>
  </section>
</template>
