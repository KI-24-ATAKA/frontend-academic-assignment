export function debounce(callback, delay) {
  // TODO: сохраните timeoutId в замыкании.
  // Каждый новый вызов должен отменять предыдущий setTimeout().
  console.log("Создан debounce с задержкой:", delay);

  return (...args) => callback(...args);
}
