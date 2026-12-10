import {
  createProductsUrl,
  getCategories,
  getProducts,
  getProductsByIds,
} from "./api.js";
import {
  addItem,
  applyPromoCode,
  changeQuantity,
  hydrateCart,
  removeItem,
} from "./cart.js";
import { AVAILABLE_CATEGORIES, CATEGORY_META, PAGE_SIZE } from "./catalog-meta.js";
import { debounce } from "./debounce.js";
import {
  announce,
  readCatalogOptions,
  render,
  renderCategoryOptions,
  syncFilterControls,
  ui,
} from "./render.js";
import { readCartSnapshot, writeCartSnapshot } from "./storage.js";
import {
  DEFAULT_FILTERS,
  readFiltersFromUrl,
  writeFiltersToHistory,
} from "./url-state.js";

let catalogRequestController = null;
let availableCategories = [...AVAILABLE_CATEGORIES];

let state = {
  filters: { ...DEFAULT_FILTERS },
  scenario: "normal",
  catalog: {
    status: "idle",
    items: [],
    summary: null,
    page: 0,
    totalPages: 0,
    totalItems: 0,
    hasNextPage: false,
    error: null,
    isLoadingMore: false,
    loadMoreError: null,
    requestPath: "",
  },
  cart: {
    items: [],
    promoCode: null,
  },
  cartStatus: "loading",
};

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Произошла неизвестная ошибка.";
}

function getRequestParams(page) {
  return {
    ...state.filters,
    page,
    limit: PAGE_SIZE,
    scenario: state.scenario,
  };
}

async function loadCatalog({ mode = "replace" } = {}) {
  // TODO: реализуйте единый lifecycle для первой загрузки и догрузки.
  // Контракт состояний и результата API описан в TASK.md.
  console.log("loadCatalog() получил режим:", mode);
  console.log("Текущие фильтры:", state.filters);
  console.log("Текущее состояние каталога:", state.catalog);

  render(state);
}

const debouncedReloadCatalog = debounce(() => {
  loadCatalog({ mode: "replace" });
}, 350);

function commitFilters(nextFilters, historyMode, { debounced = false } = {}) {
  state = {
    ...state,
    filters: nextFilters,
  };

  syncFilterControls(state.filters);
  writeFiltersToHistory(state.filters, historyMode);

  if (debounced) {
    catalogRequestController?.abort();
    debouncedReloadCatalog();
  } else {
    loadCatalog({ mode: "replace" });
  }
}

function commitCart(nextCart, message) {
  state = {
    ...state,
    cart: nextCart,
    cartStatus: "success",
  };

  // ПЕРЕНОС из 3.4: сохраните state.cart через writeCartSnapshot().
  render(state);
  announce(message);
}

function handleSearchInput() {
  // TODO: прочитайте форму, обновите filters и URL через replaceState(),
  // отмените выполняющийся запрос и вызовите debouncedReloadCatalog().
  const event = "input";
  console.log("Событие поиска:", event, readCatalogOptions());
}

// ПЕРЕНОС из 3.4: handleDiscreteFilterChange() — без изменений.
function handleDiscreteFilterChange() {
  throw new Error("Перенесите handleDiscreteFilterChange() из задания 3.4");
}

// ПЕРЕНОС из 3.4: handleResetFilters() — форма теперь ui.filtersForm.
function handleResetFilters() {
  throw new Error("Перенесите handleResetFilters() из задания 3.4");
}

// ПЕРЕНОС из 3.4: handlePopState() — вместо render() загрузите каталог заново (TASK.md, шаг 0).
function handlePopState() {
  throw new Error("Перенесите handlePopState() из задания 3.4");
}

function handleLoadMore() {
  // TODO: проверьте hasNextPage и isLoadingMore,
  // затем вызовите loadCatalog({ mode: "append" }).
  console.log("Пагинация:", state.catalog);
}

// ПЕРЕНОС из 3.4: handleCatalogClick() — товар ищется в state.catalog.items.
function handleCatalogClick(event) {
  throw new Error("Перенесите handleCatalogClick() из задания 3.4");
}

// ПЕРЕНОС из 3.4: handleCartClick() — без изменений.
function handleCartClick(event) {
  throw new Error("Перенесите handleCartClick() из задания 3.4");
}

// ПЕРЕНОС из 3.4: handlePromoSubmit() — форма теперь ui.promoForm.
function handlePromoSubmit(event) {
  throw new Error("Перенесите handlePromoSubmit() из задания 3.4");
}

// ПЕРЕНОС из 3.4: handleClearCart() — форма теперь ui.promoForm.
function handleClearCart() {
  throw new Error("Перенесите handleClearCart() из задания 3.4");
}

function handleScenarioChange() {
  state = {
    ...state,
    scenario: ui.apiScenario.value,
  };
  loadCatalog({ mode: "replace" });
}

async function restoreCart() {
  const snapshot = readCartSnapshot();
  const ids = snapshot.items.map((item) => item.productId);

  if (ids.length === 0) {
    state = {
      ...state,
      cart: { items: [], promoCode: snapshot.promoCode },
      cartStatus: "success",
    };
    render(state);
    return;
  }

  try {
    const result = await getProductsByIds(ids);
    const cart = hydrateCart(snapshot, result.items);

    state = {
      ...state,
      cart,
      cartStatus: "success",
    };
    writeCartSnapshot(cart);
  } catch (error) {
    console.error("Не удалось восстановить корзину:", error);
    state = {
      ...state,
      cart: { items: [], promoCode: null },
      cartStatus: "error",
    };
  }

  render(state);
}

async function loadCategories() {
  try {
    const categories = await getCategories();
    availableCategories = categories.map((category) => category.value);
    renderCategoryOptions(categories);
  } catch (error) {
    console.error("Не удалось получить категории:", error);
    const fallbackCategories = Object.entries(CATEGORY_META).map(
      ([value, meta]) => ({
        value,
        label: meta.label,
        icon: meta.icon,
        count: 0,
      }),
    );
    availableCategories = [...AVAILABLE_CATEGORIES];
    renderCategoryOptions(fallbackCategories);
  }
}

async function bootstrap() {
  render(state);
  await loadCategories();

  state = {
    ...state,
    filters: readFiltersFromUrl(
      new URL(window.location.href),
      availableCategories,
    ),
  };
  syncFilterControls(state.filters);
  render(state);

  restoreCart();
  loadCatalog({ mode: "replace" });
}

ui.filtersForm.addEventListener("submit", (event) => event.preventDefault());
ui.search.addEventListener("input", handleSearchInput);
ui.category.addEventListener("change", handleDiscreteFilterChange);
ui.onlyInStock.addEventListener("change", handleDiscreteFilterChange);
ui.sort.addEventListener("change", handleDiscreteFilterChange);
ui.resetFilters.addEventListener("click", handleResetFilters);
// ПЕРЕНОС из 3.4: четыре listeners каталога, корзины, промокода и очистки.
// Форма промокода теперь ui.promoForm.
ui.catalogRetry.addEventListener("click", () => loadCatalog({ mode: "replace" }));
ui.loadMore.addEventListener("click", handleLoadMore);
ui.loadMoreRetry.addEventListener("click", handleLoadMore);
ui.apiScenario.addEventListener("change", handleScenarioChange);
window.addEventListener("popstate", handlePopState);

bootstrap();
