const PROMO_DISCOUNTS = {
  STUDENT10: 0.1,
  SALE20: 0.2,
};

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function addItem(cart, product) {
  const existingItem = cart.items.find(
    (item) => item.productId === product.id,
  );

  const items = existingItem
    ? cart.items.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
    : [
        ...cart.items,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          quantity: 1,
        },
      ];

  return {
    ...cart,
    items,
  };
}

export function changeQuantity(cart, productId, quantity) {
  if (quantity === 0) {
    return removeItem(cart, productId);
  }

  return {
    ...cart,
    items: cart.items.map((item) =>
      item.productId === productId ? { ...item, quantity } : item,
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
  const nextPromoCode = Object.hasOwn(
    PROMO_DISCOUNTS,
    normalizedPromoCode,
  )
    ? normalizedPromoCode
    : null;

  return {
    ...cart,
    promoCode: nextPromoCode,
  };
}

export function getCartSummary(cart) {
  const totals = cart.items.reduce(
    (summary, item) => ({
      itemsCount: summary.itemsCount + item.quantity,
      subtotal: summary.subtotal + item.price * item.quantity,
    }),
    {
      itemsCount: 0,
      subtotal: 0,
    },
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
