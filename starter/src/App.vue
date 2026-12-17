<script setup>
import ExampleButton from './components/ExampleButton.vue'
</script>

<!-- Кнопка-пример уже работает. Остальной лендинг предстоит разделить на компоненты. -->
<template>
  <div class="min-h-screen bg-gray-50 font-sans text-gray-900 antialiased">
    <header class="border-b border-gray-200">
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-6"
      >
        <a
          href="#"
          class="flex items-center gap-3 font-bold tracking-tight"
        >
          <span class="rounded-lg bg-gray-900 px-3 py-2 font-mono text-lime-300">fw/</span>
          <span>frontend<br />weekend</span>
        </a>
        <nav
          class="flex gap-6 text-sm font-medium"
        >
          <a href="#program" class="hover:underline">Программа</a>
          <a href="#faq" class="hover:underline">Вопросы</a>
        </nav>
      </div>
    </header>
    <main>
      <aside
        class="mx-auto mt-6 flex max-w-6xl flex-col items-start gap-4 border-y border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p class="font-semibold">Готовый пример компонента</p>
          <p class="mt-1 text-sm leading-relaxed text-gray-600">
            Нажмите кнопку, затем посмотрите, как устроен ExampleButton.vue.
          </p>
        </div>
        <ExampleButton />
      </aside>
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
            <article
              class="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div
                class="flex items-center justify-between font-mono text-xs text-gray-600"
              >
                <span>01</span><span>10:00 — 11:30</span>
              </div>
              <h3 class="mt-8 text-2xl font-semibold tracking-tight">
                Собрать из частей
              </h3>
              <p class="mt-3 flex-1 leading-relaxed text-gray-600">
                Разберём страницу на компоненты и найдём границы их
                ответственности.
              </p>
              <p class="mt-7">
                <span
                  class="inline-block rounded-md bg-gray-50 px-3 py-1.5 font-mono text-xs"
                  >Компоненты</span
                >
              </p>
            </article>
            <article
              class="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div
                class="flex items-center justify-between font-mono text-xs text-gray-600"
              >
                <span>02</span><span>12:00 — 13:30</span>
              </div>
              <h3 class="mt-8 text-2xl font-semibold tracking-tight">
                Описать через данные
              </h3>
              <p class="mt-3 flex-1 leading-relaxed text-gray-600">
                Заменим повторяющуюся разметку списком данных и передадим их через
                props.
              </p>
              <p class="mt-7">
                <span
                  class="inline-block rounded-md bg-gray-50 px-3 py-1.5 font-mono text-xs"
                  >Props и списки</span
                >
              </p>
            </article>
            <article
              class="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div
                class="flex items-center justify-between font-mono text-xs text-gray-600"
              >
                <span>03</span><span>14:30 — 16:00</span>
              </div>
              <h3 class="mt-8 text-2xl font-semibold tracking-tight">
                Добавить реактивность
              </h3>
              <p class="mt-3 flex-1 leading-relaxed text-gray-600">
                Свяжем действие пользователя с состоянием и увидим, как
                обновляется интерфейс.
              </p>
              <p class="mt-7">
                <span
                  class="inline-block rounded-md bg-gray-50 px-3 py-1.5 font-mono text-xs"
                  >Состояние</span
                >
              </p>
            </article>
          </div>
        </div>
      </section>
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
          <div class="border-b border-gray-200">
            <dt>
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-medium hover:text-gray-600"
              >
                <span>Нужно ли уже знать Vue?</span
                ><span
                  class="flex h-8 w-8 shrink-0  justify-center rounded-full bg-lime-300 text-xl text-gray-900"
                  >+</span
                >
              </button>
            </dt>
            <dd
              hidden
              class="max-w-2xl pb-6 pr-12 leading-relaxed text-gray-600"
            >
              Нет. Достаточно уверенно работать с HTML, CSS и базовым JavaScript.
              С компонентами и реактивностью познакомимся на интенсиве.
            </dd>
          </div>
          <div class="border-b border-gray-200">
            <dt>
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-medium hover:text-gray-600"
              >
                <span>Что подготовить перед началом?</span
                ><span
                  class="flex h-8 w-8 shrink-0  justify-center rounded-full bg-lime-300 text-xl text-gray-900"
                  >+</span
                >
              </button>
            </dt>
            <dd
              hidden
              class="max-w-2xl pb-6 pr-12 leading-relaxed text-gray-600"
            >
              Редактор кода, современный браузер и установленный Node.js. Готовый
              проект и инструкции по запуску входят в материалы.
            </dd>
          </div>
          <div class="border-b border-gray-200">
            <dt>
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-medium hover:text-gray-600"
              >
                <span>Что получится в результате?</span
                ><span
                  class="flex h-8 w-8 shrink-0  justify-center rounded-full bg-lime-300 text-xl text-gray-900"
                  >+</span
                >
              </button>
            </dt>
            <dd
              hidden
              class="max-w-2xl pb-6 pr-12 leading-relaxed text-gray-600"
            >
              Небольшой лендинг из компонентов: карточки строятся из данных, а
              каждый вопрос раскрывается независимо. Всё можно запустить локально.
            </dd>
          </div>
        </dl>
      </section>
    </main>
    <footer class="border-t border-gray-200">
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-7 text-sm text-gray-600"
      >
        <p class="font-semibold text-gray-900">frontend weekend /</p>
        <a href="#" class="hover:underline">Наверх ↑</a>
      </div>
    </footer>
  </div>
</template>
