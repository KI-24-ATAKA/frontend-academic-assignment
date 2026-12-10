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
    status: "idle", // idle | loading | success | empty | error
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
  cart: { items: [], promoCode: null },
  cartStatus: "loading", // loading | success | error
};

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Произошла неизвестная ошибка.";
}

function getRequestParams(page) {
  return {
    ...state.filters,
    page,
    limit: PAGE_SIZE,
    scenario: state.scenario,
  };
}

// --- Основной lifecycle каталога ---
async function loadCatalog({ mode = "replace" } = {}) {
  const isAppend = mode === "append";

  if (isAppend) {
    if (!state.catalog.hasNextPage || state.catalog.isLoadingMore) return;
  }

  catalogRequestController?.abort();

  const controller = new AbortController();
  catalogRequestController = controller;

  const page = isAppend ? state.catalog.page + 1 : 1;
  const requestParams = getRequestParams(page);
  const requestUrl = createProductsUrl(requestParams);
  const requestPath = `${requestUrl.pathname}${requestUrl.search}`;

  if (isAppend) {
    state = {
      ...state,
      catalog: {
        ...state.catalog,
        isLoadingMore: true,
        loadMoreError: null,
        requestPath,
      },
    };
  } else {
    state = {
      ...state,
      catalog: {
        ...state.catalog,
        status: "loading",
        items: [],
        summary: null,
        page: 0,
        totalPages: 0,
        totalItems: 0,
        hasNextPage: false,
        error: null,
        isLoadingMore: false,
        loadMoreError: null,
        requestPath,
      },
    };
  }
  render(state);

  try {
    const result = await getProducts({
      ...requestParams,
      signal: controller.signal,
    });

    if (catalogRequestController !== controller) return;

    const items = isAppend
      ? [...state.catalog.items, ...result.items]
      : result.items;

    const status = items.length === 0 ? "empty" : "success";

    state = {
      ...state,
      catalog: {
        ...state.catalog,
        status,
        items,
        summary: result.summary,
        page: result.pagination.page,
        totalPages: result.pagination.totalPages,
        totalItems: result.pagination.totalItems,
        hasNextPage: result.pagination.hasNextPage,
        error: null,
        isLoadingMore: false,
        loadMoreError: null,
      },
    };
    render(state);
  } catch (error) {
    if (error.name === "AbortError") return;
    if (catalogRequestController !== controller) return;

    if (isAppend) {
      state = {
        ...state,
        catalog: {
          ...state.catalog,
          isLoadingMore: false,
          loadMoreError: getErrorMessage(error),
        },
      };
    } else {
      state = {
        ...state,
        catalog: {
          ...state.catalog,
          status: "error",
          items: [],
          summary: null,
          page: 0,
          totalPages: 0,
          totalItems: 0,
          hasNextPage: false,
          error: getErrorMessage(error),
          isLoadingMore: false,
          loadMoreError: null,
        },
      };
    }
    render(state);
  } finally {
    if (catalogRequestController === controller) {
      catalogRequestController = null;
    }
  }
}

const debouncedReloadCatalog = debounce(() => {
  loadCatalog({ mode: "replace" });
}, 350);

function commitFilters(nextFilters, historyMode, { debounced = false } = {}) {
  state = { ...state, filters: nextFilters };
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
  state = { ...state, cart: nextCart, cartStatus: "success" };
  writeCartSnapshot(state.cart);
  render(state);
  announce(message);
}

// --- Обработчики ---
function handleSearchInput() {
  const filters = readCatalogOptions();
  commitFilters(filters, "replace", { debounced: true });
}

function handleDiscreteFilterChange() {
  commitFilters(readCatalogOptions(), "push");
}

function handleResetFilters() {
  ui.filtersForm.reset();
  commitFilters({ ...DEFAULT_FILTERS }, "push");
}

function handlePopState() {
  const url = new URL(window.location.href);
  const filters = readFiltersFromUrl(url, availableCategories);
  state = { ...state, filters };
  syncFilterControls(state.filters);
  loadCatalog({ mode: "replace" });
}

function handleLoadMore() {
  if (!state.catalog.hasNextPage || state.catalog.isLoadingMore) return;
  loadCatalog({ mode: "append" });
}

function handleCatalogClick(event) {
  if (!(event.target instanceof Element)) return;
  const actionButton = event.target.closest('[data-action="add-to-cart"]');
  if (!actionButton) return;
  const productCard = actionButton.closest("[data-product-id]");
  if (!productCard) return;
  
  const productId = Number(productCard.dataset.productId);
  const product = state.catalog.items.find((item) => item.id === productId);
  if (!product) return;

  commitCart(addItem(state.cart, product), `Добавлено: ${product.title}`);
}

