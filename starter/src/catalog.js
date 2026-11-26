function roundToOneDecimal(value) {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

export function filterProducts(products, filters = {}) {
  const category = filters.category ?? "all";
  const onlyInStock = filters.onlyInStock ?? false;

  return products.filter((product) => {
    const matchesCategory =
      category === "all" || product.category === category;
    const matchesStock = !onlyInStock || product.stock > 0;

    return matchesCategory && matchesStock;
  });
}

export function searchProducts(products, query) {
  const tokens = String(query ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return [...products];
  }

  return products.filter((product) => {
    const searchableText = [product.title, product.brand, ...product.tags]
      .join(" ")
      .toLowerCase();

    return tokens.every((token) => searchableText.includes(token));
  });
}

export function sortProducts(products, sortBy = "default") {
  const comparators = {
    "price-asc": (left, right) =>
      left.price - right.price || left.title.localeCompare(right.title, "ru"),
    "price-desc": (left, right) =>
      right.price - left.price || left.title.localeCompare(right.title, "ru"),
    "rating-desc": (left, right) =>
      right.rating - left.rating || left.title.localeCompare(right.title, "ru"),
    "title-asc": (left, right) =>
      left.title.localeCompare(right.title, "ru"),
  };

  const comparator = Object.hasOwn(comparators, sortBy)
    ? comparators[sortBy]
    : null;

  return comparator ? products.toSorted(comparator) : [...products];
}

export function getAvailableCategories(products) {
  return [...new Set(products.map((product) => product.category))].toSorted(
    (left, right) => left.localeCompare(right, "en"),
  );
}

export function getProductsSummary(products) {
  if (products.length === 0) {
    return {
      count: 0,
      inStockCount: 0,
      totalPrice: 0,
      averageRating: 0,
    };
  }

  const totals = products.reduce(
    (summary, product) => ({
      totalPrice: summary.totalPrice + product.price,
      totalRating: summary.totalRating + product.rating,
      inStockCount: summary.inStockCount + (product.stock > 0 ? 1 : 0),
    }),
    {
      totalPrice: 0,
      totalRating: 0,
      inStockCount: 0,
    },
  );

  return {
    count: products.length,
    inStockCount: totals.inStockCount,
    totalPrice: totals.totalPrice,
    averageRating: roundToOneDecimal(totals.totalRating / products.length),
  };
}

export function selectProducts(products, options = {}) {
  const filteredProducts = filterProducts(products, {
    category: options.category,
    onlyInStock: options.onlyInStock,
  });
  const searchedProducts = searchProducts(filteredProducts, options.query);
  const items = sortProducts(searchedProducts, options.sort);

  return {
    items,
    summary: getProductsSummary(items),
  };
}
