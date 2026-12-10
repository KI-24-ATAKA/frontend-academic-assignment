const PROMO_DISCOUNTS = {
  STUDENT10: 0.1,
  SALE20: 0.2,
};

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function hydrateCart(snapshot, products) {
  const productsById = new Map(products.map((product) => [product.id, product]));

  const items = snapshot.items.flatMap((storedItem) => {
    const product = productsById.get(storedItem.productId);

    if (!product || product.stock <= 0) {
      return [];
    }

    return [
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        stock: product.stock,
        quantity: Math.min(storedItem.quantity, product.stock),
      },
    ];
  });

  return {
    items,
    promoCode: Object.hasOwn(PROMO_DISCOUNTS, snapshot.promoCode)
      ? snapshot.promoCode
      : null,
  };
}

export function addItem(cart, product) {
  const existingItem = cart.items.find((item) => item.productId === product.id);

  if (existingItem) {
    return changeQuantity(
      cart,
      product.id,
      Math.min(existingItem.quantity + 1, product.stock),
    );
  }

  if (product.stock <= 0) {
    return cart;
  }

  return {
    ...cart,
    items: [
      ...cart.items,
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        stock: product.stock,
        quantity: 1,
      },
    ],
  };
}

export function changeQuantity(cart, productId, quantity) {
  if (quantity <= 0) {
    return removeItem(cart, productId);
  }

  return {
    ...cart,
    items: cart.items.map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.min(quantity, item.stock) }
        : item,
    ),
  };
}

export function removeItem(cart, productId) {
  return {
    ...cart,
    items: cart.items.filter((item) => item.productId !== productId),
  };
}

export function applyPromoCode(cart, promoCode) {
  const normalizedPromoCode = String(promoCode ?? "")
    .trim()
    .toUpperCase();

  return {
    ...cart,
    promoCode: Object.hasOwn(PROMO_DISCOUNTS, normalizedPromoCode)
      ? normalizedPromoCode
      : null,
  };
}

export function getCartSummary(cart) {
  const totals = cart.items.reduce(
    (summary, item) => ({
      itemsCount: summary.itemsCount + item.quantity,
      subtotal: summary.subtotal + item.price * item.quantity,
    }),
    { itemsCount: 0, subtotal: 0 },
  );

  const discountRate = Object.hasOwn(PROMO_DISCOUNTS, cart.promoCode)
    ? PROMO_DISCOUNTS[cart.promoCode]
    : 0;
  const subtotal = roundMoney(totals.subtotal);
  const discount = roundMoney(subtotal * discountRate);

  return {
    uniqueItems: cart.items.length,
    itemsCount: totals.itemsCount,
    subtotal,
    discount,
    total: roundMoney(subtotal - discount),
  };
}
