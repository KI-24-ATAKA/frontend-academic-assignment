<script setup>
import { computed } from 'vue'

const props = defineProps({
  products: { type: Array, required: true },
})

const count = computed(() => props.products.length)
const inStockCount = computed(() =>
  props.products.filter(product => product.stock > 0).length,
)
const averageRating = computed(() => {
  if (count.value === 0) return 0

  const total = props.products.reduce((sum, product) => sum + product.rating, 0)
  return Math.round((total / count.value + Number.EPSILON) * 10) / 10
})
</script>

<template>
  <dl class="catalog-summary">
    <div class="catalog-summary__item">
      <dt>Найдено</dt>
      <dd>{{ count }}</dd>
    </div>
    <div class="catalog-summary__item">
      <dt>В наличии</dt>
      <dd>{{ inStockCount }}</dd>
    </div>
    <div class="catalog-summary__item">
      <dt>Средний рейтинг</dt>
      <dd>{{ averageRating === 0 ? '—' : averageRating.toFixed(1) }}</dd>
    </div>
  </dl>
</template>
