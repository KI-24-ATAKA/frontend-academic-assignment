<template>
  <section
    class="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.3fr_1fr] md:items-center md:py-24"
  >
    <div>
      <p
        class="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-gray-600"
      >
        <span class="h-2 w-2 rounded-full bg-gray-900"></span
        >Учебный интенсив · онлайн
      </p>
      <h1
        class="text-5xl leading-[1.05] font-semibold tracking-tighter sm:text-6xl lg:text-7xl"
      >
        Знакомый веб.<br /><span class="bg-lime-300 px-1">Новый подход.</span>
      </h1>
      <p class="mt-7 max-w-lg text-lg leading-relaxed text-gray-600">
        От ручной работы с DOM — к компонентам Vue. Один день, чтобы
        посмотреть на привычный интерфейс по-новому.
      </p>
      <a
        href="#program"
        class="mt-8 inline-flex items-center gap-8 rounded-xl bg-gray-900 px-6 py-4 font-medium text-gray-50 hover:bg-gray-600"
        >Посмотреть программу <span>↗</span></a
      >
      <p class="mt-5 font-mono text-xs text-gray-600">
        HTML + CSS + JavaScript → следующий шаг
      </p>
    </div>
    <div class="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <div
        class="mb-8 flex items-center justify-between border-b border-gray-200 pb-4 font-mono text-xs text-gray-600"
      >
        <span>ПРИВЫЧНАЯ СВЯЗЬ</span><span>01 / 03</span>
      </div>
      <div class="rounded-xl bg-gray-50 p-5">
        <p class="font-mono text-xs text-gray-600">01 / ИСТОЧНИК</p>
        <p class="mt-2 text-2xl font-semibold tracking-tight">Данные</p>
      </div>
      <p class="py-2 text-center text-xl text-gray-600">↓</p>
      <div class="rounded-xl bg-lime-300 p-5">
        <p class="font-mono text-xs">02 / ОПИСАНИЕ</p>
        <p class="mt-2 text-2xl font-semibold tracking-tight">Компонент</p>
      </div>
      <p class="py-2 text-center text-xl text-gray-600">↓</p>
      <div class="rounded-xl bg-gray-900 p-5 text-gray-50">
        <p class="font-mono text-xs text-lime-300">03 / РЕЗУЛЬТАТ</p>
        <p class="mt-2 text-2xl font-semibold tracking-tight">Интерфейс</p>
      </div>
      <p class="mt-6 text-sm leading-relaxed text-gray-600">
        Вы описываете связь.<br />Vue обновляет отображение.
      </p>
    </div>
  </section>
</template>
