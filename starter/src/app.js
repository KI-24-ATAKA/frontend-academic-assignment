import { getAvailableCategories, selectProducts } from "./catalog.js";
import { products } from "./products.js";

const CATEGORY_META = {
  keyboards: { label: "Клавиатуры", icon: "⌨" },
  mice: { label: "Мыши и трекпады", icon: "◉" },
  monitors: { label: "Мониторы", icon: "▣" },
  audio: { label: "Аудио", icon: "◖" },
  cameras: { label: "Камеры", icon: "◎" },
};

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const filtersForm = document.querySelector("#catalog-filters");
const productTemplate = document.querySelector("#product-card-template");

// Основные элементы страницы уже найдены. В этой работе вы будете
// создавать карточки и обновлять содержимое этих элементов.
const ui = {
  search: document.querySelector("#catalog-query"),
  category: document.querySelector("#catalog-category"),
  onlyInStock: document.querySelector("#only-in-stock"),
  sort: document.querySelector("#catalog-sort"),
  resetButton: document.querySelector("#reset-filters"),
  grid: document.querySelector("#catalog-grid"),
  empty: document.querySelector("#empty-state"),
  count: document.querySelector("#summary-count"),
  inStock: document.querySelector("#summary-in-stock"),
  averageRating: document.querySelector("#summary-rating"),
};

function formatMoney(value) {
  return moneyFormatter.format(value);
}

// Эта функция готова: она создаёт option для каждой категории из данных.
function renderCategoryOptions(categories) {
  const options = categories.map((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = CATEGORY_META[category]?.label ?? category;
    return option;
  });

  ui.category.append(...options);
}

// Эта функция готова: она создаёт один элемент списка тегов.
function createTag(tag) {
  const item = document.createElement("li");
  item.className = "product-card__tag";
  item.textContent = tag;
  return item;
}

function readCatalogOptions() {
  // ШАГ 5.
  // Создайте FormData и верните query, category, onlyInStock и sort.
  const formData = new FormData(filtersForm);
  const values = Object.fromEntries(formData);

  return {
    query: values.query ?? "",
    category: values.category ?? "all",
    onlyInStock: formData.has("onlyInStock"),
    sort: values.sort ?? "default",
  };
}

function createProductCard(product) {
  // ШАГ 2.
  const card = productTemplate.content.firstElementChild.cloneNode(true);

  const fields = {
    icon: card.querySelector('[data-field="icon"]'),
    category: card.querySelector('[data-field="category"]'),
    brand: card.querySelector('[data-field="brand"]'),
    title: card.querySelector('[data-field="title"]'),
    tags: card.querySelector('[data-field="tags"]'),
    rating: card.querySelector('[data-field="rating"]'),
    stock: card.querySelector('[data-field="stock"]'),
    price: card.querySelector('[data-field="price"]'),
  };

  // Готовый пример заполнения одного поля.
  fields.title.textContent = product.title;

  // Заполните остальные поля, dataset и список тегов.
  // Во время работы полезно временно выполнить:
  // console.log("Текущий товар:", product);

  card.dataset.productId = String(product.id);
  card.dataset.category = product.category;

  const meta = CATEGORY_META[product.category];

  fields.icon.textContent = meta?.icon ?? "◻";
  fields.category.textContent = meta?.label ?? product.category;
  fields.brand.textContent = product.brand;

  const tagElements = product.tags.map(createTag);
  fields.tags.replaceChildren(...tagElements);

  fields.rating.textContent = String(product.rating);
  fields.price.textContent = formatMoney(product.price);

  if (product.stock > 0) {
    fields.stock.textContent = `В наличии: ${product.stock}`;
    fields.stock.dataset.state = "available";
  } else {
    fields.stock.textContent = "Нет в наличии";
    fields.stock.dataset.state = "empty";
  }

  return card;
}

function renderSummary(summary) {
  // ШАГ 3.
  // Покажите count, inStockCount и averageRating.
  ui.count.textContent = String(summary.count);
  ui.inStock.textContent = String(summary.inStockCount);
  ui.averageRating.textContent =
    summary.averageRating === 0 ? "—" : String(summary.averageRating);
}

function renderCatalog(items) {
  // ШАГ 1.
  // Создайте карточки, замените содержимое grid и переключите empty state.
  if (items.length === 0) {
    ui.grid.replaceChildren();
    ui.grid.hidden = true;
    ui.empty.hidden = false;
    return;
  }

  const cards = items.map(createProductCard);
  ui.grid.replaceChildren(...cards);
  ui.grid.hidden = false;
  ui.empty.hidden = true;
}

// Функция-координатор уже готова. Прочитайте её до начала работы.
function updateCatalog() {
  const options = readCatalogOptions();
  const result = selectProducts(products, options);

  // Раскомментируйте эти строки, чтобы увидеть данные в DevTools:
  // console.log("Параметры каталога:", options);
  // console.log("Результат selectProducts:", result);

  renderSummary(result.summary);
  renderCatalog(result.items);
}

function handleResetFilters() {
  filtersForm.reset();
  updateCatalog();
}

renderCategoryOptions(getAvailableCategories(products));

// Готовая защита от обычной отправки формы при нажатии Enter в поиске.
filtersForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

// ШАГ 4. Подключите input, change и click к updateCatalog()/handleResetFilters().
ui.search.addEventListener("input", updateCatalog);
ui.category.addEventListener("change", updateCatalog);
ui.onlyInStock.addEventListener("change", updateCatalog);
ui.sort.addEventListener("change", updateCatalog);
ui.resetButton.addEventListener("click", handleResetFilters);

// Начальный render. После реализации функций здесь появятся все товары.
updateCatalog();