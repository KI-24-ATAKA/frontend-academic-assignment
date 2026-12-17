<script setup>
defineProps({
  program: { type: Object, required: true },
})
</script>

<template>
  <article
    class="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
  >
    <div
      class="flex items-center justify-between font-mono text-xs text-gray-600"
    >
      <span>{{ program.number }}</span><span>{{ program.time }}</span>
    </div>
    <h3 class="mt-8 text-2xl font-semibold tracking-tight">
      {{ program.title }}
    </h3>
    <p class="mt-3 flex-1 leading-relaxed text-gray-600">
      {{ program.description }}
    </p>
    <p class="mt-7">
      <span
        class="inline-block rounded-md bg-gray-50 px-3 py-1.5 font-mono text-xs"
        >{{ program.tag }}</span
      >
    </p>
  </article>
</template>
