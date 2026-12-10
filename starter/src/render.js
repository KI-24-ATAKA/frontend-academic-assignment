import { CATEGORY_META } from "./catalog-meta.js";
import { getCartSummary } from "./cart.js";

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const filtersForm = document.querySelector("#catalog-filters");
const productTemplate = document.querySelector("#product-card-template");
const cartItemTemplate = document.querySelector("#cart-item-template");

export const ui = {
  screens: {
    catalog: document.querySelector('#screen-catalog'),
    product: document.querySelector('#screen-product'),
    cart: document.querySelector('#screen-cart'),
    'not-found': document.querySelector('#screen-not-found'),
  },
  routeHeadings: {
    catalog: document.querySelector('#catalog-route-heading'),
    product: document.querySelector('#product-route-heading'),
    cart: document.querySelector('#cart-route-heading'),
    'not-found': document.querySelector('#not-found-route-heading'),
  },
  routeLinks: [...document.querySelectorAll('[data-route-link]')],
  currentRoute: document.querySelector('#current-route'),
  filtersForm,
  promoForm: document.querySelector("#promo-form"),
  search: document.querySelector("#catalog-query"),
  category: document.querySelector("#catalog-category"),
  onlyInStock: document.querySelector("#only-in-stock"),
  sort: document.querySelector("#catalog-sort"),
  resetFilters: document.querySelector("#reset-filters"),
  requestPath: document.querySelector("#request-path"),
  networkStatus: document.querySelector("#network-status"),
  loadedStatus: document.querySelector("#loaded-status"),
  catalogRuntime: document.querySelector("#catalog-runtime"),
  catalogIdle: document.querySelector("#catalog-idle"),
  catalogLoading: document.querySelector("#catalog-loading"),
  catalogError: document.querySelector("#catalog-error"),
  catalogErrorMessage: document.querySelector("#catalog-error-message"),
  catalogRetry: document.querySelector("#catalog-retry"),
  catalogEmpty: document.querySelector("#empty-state"),
  grid: document.querySelector("#catalog-grid"),
  catalogCount: document.querySelector("#summary-count"),
  catalogLoaded: document.querySelector("#summary-loaded"),
  catalogRating: document.querySelector("#summary-rating"),
  paginationPanel: document.querySelector("#pagination-panel"),
  paginationCaption: document.querySelector("#pagination-caption"),
  loadMore: document.querySelector("#load-more"),
  loadMoreLabel: document.querySelector('#load-more [data-field="label"]'),
  loadMoreSpinner: document.querySelector('#load-more [data-field="spinner"]'),
  loadMoreError: document.querySelector("#load-more-error"),
  loadMoreErrorMessage: document.querySelector("#load-more-error-message"),
  loadMoreRetry: document.querySelector("#load-more-retry"),
  headerCartCount: document.querySelector("#header-cart-count"),
  cartItemsCount: document.querySelector("#cart-items-count"),
  cartRestoreStatus: document.querySelector("#cart-restore-status"),
  cartList: document.querySelector("#cart-list"),
  cartEmpty: document.querySelector("#cart-empty"),
  cartSubtotal: document.querySelector("#cart-subtotal"),
  cartDiscountRow: document.querySelector("#cart-discount-row"),
  cartDiscount: document.querySelector("#cart-discount"),
  cartTotal: document.querySelector("#cart-total"),
  promoCurrent: document.querySelector("#promo-current"),
  promoMessage: document.querySelector("#promo-message"),
  clearCart: document.querySelector("#clear-cart"),
  apiScenario: document.querySelector("#api-scenario"),
  productRuntime: document.querySelector('#product-runtime'),
  productLoading: document.querySelector('#product-loading'),
  productError: document.querySelector('#product-error'),
  productErrorMessage: document.querySelector('#product-error-message'),
  productRetry: document.querySelector('#product-retry'),
  productNotFound: document.querySelector('#product-not-found'),
  productContent: document.querySelector('#product-content'),
  productBackLink: document.querySelector('#product-back-link'),
  productVisual: document.querySelector('[data-field="product-visual"]'),
  productIcon: document.querySelector('[data-field="product-icon"]'),
  productBrand: document.querySelector('[data-field="product-brand"]'),
  productCategory: document.querySelector('[data-field="product-category"]'),
  productTitle: document.querySelector('[data-field="product-title"]'),
  productDescription: document.querySelector('[data-field="product-description"]'),
  productTags: document.querySelector('[data-field="product-tags"]'),
  productRating: document.querySelector('[data-field="product-rating"]'),
  productStock: document.querySelector('[data-field="product-stock"]'),
  productRequestPath: document.querySelector('#product-request-path'),
  productPrice: document.querySelector('[data-field="product-price"]'),
  productAddToCart: document.querySelector('#product-add-to-cart'),
  productCartLabel: document.querySelector('[data-field="product-cart-label"]'),
  liveStatus: document.querySelector("#live-status"),
};

