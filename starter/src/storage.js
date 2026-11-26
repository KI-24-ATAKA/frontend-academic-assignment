export const CART_STORAGE_KEY = "frontend-course.desklab-cart.v1";

const ALLOWED_PROMO_CODES = new Set(["STUDENT10", "SALE20"]);

function cloneCart(cart) {
  return {
    items: cart.items.map((item) => ({ ...item })),
    promoCode: cart.promoCode,
  };
}

function normalizeStoredCart(value, products, fallbackCart) {
  if (!value || !Array.isArray(value.items)) {
    return cloneCart(fallbackCart);
  }

  const seenProductIds = new Set();
  const items = value.items.flatMap((storedItem) => {
    const productId = Number(storedItem?.productId);
    const quantity = Number(storedItem?.quantity);
    const product = products.find((item) => item.id === productId);

    if (
      !product ||
      product.stock <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      seenProductIds.has(productId)
    ) {
      return [];
    }

    seenProductIds.add(productId);

    return [
      {
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: Math.min(quantity, product.stock),
      },
    ];
  });

  const normalizedPromoCode = String(value.promoCode ?? "").toUpperCase();

  return {
    items,
    promoCode: ALLOWED_PROMO_CODES.has(normalizedPromoCode)
      ? normalizedPromoCode
      : null,
  };
}

export function readCartFromStorage(fallbackCart, products) {
  // TODO: прочитайте CART_STORAGE_KEY, выполните JSON.parse() в try/catch
  // и передайте результат в normalizeStoredCart().
  const raw = localStorage.getItem(CART_STORAGE_KEY);

  if (raw === null) {
    return cloneCart(fallbackCart);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return cloneCart(fallbackCart);
  }

  return normalizeStoredCart(parsed, products, fallbackCart);
}

export function writeCartToStorage(cart) {
  // TODO: создайте небольшой snapshot только из productId, quantity
  // и promoCode, затем преобразуйте его в JSON и сохраните.
  const snapshot = {
    items: cart.items.map(({ productId, quantity }) => ({
      productId,
      quantity,
    })),
    promoCode: cart.promoCode,
  };

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(snapshot));
}
