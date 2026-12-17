<script>
const moneyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

function formatMoney(value) {
  return moneyFormatter.format(value)
}
</script>

<script setup>
import { computed } from 'vue'
import { getCategoryMeta } from '../categories.js'

const props = defineProps({
  product: { type: Object, required: true },
})

const category = computed(() => getCategoryMeta(props.product.category))
const stockLabel = computed(() =>
  props.product.stock > 0
    ? `В наличии: ${props.product.stock}`
    : 'Нет в наличии'
)
</script>

<template>
  <article class="product-card" :class="`product-card--${product.category}`">
    <div class="product-card__visual">
      <span class="product-card__icon">{{ category.icon }}</span>
      <span class="product-card__brand">{{ product.brand }}</span>
    </div>
    <div class="product-card__body">
      <p class="product-card__category">{{ category.label }}</p>
      <h3 class="product-card__title">{{ product.title }}</h3>
      <ul class="product-card__tags">
        <li v-for="tag in product.tags" :key="tag" class="product-card__tag">{{ tag }}</li>
      </ul>
      <div class="product-card__meta">
        <span class="product-card__rating"><span>★</span><span>{{ product.rating.toFixed(1) }}</span></span>
        <span
          class="product-card__stock"
          :class="{ 'product-card__stock--empty': product.stock <= 0 }"
        >{{ stockLabel }}</span>
      </div>
      <p class="product-card__price">{{ formatMoney(product.price) }}</p>
    </div>
  </article>
</template>

<style>
.product-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 22px;
  background: var(--surface);
  box-shadow: 0 12px 35px rgba(29, 47, 42, 0.055);
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease;
}

.product-card:hover {
  border-color: #c7d0d7;
  box-shadow: 0 20px 46px rgba(29, 47, 42, 0.1);
  transform: translateY(-3px);
}

.product-card__visual {
  display: flex;
  min-height: 148px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 22px;
  background:
    radial-gradient(circle at 18% 92%, rgba(255, 255, 255, 0.75), transparent 10rem),
    linear-gradient(135deg, #f5d8c8, #f8eee8);
}

.product-card--keyboards .product-card__visual {
  background: linear-gradient(135deg, #d8e4ff, #eff4ff);
}

.product-card--mice .product-card__visual {
  background: linear-gradient(135deg, #e7dcff, #f5efff);
}

.product-card--monitors .product-card__visual {
  background: linear-gradient(135deg, #d8eee7, #eff8f5);
}

.product-card--audio .product-card__visual {
  background: linear-gradient(135deg, #ffe0d2, #fff2ec);
}

.product-card--cameras .product-card__visual {
  background: linear-gradient(135deg, #f1e4bf, #fbf5e4);
}

.product-card__icon {
  display: grid;
  width: 82px;
  height: 82px;
  place-items: center;
  border: 1px solid rgba(23, 32, 42, 0.08);
  border-radius: 25px;
  color: var(--dark);
  background: rgba(255, 255, 255, 0.55);
  font-size: 2.2rem;
  font-weight: 840;
  box-shadow: 0 12px 28px rgba(23, 32, 42, 0.08);
}

.product-card__brand {
  padding: 7px 10px;
  border: 1px solid rgba(23, 32, 42, 0.08);
  border-radius: 999px;
  color: #37433e;
  background: rgba(255, 255, 255, 0.64);
  font-size: 0.72rem;
  font-weight: 780;
}

.product-card__body {
  padding: 22px;
}

.product-card__category {
  margin: 0;
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 820;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.product-card__title {
  min-height: 2.65em;
  margin: 8px 0 0;
  font-size: 1.12rem;
  line-height: 1.32;
  letter-spacing: -0.025em;
}

.product-card__tags {
  display: flex;
  min-height: 28px;
  margin: 16px 0 0;
  padding: 0;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
}

.product-card__tag {
  padding: 5px 8px;
  border-radius: 999px;
  color: #5c6872;
  background: var(--surface-muted);
  font-size: 0.68rem;
  font-weight: 680;
}

.product-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #edf0f2;
}

.product-card__rating {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #9a6612;
  font-size: 0.82rem;
  font-weight: 800;
}

.product-card__stock {
  padding: 5px 8px;
  border-radius: 999px;
  color: var(--success);
  background: var(--success-soft);
  font-size: 0.68rem;
  font-weight: 760;
}

.product-card__stock--empty {
  color: var(--danger);
  background: var(--danger-soft);
}

.product-card__price {
  margin: 17px 0 0;
  color: var(--dark);
  font-size: 1.5rem;
  font-weight: 860;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 420px) {
  .product-card__body,
  .product-card__visual {
    padding: 19px;
  }
}
</style>