function formatMoney(value) {
  return moneyFormatter.format(value);
}

export function renderCategoryOptions(categories) {
  const previousValue = ui.category.value;
  const dynamicOptions = categories.map((category) => {
    const option = document.createElement("option");
    option.value = category.value;
    option.textContent = `${category.label} · ${category.count}`;
    return option;
  });

  ui.category.replaceChildren(
    Object.assign(document.createElement("option"), {
      value: "all",
      textContent: "Все категории",
    }),
    ...dynamicOptions,
  );

  ui.category.value = categories.some((c) => c.value === previousValue)
    ? previousValue
    : "all";
}

export function readCatalogOptions() {
  return {
    query: ui.search.value.trim(),
    category: ui.category.value,
    onlyInStock: ui.onlyInStock.checked,
    sort: ui.sort.value,
  };
}

export function syncFilterControls(filters) {
  ui.search.value = filters.query;
  ui.category.value = filters.category;
  ui.onlyInStock.checked = filters.onlyInStock;
  ui.sort.value = filters.sort;
}

function createTag(tag) {
  const item = document.createElement("li");
  item.className = "product-card__tag";
  item.textContent = tag;
  return item;
}

function createProductCard(product, cart) {
  const card = productTemplate.content.firstElementChild.cloneNode(true);

  const fields = {
    visual: card.querySelector('[data-field="visual"]'),
    icon: card.querySelector('[data-field="icon"]'),
    brand: card.querySelector('[data-field="brand"]'),
    category: card.querySelector('[data-field="category"]'),
    title: card.querySelector('[data-field="title"]'),
    description: card.querySelector('[data-field="description"]'),
    tags: card.querySelector('[data-field="tags"]'),
    rating: card.querySelector('[data-field="rating"]'),
    stock: card.querySelector('[data-field="stock"]'),
    price: card.querySelector('[data-field="price"]'),
    detailsLink: card.querySelector('[data-field="details-link"]'),
    detailsButton: card.querySelector('[data-field="details-button"]'),
    addButton: card.querySelector('[data-action="add-to-cart"]'),
    cartLabel: card.querySelector('[data-field="cart-label"]'),
  };

  card.dataset.productId = product.id;

  const detailsUrl = `/catalog/${product.id}`;

  fields.visual.dataset.accent = product.accent;
  fields.icon.textContent = CATEGORY_META[product.category]?.icon ?? "•";
  fields.brand.textContent = product.brand;
  fields.category.textContent =
    CATEGORY_META[product.category]?.label ?? product.category;
  
  if (fields.title) fields.title.textContent = product.title;
  if (fields.detailsLink) {
    fields.detailsLink.textContent = product.title;
    fields.detailsLink.href = detailsUrl;
  }
  if (fields.detailsButton) {
    fields.detailsButton.href = detailsUrl;
    fields.detailsButton.setAttribute("aria-label", `Подробнее: ${product.title}`);
  }

  fields.description.textContent = product.description;
  fields.tags.replaceChildren(...product.tags.map(createTag));
  fields.rating.textContent = product.rating.toFixed(1);
  fields.stock.textContent =
    product.stock > 0 ? `В наличии: ${product.stock}` : "Нет в наличии";
  fields.stock.dataset.state = product.stock > 0 ? "available" : "empty";
  fields.price.textContent = formatMoney(product.price);

  const cartItem = cart.items.find((item) => item.productId === product.id);
  const reachedLimit = cartItem?.quantity >= product.stock;

  fields.addButton.disabled = product.stock === 0 || reachedLimit;
  fields.addButton.dataset.state = cartItem ? "added" : "default";
  fields.cartLabel.textContent = reachedLimit
    ? `Максимум: ${product.stock}`
    : cartItem
      ? `В корзине: ${cartItem.quantity}`
      : "В корзину";
  fields.addButton.setAttribute(
    "aria-label",
    reachedLimit
      ? `${product.title}: достигнуто доступное количество ${product.stock}`
      : cartItem
        ? `${product.title}: в корзине ${cartItem.quantity}`
        : `Добавить ${product.title} в корзину`,
  );

  return card;
}

