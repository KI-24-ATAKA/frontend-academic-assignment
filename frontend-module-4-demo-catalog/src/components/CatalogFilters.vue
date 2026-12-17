<script setup>
defineProps({
  categories: { type: Array, required: true },
})

const query = defineModel('query', { type: String, required: true })
const category = defineModel('category', { type: String, required: true })
const onlyInStock = defineModel('onlyInStock', { type: Boolean, required: true })
const sort = defineModel('sort', { type: String, required: true })
const emit = defineEmits({ reset: null })
</script>

<template>
  <section class="controls-section">
    <div class="container">
      <div class="controls-card">
        <div class="controls-card__heading">
          <div>
            <p class="section-kicker">Параметры каталога</p>
            <h2 class="section-title">Найдите своё устройство</h2>
          </div>
          <button type="button" @click="emit('reset')" class="reset-button">Сбросить фильтры</button>
        </div>

        <form @submit.prevent class="filters">
          <label class="form-field">
            <span class="form-field__label">Поиск</span>
            <span class="search-control">
              <svg class="search-control__icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="m21 21-4.35-4.35m2.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <input v-model="query" class="form-control form-control--search" name="query" type="search" autocomplete="off" placeholder="Например, wireless compact" />
            </span>
          </label>
          <label class="form-field">
            <span class="form-field__label">Категория</span>
            <select v-model="category" class="form-control" name="category">
              <option value="all">Все категории</option>
              <option v-for="option in categories" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <label class="form-field">
            <span class="form-field__label">Сортировка</span>
            <select v-model="sort" class="form-control" name="sort">
              <option value="default">По умолчанию</option>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
              <option value="rating-desc">По рейтингу</option>
              <option value="title-asc">По названию</option>
            </select>
          </label>
          <label class="stock-filter">
            <input v-model="onlyInStock" name="onlyInStock" type="checkbox" class="stock-filter__control" />
            <span class="stock-filter__switch"></span>
            <span>
              <span class="stock-filter__title">Только в наличии</span>
              <span class="stock-filter__hint">Скрыть недоступные позиции</span>
            </span>
          </label>
        </form>
      </div>
    </div>
  </section>
</template>
