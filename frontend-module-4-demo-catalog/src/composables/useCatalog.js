import { computed, ref } from 'vue'

function createInitialFilters() {
  return { query: '', category: 'all', onlyInStock: false, sort: 'default' }
}

// В этом примере products — неизменяемый исходный массив товаров.
export function useCatalog(products) {
  // Каждый вызов создаёт собственные фильтры.
  const filters = ref(createInitialFilters())

  const filteredProducts = computed(() => {
    return products.filter(product => {
      const matchesCategory =
        filters.value.category === 'all' || product.category === filters.value.category
      const matchesStock = !filters.value.onlyInStock || product.stock > 0

      return matchesCategory && matchesStock
    })
  })

  const searchedProducts = computed(() => {
    const tokens = filters.value.query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (tokens.length === 0) return [...filteredProducts.value]

    return filteredProducts.value.filter(product => {
      const searchableText = [product.title, product.brand, ...product.tags]
        .join(' ')
        .toLowerCase()

      return tokens.every(token => searchableText.includes(token))
    })
  })

  const visibleProducts = computed(() => {
    const comparators = {
      'price-asc': (left, right) => left.price - right.price,
      'price-desc': (left, right) => right.price - left.price,
      'rating-desc': (left, right) => right.rating - left.rating,
      'title-asc': (left, right) => left.title.localeCompare(right.title, 'ru'),
    }
    const comparator = Object.hasOwn(comparators, filters.value.sort)
      ? comparators[filters.value.sort]
      : null

    return comparator
      ? searchedProducts.value.toSorted(comparator)
      : [...searchedProducts.value]
  })

  function resetFilters() {
    filters.value = createInitialFilters()
  }

  return { filters, searchedProducts, visibleProducts, resetFilters }
}