function createCartItem(cartItem) {
  const element = cartItemTemplate.content.firstElementChild.cloneNode(true);

  element.dataset.productId = cartItem.productId;

  const fields = {
    title: element.querySelector('[data-field="title"]'),
    unitPrice: element.querySelector('[data-field="unit-price"]'),
    quantity: element.querySelector('[data-field="quantity"]'),
    lineTotal: element.querySelector('[data-field="line-total"]'),
    decreaseButton: element.querySelector('[data-field="decrease-button"]'),
    increaseButton: element.querySelector('[data-field="increase-button"]'),
    removeLabel: element.querySelector('[data-field="remove-label"]'),
  };

  fields.title.textContent = cartItem.title;
  fields.unitPrice.textContent = `${formatMoney(cartItem.price)} / шт.`;
  fields.quantity.textContent = cartItem.quantity;
  fields.lineTotal.textContent = formatMoney(cartItem.price * cartItem.quantity);

  fields.decreaseButton.setAttribute(
    "aria-label",
    `Уменьшить количество: ${cartItem.title}`,
  );
  fields.increaseButton.setAttribute(
    "aria-label",
    `Увеличить количество: ${cartItem.title}`,
  );
  fields.increaseButton.disabled = cartItem.quantity >= cartItem.stock;
  fields.removeLabel.textContent = `Удалить товар: ${cartItem.title}`;

  return element;
}

