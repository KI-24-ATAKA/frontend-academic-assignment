export const CART_STORAGE_KEY = "frontend-course.desklab-cart.v1";

const ALLOWED_PROMO_CODES = new Set(["STUDENT10", "SALE20"]);

function createEmptySnapshot() {
  return {
    items: [],
    promoCode: null,
  };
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

// ПЕРЕНОС из 3.4: readCartFromStorage() → новое имя readCartSnapshot() (TASK.md, шаг 0).
export function readCartSnapshot() {
  throw new Error("Перенесите readCartFromStorage() из задания 3.4");
}

// ПЕРЕНОС из 3.4: writeCartToStorage() → новое имя writeCartSnapshot().
export function writeCartSnapshot(cart) {
  throw new Error("Перенесите writeCartToStorage() из задания 3.4");
}
