const PROMO_DISCOUNTS = {
  STUDENT10: 0.1,
  SALE20: 0.2,
};

const DELIVERY_PRICE = 300;
const FREE_DELIVERY_FROM = 3000;

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value) {
  return moneyFormatter.format(value);
}

export function calculateSubtotal(price, quantity) {
  const numericPrice = Number(price);
  const numericQuantity = Number(quantity);

  const priceIsValid = Number.isFinite(numericPrice) && numericPrice > 0;
  const quantityIsValid =
    Number.isInteger(numericQuantity) && numericQuantity > 0;

  if (!priceIsValid || !quantityIsValid) {
    return null;
  }

  return roundMoney(numericPrice * numericQuantity);
}

export function calculateDiscount(subtotal, promoCode) {
  const normalizedPromoCode = String(promoCode ?? "")
    .trim()
    .toUpperCase();

  const discountRate = Object.hasOwn(
    PROMO_DISCOUNTS,
    normalizedPromoCode,
  )
    ? PROMO_DISCOUNTS[normalizedPromoCode]
    : 0;

  return roundMoney(subtotal * discountRate);
}

export function calculateDelivery(amountAfterDiscount, deliveryType) {
  const normalizedDeliveryType = String(deliveryType ?? "")
    .trim()
    .toLowerCase();

  if (normalizedDeliveryType === "pickup") {
    return 0;
  }

  if (normalizedDeliveryType === "courier") {
    return amountAfterDiscount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_PRICE;
  }

  return null;
}

export function calculateOrder(order) {
  const subtotal = calculateSubtotal(order?.price, order?.quantity);

  if (subtotal === null) {
    return null;
  }

  const discount = calculateDiscount(subtotal, order?.promoCode);
  const amountAfterDiscount = roundMoney(subtotal - discount);
  const delivery = calculateDelivery(
    amountAfterDiscount,
    order?.deliveryType,
  );

  if (delivery === null) {
    return null;
  }

  return {
    subtotal,
    discount,
    delivery,
    total: roundMoney(amountAfterDiscount + delivery),
  };
}