function handleCartClick(event) {
  if (!(event.target instanceof Element)) return;
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const cartElement = actionButton.closest("[data-product-id]");
  if (!cartElement) return;

  const productId = Number(cartElement.dataset.productId);
  const cartItem = state.cart.items.find((item) => item.productId === productId);
  if (!cartItem) return;

  const action = actionButton.dataset.action;
  if (action === "increase-quantity") {
    commitCart(changeQuantity(state.cart, productId, cartItem.quantity + 1), `Увеличено: ${cartItem.title}`);
  } else if (action === "decrease-quantity") {
    commitCart(changeQuantity(state.cart, productId, cartItem.quantity - 1), `Уменьшено: ${cartItem.title}`);
  } else if (action === "remove-item") {
    commitCart(removeItem(state.cart, productId), `Удалено: ${cartItem.title}`);
  }
}

function handlePromoSubmit(event) {
  event.preventDefault();
  const formData = new FormData(ui.promoForm);
  const values = Object.fromEntries(formData);
  const nextCart = applyPromoCode(state.cart, values.promoCode);

  if (nextCart.promoCode) {
    commitCart(nextCart, `Промокод применён: ${nextCart.promoCode}`);
    ui.promoMessage.textContent = `Промокод ${nextCart.promoCode} применён`;
    ui.promoMessage.dataset.state = "success";
  } else {
    commitCart(nextCart, "Промокод не найден");
    ui.promoMessage.textContent = "Такой промокод не найден";
    ui.promoMessage.dataset.state = "error";
  }
}

function handleClearCart() {
  commitCart({ items: [], promoCode: null }, "Корзина очищена");
  ui.promoForm.reset();
  ui.promoMessage.textContent = "";
  ui.promoMessage.dataset.state = "";
}

function handleScenarioChange() {
  state = { ...state, scenario: ui.apiScenario.value };
  loadCatalog({ mode: "replace" });
}

async function restoreCart() {
  const snapshot = readCartSnapshot();
  const ids = snapshot.items.map((item) => item.productId);

  if (ids.length === 0) {
    state = { ...state, cart: { items: [], promoCode: snapshot.promoCode }, cartStatus: "success" };
    render(state);
    return;
  }

  try {
    const result = await getProductsByIds(ids);
    const cart = hydrateCart(snapshot, result.items);
    state = { ...state, cart, cartStatus: "success" };
    writeCartSnapshot(cart);
  } catch (error) {
    console.error("Не удалось восстановить корзину:", error);
    state = { ...state, cart: { items: [], promoCode: null }, cartStatus: "error" };
  }
  render(state);
}

async function loadCategories() {
  try {
    const categories = await getCategories();
    availableCategories = categories.map((c) => c.value);
    renderCategoryOptions(categories);
  } catch (error) {
    console.error("Не удалось получить категории:", error);
    const fallback = Object.entries(CATEGORY_META).map(([value, meta]) => ({
      value, label: meta.label, icon: meta.icon, count: 0,
    }));
    availableCategories = [...AVAILABLE_CATEGORIES];
    renderCategoryOptions(fallback);
  }
}

async function bootstrap() {
  render(state);
  await loadCategories();

  state = {
    ...state,
    filters: readFiltersFromUrl(new URL(window.location.href), availableCategories),
  };
  syncFilterControls(state.filters);
  render(state);

  restoreCart();
  loadCatalog({ mode: "replace" });
}

// --- Инициализация и Listeners ---
ui.filtersForm.addEventListener("submit", (e) => e.preventDefault());
ui.search.addEventListener("input", handleSearchInput);
ui.category.addEventListener("change", handleDiscreteFilterChange);
ui.onlyInStock.addEventListener("change", handleDiscreteFilterChange);
ui.sort.addEventListener("change", handleDiscreteFilterChange);
ui.resetFilters.addEventListener("click", handleResetFilters);
ui.catalogRetry.addEventListener("click", () => loadCatalog({ mode: "replace" }));
ui.loadMore.addEventListener("click", handleLoadMore);
ui.loadMoreRetry.addEventListener("click", handleLoadMore);
ui.apiScenario.addEventListener("change", handleScenarioChange);
window.addEventListener("popstate", handlePopState);

ui.grid.addEventListener("click", handleCatalogClick);
ui.cartList.addEventListener("click", handleCartClick);
ui.promoForm.addEventListener("submit", handlePromoSubmit);
ui.clearCart.addEventListener("click", handleClearCart);

bootstrap();