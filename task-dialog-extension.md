# Дополнительное развитие: подтверждение очистки через `<dialog>`

> Необязательная часть. Сначала должна полностью работать основная корзина.
>
> Расширение выполняется в копии проекта или после сдачи. В задание 3.4 переносится основная версия `handleClearCart()`: в его `index.html` нет `<dialog>`, и версия с `showModal()` там не заработает.

## Какую проблему решает это улучшение

Кнопка **«Очистить корзину»** выполняет разрушительное действие сразу. Пользователь может нажать её случайно и потерять весь собранный комплект.

Требуется добавить нативное модальное окно `<dialog>`, которое попросит подтвердить очистку.

```text
клик «Очистить корзину»
→ открыть modal dialog
→ пользователь выбирает действие
→ отмена: state не изменяется
→ подтверждение: создать пустую корзину и вызвать commitCart()
```

`<dialog>` здесь используется не ради нового тега: он блокирует взаимодействие с остальной страницей, поддерживает закрытие клавишей `Esc` и даёт семантику настоящего модального окна.

## Ожидаемое поведение

1. Если корзина пуста, кнопка по-прежнему disabled и окно не открывается.
2. Если корзина непуста, клик вызывает:

```js
clearCartDialog.showModal();
```

3. В окне отображается понятный вопрос, например:

```text
Очистить корзину?
В корзине 4 товара на сумму 20 484 ₽.
```

4. Кнопка **«Отмена»** и клавиша `Esc` закрывают окно без изменения `state.cart`.
5. Кнопка **«Очистить»** закрывает окно и только после этого очищает корзину.
6. После подтверждения интерфейс, итоговая сумма и кнопки карточек обновляются через уже существующий `render()`.
7. Пользователь получает сообщение `Корзина очищена` через существующий live status.

## Возможная HTML-заготовка

Перед закрывающим `</body>` добавляется:

```html
<dialog
  class="confirmation-dialog"
  id="clear-cart-dialog"
  aria-labelledby="clear-cart-dialog-title"
  aria-describedby="clear-cart-dialog-description"
>
  <form method="dialog">
    <p class="confirmation-dialog__eyebrow">Подтверждение действия</p>
    <h2 id="clear-cart-dialog-title">Очистить корзину?</h2>
    <p id="clear-cart-dialog-description">Все позиции будут удалены.</p>

    <div class="confirmation-dialog__actions">
      <button type="submit" value="cancel">Отмена</button>
      <button type="submit" value="confirm">Очистить</button>
    </div>
  </form>
</dialog>
```

Минимальное оформление можно добавить поверх существующих стилей:

```css
.confirmation-dialog {
  max-width: 32rem;
  border: 0;
  border-radius: 1rem;
  padding: 1.5rem;
}

.confirmation-dialog::backdrop {
  background: rgb(15 23 42 / 55%);
}
```

Форма с `method="dialog"` закрывает окно без отправки HTTP-запроса. Значение нажатой submit-кнопки попадает в:

```js
clearCartDialog.returnValue;
```

## JavaScript-направление

Сначала находятся элементы:

```js
const clearCartDialog = document.querySelector("#clear-cart-dialog");
const clearCartDescription = document.querySelector(
  "#clear-cart-dialog-description",
);
```

`handleClearCart()` изменяется так, чтобы он только подготавливал текст и открывал окно.

Перед открытием сбрасывается результат предыдущего закрытия:

```js
clearCartDialog.returnValue = "";
clearCartDialog.showModal();
```

`returnValue` не очищается сам. Без сброса сценарий «подтвердить очистку → снова наполнить корзину → открыть окно → нажать `Esc`» удалит корзину: в `returnValue` останется `"confirm"` от прошлого раза.

Затем обрабатывается закрытие:

```js
clearCartDialog.addEventListener("close", () => {
  if (clearCartDialog.returnValue !== "confirm") {
    return;
  }

  // Здесь применяется уже знакомый сценарий очистки:
  // nextCart → reset promo form → commitCart(...)
});
```

Перед открытием можно посмотреть текущие вычисляемые данные:

```js
const summary = getCartSummary(state.cart);
console.log("Корзина перед подтверждением:", state.cart);
console.log("Итоги корзины:", summary);
```

Количество и сумма из текста DOM не считываются. Они получаются из `state.cart` через `getCartSummary()`.

## Текст окна: склонение количества

