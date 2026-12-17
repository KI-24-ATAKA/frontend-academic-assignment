<script setup>
import { ref } from 'vue'

defineProps({
  item: { type: Object, required: true },
})

const isOpen = ref(false)

function toggleAnswer() {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="border-b border-gray-200">
    <dt>
      <button
        type="button"
        class="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-lg font-medium hover:text-gray-600"
        :aria-expanded="isOpen"
        @click="toggleAnswer"
      >
        <span>{{ item.question }}</span
        ><span
          class="flex h-8 w-8 shrink-0 justify-center rounded-full bg-lime-300 text-xl text-gray-900"
          >{{ isOpen ? '−' : '+' }}</span
        >
      </button>
    </dt>
    <dd
      v-show="isOpen"
      class="max-w-2xl pb-6 pr-12 leading-relaxed text-gray-600"
    >
      {{ item.answer }}
    </dd>
  </div>
</template>
