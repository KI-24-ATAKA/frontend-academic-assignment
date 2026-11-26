export const DEFAULT_FILTERS = Object.freeze({
  query: "",
  category: "all",
  onlyInStock: false,
  sort: "default",
});

const ALLOWED_SORTS = new Set([
  "default",
  "price-asc",
  "price-desc",
  "rating-desc",
  "title-asc",
]);

export function readFiltersFromUrl(url, availableCategories) {
  // TODO: прочитайте query, category, stock и sort из url.searchParams.
  // Неизвестные category и sort замените значениями по умолчанию.
  const params = url.searchParams;

  const rawQuery = params.get("query");
  const query = rawQuery === null ? DEFAULT_FILTERS.query : rawQuery.trim();

  const rawCategory = params.get("category");
  const category =
    rawCategory && availableCategories.includes(rawCategory)
      ? rawCategory
      : DEFAULT_FILTERS.category;

  const onlyInStock = params.get("stock") === "1";

  const rawSort = params.get("sort");
  const sort =
    rawSort && ALLOWED_SORTS.has(rawSort)
      ? rawSort
      : DEFAULT_FILTERS.sort;

  return { query, category, onlyInStock, sort };
}

export function createUrlWithFilters(filters, currentUrl) {
  // TODO: создайте новый URL и запишите в него только не-default фильтры.
  // Пустые/default параметры должны удаляться из адреса.
  const url = new URL(currentUrl);

  if (filters.query) {
    url.searchParams.set("query", filters.query);
  } else {
    url.searchParams.delete("query");
  }

  if (filters.category && filters.category !== DEFAULT_FILTERS.category) {
    url.searchParams.set("category", filters.category);
  } else {
    url.searchParams.delete("category");
  }

  if (filters.onlyInStock) {
    url.searchParams.set("stock", "1");
  } else {
    url.searchParams.delete("stock");
  }

  if (filters.sort && filters.sort !== DEFAULT_FILTERS.sort) {
    url.searchParams.set("sort", filters.sort);
  } else {
    url.searchParams.delete("sort");
  }

  return url;
}

export function writeFiltersToHistory(filters, mode = "replace") {
  // TODO: получите nextUrl через createUrlWithFilters().
  // mode === "push"  → history.pushState()
  // иначе            → history.replaceState()
  const nextUrl = createUrlWithFilters(filters, window.location.href);

  if (mode === "push") {
    history.pushState({ filters }, "", nextUrl);
  } else {
    history.replaceState({ filters }, "", nextUrl);
  }
}