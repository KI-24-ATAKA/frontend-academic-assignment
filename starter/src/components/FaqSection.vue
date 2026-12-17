<script setup>
import FaqItem from './FaqItem.vue'

const faqItems = [
  {
    id: 1,
    question: 'Нужно ли уже знать Vue?',
    answer:
      'Нет. Достаточно уверенно работать с HTML, CSS и базовым JavaScript. С компонентами и реактивностью познакомимся на интенсиве.',
  },
  {
    id: 2,
    question: 'Что подготовить перед началом?',
    answer:
      'Редактор кода, современный браузер и установленный Node.js. Готовый проект и инструкции по запуску входят в материалы.',
  },
  {
    id: 3,
    question: 'Что получится в результате?',
    answer:
      'Небольшой лендинг из компонентов: карточки строятся из данных, а каждый вопрос раскрывается независимо. Всё можно запустить локально.',
  },
]
</script>

<template>
  <section
    id="faq"
    class="mx-auto grid max-w-6xl scroll-mt-6 gap-8 px-6 py-14 md:grid-cols-[1fr_2fr] md:gap-16 md:py-18"
  >
    <div>
      <p class="mb-3 font-mono text-xs uppercase tracking-widest text-gray-600">
        Перед стартом
      </p>
      <h2
        class="text-3xl font-semibold tracking-tight sm:text-4xl"
      >
        Есть вопрос?
      </h2>
      <p class="mt-4 leading-relaxed text-gray-600">Начнём с самого важного.</p>
    </div>
    <dl class="border-t border-gray-200">
      <FaqItem v-for="item in faqItems" :key="item.id" :item="item" />
    </dl>
  </section>
</template>