function renderRoute(route) {
  Object.entries(ui.screens).forEach(([name, screen]) => {
    screen.hidden = name !== route.name;
  });

  const routeLabel = `${route.url.pathname}${route.url.search}`;
  ui.currentRoute.textContent = routeLabel;
  ui.currentRoute.title = routeLabel;

  ui.routeLinks.forEach((link) => {
    const linkRoute = link.dataset.routeLink;
    const isCurrent =
      linkRoute === route.name ||
      (linkRoute === 'catalog' && route.name === 'product');

    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function renderNetwork(catalog) {
  ui.requestPath.textContent = catalog.requestPath || "ещё не выполнялся";
  ui.requestPath.title = catalog.requestPath;

  if (catalog.status === "loading") {
    ui.networkStatus.textContent = "загрузка первой страницы";
  } else if (catalog.isLoadingMore) {
    ui.networkStatus.textContent = "загрузка следующей страницы";
  } else if (catalog.status === "error") {
    ui.networkStatus.textContent = "ошибка запроса";
  } else if (catalog.status === "empty") {
    ui.networkStatus.textContent = "успешно · пустой результат";
  } else if (catalog.status === "success") {
    ui.networkStatus.textContent = "успешно";
  } else {
    ui.networkStatus.textContent = "ожидание";
  }

  ui.loadedStatus.textContent = `${catalog.items.length} из ${catalog.totalItems}`;
}

function renderCatalog(items, cart) {
  const cards = items.map((product) => createProductCard(product, cart));
  ui.grid.replaceChildren(...cards);
}

function renderCatalogView(catalog, cart) {
  const isIdle = catalog.status === "idle";
  const isLoading = catalog.status === "loading";
  const isError = catalog.status === "error";
  const isEmpty = catalog.status === "empty";
  const isSuccess = catalog.status === "success";

  ui.catalogRuntime.setAttribute(
    "aria-busy",
    String(isLoading || catalog.isLoadingMore),
  );
  ui.catalogIdle.hidden = !isIdle;
  ui.catalogLoading.hidden = !isLoading;
  ui.catalogError.hidden = !isError;
  ui.catalogEmpty.hidden = !isEmpty;
  ui.grid.hidden = !isSuccess;

  if (isError) {
    ui.catalogErrorMessage.textContent = catalog.error;
  }

  if (isSuccess) {
    renderCatalog(catalog.items, cart);
  } else if (!catalog.isLoadingMore) {
    ui.grid.replaceChildren();
  }

  const hasCatalogData = isSuccess && catalog.totalItems > 0;
  ui.paginationPanel.hidden = !hasCatalogData;

  if (hasCatalogData) {
    ui.paginationCaption.textContent = catalog.hasNextPage
      ? `Загружено ${catalog.items.length} из ${catalog.totalItems}. Страница ${catalog.page} из ${catalog.totalPages}.`
      : `Все ${catalog.totalItems} товаров загружены.`;
    ui.loadMore.hidden = !catalog.hasNextPage;
    ui.loadMore.disabled = catalog.isLoadingMore;
    ui.loadMoreLabel.textContent = catalog.isLoadingMore
      ? "Загружаем…"
      : "Загрузить ещё";
    ui.loadMoreSpinner.hidden = !catalog.isLoadingMore;
  }

  ui.loadMoreError.hidden = !catalog.loadMoreError;
  ui.loadMoreErrorMessage.textContent =
    catalog.loadMoreError ?? "Следующую страницу загрузить не удалось.";

  if (catalog.summary) {
    ui.catalogCount.textContent = String(catalog.summary.count);
    ui.catalogLoaded.textContent = String(catalog.items.length);
    ui.catalogRating.textContent =
      catalog.summary.averageRating === 0
        ? "—"
        : catalog.summary.averageRating.toFixed(1);
  } else {
    ui.catalogCount.textContent = "—";
    ui.catalogLoaded.textContent = "—";
    ui.catalogRating.textContent = "—";
  }
}

function renderProduct(productState, cart, catalogReturnUrl) {
  const isLoading = productState.status === 'loading';
  const isError = productState.status === 'error';
  const isNotFound = productState.status === 'not-found';
  const isSuccess = productState.status === 'success';

  ui.productRuntime.setAttribute('aria-busy', String(isLoading));
  ui.productLoading.hidden = !isLoading;
  ui.productError.hidden = !isError;
  ui.productNotFound.hidden = !isNotFound;
  ui.productContent.hidden = !isSuccess;
  ui.productBackLink.href = catalogReturnUrl || '/catalog';

  if (isError) {
    ui.productErrorMessage.textContent = productState.error;
  }

  if (!isSuccess || !productState.data) {
    return;
  }

  const product = productState.data;
  const cartItem = cart.items.find((item) => item.productId === product.id);
  const categoryMeta = CATEGORY_META[product.category] ?? {
    label: product.category,
    icon: '•',
  };

  ui.productVisual.dataset.accent = product.accent;
  ui.productIcon.textContent = categoryMeta.icon;
  ui.productBrand.textContent = product.brand;
  ui.productCategory.textContent = categoryMeta.label;
  ui.productTitle.textContent = product.title;
  ui.productDescription.textContent = product.description;
  ui.productTags.replaceChildren(...product.tags.map(createTag));
  ui.productRating.textContent = product.rating.toFixed(1);
  ui.productPrice.textContent = formatMoney(product.price);
  ui.productRequestPath.textContent = productState.requestPath;

  if (product.stock > 0) {
    ui.productStock.textContent = `В наличии: ${product.stock}`;
  } else {
    ui.productStock.textContent = 'Нет в наличии';
  }

  const reachedLimit = cartItem?.quantity >= product.stock;
  ui.productAddToCart.disabled = product.stock === 0 || reachedLimit;
  ui.productAddToCart.dataset.state = cartItem ? 'added' : 'default';
  ui.productCartLabel.textContent = reachedLimit
    ? `Максимум: ${product.stock}`
    : cartItem
      ? `В корзине: ${cartItem.quantity}`
      : 'Добавить в корзину';
}

function renderCart(cart) {
  const summary = getCartSummary(cart);
  const items = cart.items.map(createCartItem);

  ui.cartList.replaceChildren(...items);

  ui.cartEmpty.hidden = cart.items.length > 0;
  ui.cartList.hidden = cart.items.length === 0;

  ui.headerCartCount.textContent = summary.itemsCount;
  ui.cartItemsCount.textContent = summary.itemsCount;

  ui.cartSubtotal.textContent = formatMoney(summary.subtotal);
  ui.cartDiscount.textContent = `−${formatMoney(summary.discount)}`;
  ui.cartDiscountRow.hidden = summary.discount === 0;
  ui.cartTotal.textContent = formatMoney(summary.total);

  ui.clearCart.disabled = cart.items.length === 0;

  if (cart.promoCode) {
    ui.promoCurrent.textContent = `Применён промокод: ${cart.promoCode}`;
  } else {
    ui.promoCurrent.textContent = "Доступны STUDENT10 и SALE20";
  }
}

function renderCartStatus(cartStatus) {
  if (cartStatus === "loading") {
    ui.cartRestoreStatus.hidden = false;
    ui.cartRestoreStatus.textContent = "Восстанавливаем сохранённые товары…";
  } else if (cartStatus === "error") {
    ui.cartRestoreStatus.hidden = false;
    ui.cartRestoreStatus.textContent =
      "Сохранённую корзину восстановить не удалось. Начата новая.";
  } else {
    ui.cartRestoreStatus.hidden = true;
  }
}

export function render(state) {
  renderRoute(state.route);
  renderNetwork(state.catalog);
  renderCatalogView(state.catalog, state.cart);
  renderProduct(state.product, state.cart, state.catalogReturnUrl);
  renderCart(state.cart);
  renderCartStatus(state.cartStatus);
}

export function focusRouteHeading(routeName) {
  const heading = ui.routeHeadings[routeName];

  if (!heading) {
    return;
  }

  requestAnimationFrame(() => {
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  });
}

export function announce(message) {
  ui.liveStatus.textContent = "";
  requestAnimationFrame(() => {
    ui.liveStatus.textContent = message;
  });
}