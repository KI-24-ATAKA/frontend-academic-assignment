import { calculateOrder, formatMoney } from "./order.js";

const orderForm = document.querySelector("[data-order-form]");
const resultPanel = document.querySelector("[data-result-panel]");
const idleView = document.querySelector("[data-result-idle]");
const successView = document.querySelector("[data-result-success]");
const errorView = document.querySelector("[data-result-error]");
const subtotalOutput = document.querySelector("[data-subtotal]");
const discountOutput = document.querySelector("[data-discount]");
const deliveryOutput = document.querySelector("[data-delivery]");
const totalOutput = document.querySelector("[data-total]");
const statusMessage = document.querySelector("[data-status]");

/** Показывает одно из трёх состояний панели результата. */
function setResultView(view) {
  resultPanel.dataset.state = view;
  idleView.hidden = view !== "idle";
  successView.hidden = view !== "success";
  errorView.hidden = view !== "error";
}

/**
 * ШАГ 1.
 * Прочитайте данные формы через FormData и верните обычный объект.
 */
function readOrderFromForm(formElement) {
  const formData = new FormData(formElement);
  const order = {};

  for (const [name, value] of formData.entries()) {
    order[name] = value;
  }

  return order;
}

/**
 * ШАГ 2.
 * Заполните готовые элементы результата и покажите success-состояние.
 */
function renderOrder(result) {
  subtotalOutput.textContent = formatMoney(result.subtotal);
  discountOutput.textContent = formatMoney(result.discount);
  deliveryOutput.textContent =
    result.delivery === 0 ? "Бесплатно" : formatMoney(result.delivery);
  totalOutput.textContent = formatMoney(result.total);

  setResultView("success");
  statusMessage.textContent = `Расчёт готов. Итого: ${formatMoney(result.total)}.`;
}

/** Готовый пример функции отображения ошибочного состояния. */
function renderOrderError() {
  setResultView("error");
  statusMessage.textContent =
    "Не удалось рассчитать заказ. Проверьте значения формы.";
}

/**
 * ШАГ 3.
 * Отмените стандартную отправку, прочитайте форму и выполните расчёт.
 */
function handleOrderSubmit(event) {
  event.preventDefault();

  const order = readOrderFromForm(orderForm);
  const result = calculateOrder(order);

  if (result === null) {
    renderOrderError();
  } else {
    renderOrder(result);
  }
}

/** Возвращает панель результата в начальное состояние. */
function handleOrderReset() {
  setResultView("idle");
  statusMessage.textContent = "Форма очищена. Расчёт сброшен.";
}

/**
 * ШАГ 4.
 * Подключите обработчики submit и reset к форме.
 */
orderForm.addEventListener("submit", handleOrderSubmit);
orderForm.addEventListener("reset", handleOrderReset);