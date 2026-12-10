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

export async function requestJson(url, { signal } = {}) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const message = await readErrorMessage(response);
    throw new ApiError(message, response.status);
  }
  return response.json();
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
  const url = new URL("/api/products", window.location.origin);

  if (query) url.searchParams.set("query", query);
  if (category && category !== "all") url.searchParams.set("category", category);
  if (onlyInStock) url.searchParams.set("stock", "1");
  if (sort && sort !== "default") url.searchParams.set("sort", sort);

  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));

  if (scenario && scenario !== "normal") url.searchParams.set("scenario", scenario);

  return url;
}

export function getProducts({ signal, ...params } = {}) {
  const url = createProductsUrl(params);
  return requestJson(url, { signal });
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

export function getProductById(productId, { signal } = {}) {
  const url = new URL(`/api/products/${productId}`, window.location.origin);
  return requestJson(url, { signal });
}