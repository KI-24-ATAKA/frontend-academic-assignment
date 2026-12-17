<script setup>
import CatalogFilters from './components/CatalogFilters.vue'
import CatalogSummary from './components/CatalogSummary.vue'
import ProductCard from './components/ProductCard.vue'
import { useCatalog } from './composables/useCatalog.js'
import { products } from './products.js'
import { categoryOptions } from './categories.js'

const { filters, searchedProducts, visibleProducts, resetFilters } = useCatalog(products)
</script>

<template>
  <header class="site-header">
    <div class="container site-header__inner">
      <a href="/" class="brand">
        <span class="brand__mark">D</span>
        <span>DeskLab</span>
      </a>
      <span class="module-label">Vue demo · 3.2 → 4</span>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container hero__inner">
        <div class="hero__content">
          <p class="eyebrow">Данные становятся интерфейсом</p>
          <h1 class="hero__title">Соберите удобное рабочее место</h1>
          <p class="hero__text">Ищите технику по названию, бренду и тегам. Фильтры работают полностью в браузере на знакомом массиве товаров.</p>
        </div>
        <div class="hero__badge">
          <span class="hero__badge-dot"></span>
          Local data
        </div>
      </div>
    </section>

    <CatalogFilters
      v-model:query="filters.query"
      v-model:category="filters.category"
      v-model:only-in-stock="filters.onlyInStock"
      v-model:sort="filters.sort"
      :categories="categoryOptions"
      @reset="resetFilters"
    />

    <section class="catalog-section">
      <div class="container">
        <div class="catalog-heading">
          <div>
            <p class="section-kicker">Подборка</p>
            <h2 class="section-title">Товары для рабочего места</h2>
          </div>
          <CatalogSummary :products="searchedProducts" />
        </div>
        <div v-if="visibleProducts.length" class="catalog-grid">
          <ProductCard v-for="product in visibleProducts" :key="product.id" :product="product" />
        </div>
        <div v-else class="empty-state">
          <span class="empty-state__icon">⌕</span>
          <h3 class="empty-state__title">Ничего не найдено</h3>
          <p class="empty-state__text">Измените поисковый запрос, категорию или отключите фильтр наличия.</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container site-footer__inner">
      <p>Модуль 4 · Vue</p>
      <p>State · Computed · Components · Local data</p>
    </div>
  </footer>
</template>
