export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(response) {
  try {
    const payload = await response.json();
    return payload.message ?? `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
}

// ПЕРЕНОС из 3.5: requestJson() — без изменений.
export async function requestJson(url, { signal } = {}) {
  throw new Error("Перенесите requestJson() из задания 3.5");
}

export function createProductsUrl({
  query = "",
  category = "all",
  onlyInStock = false,
  sort = "default",
  page = 1,
  limit = 6,
  scenario = "normal",
} = {}) {
  // TODO: создайте URL /api/products и запишите непустые параметры
  // через url.searchParams. page и limit должны передаваться всегда.
  console.log("Параметры запроса каталога:", {
    query,
    category,
    onlyInStock,
    sort,
    page,
    limit,
    scenario,
  });

  return new URL("/api/products", window.location.origin);
}

export function getProducts({ signal, ...params } = {}) {
  // TODO: получите URL через createProductsUrl() и передайте его
  // в перенесённую requestJson(). Не забудьте AbortSignal.
  console.log("getProducts() получил:", params, signal);

  return Promise.resolve({
    items: [],
    summary: {
      count: 0,
      inStockCount: 0,
      averageRating: 0,
      minPrice: 0,
      maxPrice: 0,
    },
    pagination: {
      page: 1,
      limit: params.limit ?? 6,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
    },
  });
}

export function getCategories({ signal } = {}) {
  const url = new URL("/api/categories", window.location.origin);
  return requestJson(url, { signal });
}

export function getProductsByIds(ids, { signal } = {}) {
  if (ids.length === 0) {
    return Promise.resolve({ items: [] });
  }

  const url = new URL("/api/products/lookup", window.location.origin);
  url.searchParams.set("ids", ids.join(","));

  return requestJson(url, { signal });
}