Сумма уже форматируется через `formatMoney()`. С количеством сложнее: слово «товар» меняет форму в зависимости от числа — `1 товар`, `4 товара`, `5 товаров`, `11 товаров`, `21 товар`. Цепочка `if` по последней цифре здесь обычно ошибается на 11–14 и на 111.

Правила склонения для языка уже есть в браузере — `Intl.PluralRules`. Метод `select()` возвращает категорию числа, а не готовое слово:

```js
const pluralRules = new Intl.PluralRules("ru-RU");

pluralRules.select(1); // "one"
pluralRules.select(4); // "few"
pluralRules.select(5); // "many"
pluralRules.select(21); // "one"
```

Формы слова подбираются по категориям:

```js
const productForms = {
  one: "товар",
  few: "товара",
  many: "товаров",
};

function formatProductsCount(count) {
  const form = productForms[pluralRules.select(count)] ?? productForms.many;
  return `${count} ${form}`;
}
```

Категория `other` в русском языке относится к дробным числам; для целого `quantity` она не встречается, `?? productForms.many` оставлен как страховка.

Вторая ловушка — согласование глагола: «будут удалены 4 товара», но «будет удалён 21 товар». Проще выбрать формулировку, в которой склоняется только существительное: «В корзине 4 товара на сумму 20 484 ₽».

В `summary` есть два счётчика: `itemsCount` — число единиц с учётом `quantity`, `uniqueItems` — число позиций. В тексте окна используется один из них, и слово подбирается под него.

Проверить формы можно в Console до подключения к окну:

```js
[1, 2, 5, 11, 21, 104].map(formatProductsCount);
```


## Фокус при разрушительном действии

При `showModal()` браузер сам переносит фокус внутрь окна — на первый доступный элемент. Для разрушительного действия безопаснее, чтобы им была «Отмена»: случайный `Enter` тогда ничего не удалит.

В заготовке «Отмена» уже стоит первой. Это намерение следует сделать явным, чтобы порядок кнопок можно было менять без последствий:

```html
<button type="submit" value="cancel" autofocus>Отмена</button>
```

После закрытия браузер возвращает фокус на кнопку, которая открыла окно. Вручную это делать не нужно — достаточно проверки с клавиатуры.

## Самопроверка

- `showModal()` вызывается только для непустой корзины.
- `Esc` закрывает окно и ничего не удаляет — в том числе после того, как корзина уже была один раз очищена и наполнена заново.
- «Отмена» не меняет `state`.
- «Очистить» удаляет позиции и промокод.
- После очистки кнопка каталога снова показывает «В корзину».
- Итоги пересчитываются через готовый `render()`.
- В обработчике нет ручного удаления старых DOM-элементов корзины.
- Текст окна верно склоняет количество: `1 товар`, `4 товара`, `11 товаров`, `21 товар`.
- После открытия фокус находится на «Отмена», после закрытия — на кнопке «Очистить корзину».

## Ещё дальше: куда движется платформа

Оба пункта — для знакомства. Перед использованием поддержка браузерами проверяется на MDN.

### Закрытие по клику вне окна

Раньше для этого требовался обработчик `click` по backdrop. Теперь достаточно атрибута:

```html
<dialog id="clear-cart-dialog" closedby="any">
```

`closedby="any"` разрешает закрытие по `Esc` и по клику вне окна. `returnValue` при таком закрытии не меняется. Поэтому сброс `returnValue = ""` перед `showModal()` здесь так же обязателен, как и для `Esc`.

### Открытие без JavaScript

Invoker Commands связывают кнопку и окно декларативно:

```html
<button type="button" commandfor="clear-cart-dialog" command="show-modal">
  Очистить корзину
</button>
```

Полезно сравнить это с собственным `handleClearCart()`. Обработчик всё равно остаётся нужен: перед открытием в окно записываются количество и сумма из `state.cart`. Декларативного открытия достаточно только для окна со статичным текстом.

## Точечные ресурсы

- [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [`HTMLDialogElement.showModal()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal)
- [`HTMLDialogElement.returnValue`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/returnValue)
- [Событие `close`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close_event)
- [`::backdrop`](https://developer.mozilla.org/en-US/docs/Web/CSS/::backdrop)
- [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules)
- [`Intl.PluralRules.prototype.select()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules/select)
- [`autofocus`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/autofocus)
- [Атрибут `closedby`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#closedby)
- [Invoker Commands API](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API)
