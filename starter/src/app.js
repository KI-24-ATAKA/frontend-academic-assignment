import {
  ApiError,
  createProductsUrl,
  getCategories,
  getProductById,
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
  focusRouteHeading,
  readCatalogOptions,
  render,
  renderCategoryOptions,
  syncFilterControls,
  ui,
} from "./render.js";
import {
  matchRoute,
  navigate,
  shouldHandleNavigation,
} from "./router.js";
import { readCartSnapshot, writeCartSnapshot } from "./storage.js";
import {
  DEFAULT_FILTERS,
  readFiltersFromUrl,
  writeFiltersToHistory,
} from "./url-state.js";

let catalogRequestController = null;
let productRequestController = null;
let availableCategories = [...AVAILABLE_CATEGORIES];

let state = {
  route: matchRoute(new URL(window.location.href)),
  catalogReturnUrl: "/catalog",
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
  product: {
    status: "idle",
    productId: null,
    data: null,
    error: null,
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

function updateDocumentTitle() {
  if (state.route.name === "catalog") {
    document.title = "DeskLab SPA — каталог";
    return;
  }

  if (state.route.name === "cart") {
    document.title = "Корзина — DeskLab SPA";
    return;
  }

  if (state.route.name === "product") {
    document.title = state.product.data
      ? `${state.product.data.title} — DeskLab SPA`
      : state.product.status === "not-found"
        ? "Товар не найден — DeskLab SPA"
        : "Товар — DeskLab SPA";
    return;
  }

  document.title = "Страница не найдена — DeskLab SPA";
}

function renderApp() {
  render(state);
  updateDocumentTitle();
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
  renderApp();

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
    renderApp();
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
    renderApp();
  } finally {
    if (catalogRequestController === controller) {
      catalogRequestController = null;
    }
  }
}

async function loadProductDetails(productId) {
  productRequestController?.abort();
  
  const controller = new AbortController();
  productRequestController = controller;

  const requestPath = `/api/products/${productId}`;

  state = {
    ...state,
    product: {
      ...state.product,
      status: "loading",
      productId,
      data: null,
      error: null,
      requestPath,
    },
  };
  renderApp();

  try {
    const product = await getProductById(productId, { signal: controller.signal });

    if (productRequestController !== controller) return;

    state = {
      ...state,
      product: {
        ...state.product,
        status: "success",
        data: product,
      },
    };
    renderApp();
  } catch (error) {
    if (error.name === "AbortError") return;
    if (productRequestController !== controller) return;

    if (error instanceof ApiError && error.status === 404) {
      state = {
        ...state,
        product: {
          ...state.product,
          status: "not-found",
        },
      };
    } else {
      state = {
        ...state,
        product: {
          ...state.product,
          status: "error",
          error: getErrorMessage(error),
        },
      };
    }
    renderApp();
  } finally {
    if (productRequestController === controller) {
      productRequestController = null;
    }
  }
}

const debouncedReloadCatalog = debounce(() => {
  loadCatalog({ mode: "replace" });
}, 350);

function commitFilters(nextFilters, historyMode, { debounced = false } = {}) {
  state = {
    ...state,
    filters: nextFilters,
    catalogReturnUrl: `${window.location.pathname}${window.location.search}`,
  };

  syncFilterControls(state.filters);
  writeFiltersToHistory(state.filters, historyMode);
  state.catalogReturnUrl = `${window.location.pathname}${window.location.search}`;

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

  writeCartSnapshot(state.cart);
  renderApp();
  announce(message);
}

function handleSearchInput() {
  commitFilters(readCatalogOptions(), "replace", { debounced: true });
}

function handleDiscreteFilterChange() {
  commitFilters(readCatalogOptions(), "push");
}

function handleResetFilters() {
  ui.filtersForm.reset();
  commitFilters({ ...DEFAULT_FILTERS }, "push");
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

function handleProductClick() {
  const product = state.product.data;
  if (!product || product.stock === 0) return;
  commitCart(addItem(state.cart, product), `${product.title} добавлен в корзину`);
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
  state = {
    ...state,
    scenario: ui.apiScenario.value,
  };
  loadCatalog({ mode: "replace" });
}

function activateRoute({ focus = false } = {}) {
  const route = matchRoute(new URL(window.location.href));
  
  catalogRequestController?.abort();
  productRequestController?.abort();
  catalogRequestController = null;
  productRequestController = null;

  state = {
    ...state,
    route,
  };

  if (route.name === "catalog") {
    const filters = readFiltersFromUrl(route.url, availableCategories);
    state = {
      ...state,
      filters,
      catalogReturnUrl: `${route.url.pathname}${route.url.search}`,
    };
    syncFilterControls(filters);
    renderApp();
    loadCatalog({ mode: "replace" });
  } else if (route.name === "product") {
    const productId = route.params.productId;
    const fromCatalog = history.state?.fromCatalog || "/catalog";
    state = {
      ...state,
      catalogReturnUrl: fromCatalog,
      product: {
        status: "idle",
        productId,
        data: null,
        error: null,
        requestPath: "",
      },
    };
    renderApp();
    loadProductDetails(productId);
  } else {
    renderApp();
  }

  if (focus) {
    focusRouteHeading(route.name);
  }
}

function handleDocumentClick(event) {
  if (!(event.target instanceof Element)) return;
  
  const anchor = event.target.closest("a[data-link]");
  if (!anchor) return;

  if (!shouldHandleNavigation(event, anchor)) return;

  event.preventDefault();

  const targetUrl = new URL(anchor.href, window.location.href);
  
  let historyState = null;
  if (targetUrl.pathname.startsWith("/catalog/") && state.route.name === "catalog") {
    historyState = { fromCatalog: `${window.location.pathname}${window.location.search}` };
  }

  navigate(targetUrl.href, { state: historyState });
  activateRoute({ focus: true });
}

function handlePopState(event) {
  activateRoute({ focus: true });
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
    renderApp();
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

  renderApp();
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
  renderApp();
  await Promise.all([loadCategories(), restoreCart()]);

  if (window.location.pathname === "/") {
    navigate(`/catalog${window.location.search}`, { replace: true });
  }

  activateRoute();
}

ui.filtersForm.addEventListener("submit", (event) => event.preventDefault());
ui.search.addEventListener("input", handleSearchInput);
ui.category.addEventListener("change", handleDiscreteFilterChange);
ui.onlyInStock.addEventListener("change", handleDiscreteFilterChange);
ui.sort.addEventListener("change", handleDiscreteFilterChange);
ui.resetFilters.addEventListener("click", handleResetFilters);
ui.productAddToCart.addEventListener("click", handleProductClick);
ui.catalogRetry.addEventListener("click", () => loadCatalog({ mode: "replace" }));
ui.productRetry.addEventListener("click", () => {
  if (state.route.name === "product") {
    loadProductDetails(state.route.params.productId);
  }
});
ui.loadMore.addEventListener("click", handleLoadMore);
ui.loadMoreRetry.addEventListener("click", handleLoadMore);
ui.apiScenario.addEventListener("change", handleScenarioChange);
document.addEventListener("click", handleDocumentClick);
window.addEventListener("popstate", handlePopState);

ui.grid.addEventListener("click", handleCatalogClick);
ui.cartList.addEventListener("click", handleCartClick);
ui.promoForm.addEventListener("submit", handlePromoSubmit);
ui.clearCart.addEventListener("click", handleClearCart);

bootstrap();