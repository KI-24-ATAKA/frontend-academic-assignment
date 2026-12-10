export const CART_STORAGE_KEY = "frontend-course.desklab-cart.v1";

const ALLOWED_PROMO_CODES = new Set(["STUDENT10", "SALE20"]);

function createEmptySnapshot() {
  return { items: [], promoCode: null };
}

function normalizeSnapshot(value) {
  if (!value || !Array.isArray(value.items)) {
    return createEmptySnapshot();
  }

  const seenProductIds = new Set();
  const items = value.items.flatMap((item) => {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      seenProductIds.has(productId)
    ) {
      return [];
    }

    seenProductIds.add(productId);
    return [{ productId, quantity }];
  });

  const promoCode = String(value.promoCode ?? "").toUpperCase();

  return {
    items,
    promoCode: ALLOWED_PROMO_CODES.has(promoCode) ? promoCode : null,
  };
}

export function readCartSnapshot() {
  const raw = localStorage.getItem(CART_STORAGE_KEY);

  if (raw === null) {
    return createEmptySnapshot();
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return createEmptySnapshot();
  }

  return normalizeSnapshot(parsed);
}

export function writeCartSnapshot(cart) {
  const snapshot = {
    items: cart.items.map(({ productId, quantity }) => ({ productId, quantity })),
    promoCode: cart.promoCode,
  };

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(snapshot));
}