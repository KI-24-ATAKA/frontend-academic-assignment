<script setup>
import ExampleButton from './components/ExampleButton.vue'
import FaqSection from './components/FaqSection.vue'
import HeroSection from './components/HeroSection.vue'
import ProgramSection from './components/ProgramSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
</script>

<!-- Кнопка-пример уже работает. Лендинг собран из компонентов. -->
<template>
  <div class="min-h-screen bg-gray-50 font-sans text-gray-900 antialiased">
    <SiteHeader />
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
      <HeroSection />
      <ProgramSection />
      <FaqSection />
    </main>
    <SiteFooter />
  </div>
</template>
