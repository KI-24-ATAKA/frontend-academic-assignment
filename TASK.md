# Задание 3.7. DeskLab SPA: каталог, товар и корзина

## Что предстоит сделать

Удалённый каталог из предыдущей работы требуется превратить в небольшое **single-page application**.

Приложение состоит из трёх основных экранов:

```text
/catalog             каталог товаров
/catalog/:productId  карточка конкретного товара
/cart                корзина
```

Для неизвестного адреса должен отображаться экран **Not Found**.

После выполнения задания:

1. внутренние переходы будут менять URL без полной перезагрузки документа;
2. кнопки Back и Forward будут восстанавливать соответствующий экран;
3. прямое открытие `/catalog/3` или `/cart` будет работать после перезагрузки;
4. фильтры каталога продолжат храниться в query string;
5. карточка товара будет получать данные отдельным HTTP-запросом;
6. ненужный запрос товара будет отменяться при смене маршрута;
7. корзина продолжит храниться в state и `localStorage`;
8. заголовок вкладки и фокус будут соответствовать текущему экрану.

Визуальные ориентиры находятся в папке:

```text
preview/
```

Изменению подлежат только:

```text
src/router.js
src/app.js — функции:
  loadProductDetails()
  activateRoute()
  handleDocumentClick()
  handlePopState()
```

До этого выполняется этап 0: перенос собственного кода из задания 3.6 в места с комментарием `// ПЕРЕНОС`. Остальной код уже готов и является частью starter.

---

# Пользовательские сценарии

## Переход из каталога к товару

```text
пользователь находится на /catalog?query=wireless
→ нажимает «Подробнее»
→ event handler отменяет обычный переход
→ history.pushState() записывает /catalog/3
→ router распознаёт product route
→ API получает товар 3
→ экран товара отображается без перезагрузки index.html
```

## Возврат кнопкой Back

```text
/catalog?query=wireless
→ /catalog/3
→ Back
→ popstate
→ URL снова /catalog?query=wireless
→ приложение читает фильтры из URL
→ загружает каталог
```

## Прямое открытие маршрута

```text
пользователь вставляет /catalog/3 в адресную строку
→ сервер возвращает тот же index.html
→ JavaScript читает pathname
→ router определяет product route
→ приложение загружает товар 3
```

## Переход в корзину

```text
каталог или карточка товара
→ /cart
→ отображается отдельный экран корзины
→ state и localStorage не теряются
```

---

# Маршруты

| URL          | `route.name` | Параметры                | Экран                                       |
| ------------ | ------------ | ------------------------ | ------------------------------------------- |
| `/`          | `catalog`    | —                        | каталог; затем URL заменяется на `/catalog` |
| `/catalog`   | `catalog`    | query string с фильтрами | каталог                                     |
| `/catalog/3` | `product`    | `{ productId: 3 }`       | карточка товара                             |
| `/cart`      | `cart`       | —                        | корзина                                     |
| `/unknown`   | `not-found`  | —                        | 404                                         |

Маршрут — это обычный объект:

```js
{
  name: "product",
  params: {
    productId: 3
  },
  url: new URL("http://127.0.0.1:4173/catalog/3")
}
```

Универсальную router-библиотеку создавать не следует. Для этой работы достаточно трёх маршрутов и понятного сопоставления `pathname`.

---

# Перед началом: сначала изучается готовая система

В этой работе поддержка уже заметно ниже. Начинать с копирования случайного router-кода из AI-ответа не следует.

Сначала требуется:

1. запустить starter: до выполнения этапа 0 в Console находятся сообщения `Перенесите …` — это ожидаемо;
2. открыть DevTools → **Console** и **Network**;
3. открыть `/catalog`;
4. прочитать файлы в порядке:

```text
src/router.js
→ src/app.js
→ src/render.js
→ src/api.js
→ server.mjs
```

5. найти в `app.js`:
   - объект `state`;
   - `state.route`;
   - `state.product`;
   - `catalogRequestController`;
   - `productRequestController`;
   - место для переноса `loadCatalog()`;
   - `renderApp()`;
   - `bootstrap()`;
6. найти в `render.js` четыре экрана и функцию `focusRouteHeading()`;
7. найти в `server.mjs` SPA fallback для URL без расширения файла;
8. проследить отдельно два потока:

```text
URL → matchRoute() → state.route → render()
```

```text
productId → getProductById() → state.product → render()
```

## Запуск

В папке `starter`:

```bash
npm start
```

В браузере открывается адрес:

```text
http://127.0.0.1:4173/catalog
```

Внешние npm-пакеты не требуются.

---

# Что уже готово

```text
index.html          четыре подготовленных screen-контейнера
css/base.css        полное адаптивное оформление
server.mjs          API + возврат index.html для прямых SPA-маршрутов
src/api.js          getProductById() и места для переноса catalog API
src/cart.js         чистые функции корзины
src/storage.js      нормализация snapshot и места для переноса I/O
src/url-state.js    константы и места для переноса URL-функций
src/debounce.js     место для переноса debounce()
src/render.js       route/state → DOM, управление фокусом и места для переноса
src/router.js       пример маршрута каталога и TODO
src/app.js          state, bootstrap, места для переноса и четыре route TODO
```

Каталог, поиск, фильтры, пагинация и корзина переносятся из работы 3.6 (этап 0). Главная задача — **организовать переходы между экранами**, а не переписать предыдущие работы.

---

# Имена, которые встретятся в коде

## `pathname`

Путь URL без origin и query string:

```js
new URL("https://example.com/catalog/3?from=search").pathname;
// "/catalog/3"
```

Именно `pathname` используется для определения экрана.

## `route`

Результат функции `matchRoute()`:

```js
const route = matchRoute(window.location.href);
```

Он сообщает:

```text
какой экран нужен;
какие параметры извлечены из URL;
какой URL был распознан.
```

## `params`

Динамические значения маршрута:

```js
route.params.productId;
```

Для `/catalog/3` это число `3`.

## `anchor`

Найденный элемент ссылки `<a>`:

```js
const anchor = event.target.closest("a[data-link]");
```

Пользователь мог нажать не на сам `<a>`, а на вложенный `<span>`, поэтому используется `closest()`.

## `targetUrl`

URL ссылки, по которой собирается перейти пользователь:

```js
const targetUrl = new URL(anchor.href, window.location.href);
```

## `navigate()`

Функция записывает URL через:

```js
history.pushState();
```

или:

```js
history.replaceState();
```

Она не загружает данные и не обновляет DOM самостоятельно.

## `activateRoute()`

Координатор маршрута:

```text
прочитать URL
→ определить route
→ отменить ненужные запросы
→ обновить state.route
→ показать экран
→ при необходимости загрузить данные
```

## `event`

Объект события клика или `popstate`.

Полезная диагностика:

```js
console.log("event.target:", event.target);
console.log("event.currentTarget:", event.currentTarget);
console.log("modifier keys:", {
  ctrl: event.ctrlKey,
  meta: event.metaKey,
  shift: event.shiftKey,
  alt: event.altKey,
});
```

## `history.state`

Небольшое сериализуемое значение, связанное с записью истории.

В эталонной модели оно может хранить адрес каталога, из которого был открыт товар:

```js
{ fromCatalog: "/catalog?query=wireless" }
```

Сами товары или весь `state` приложения хранить там не нужно.

## `productRequestController`

Текущий `AbortController` запроса карточки товара.

При переходе на другой экран старый запрос больше не нужен.

## `renderApp()`

Готовая функция:

```text
state → DOM
state.route → document.title
```

Она не должна сама решать, какой HTTP-запрос выполнить.

---

# Этап 0. Перенос кода из задания 3.6

В starter нет кода, написанного в предыдущих работах. На его месте находятся заглушки с комментарием `// ПЕРЕНОС из 3.6`. Пока функция не перенесена, она останавливает выполнение с сообщением в Console:

```text
Error: Перенесите debounce() из задания 3.6
```

Источник — собственная сданная работа 3.6. Почти весь код переносится без изменений; ориентир — 20–30 минут. Начинать следует с `debounce.js`: `debounce()` вызывается при загрузке `app.js`, и без неё приложение не запускается.

| Файл               | Что перенести                                                                                                                                                                              | Что изменить                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| `src/debounce.js`  | `debounce()`                                                                                                                                                                               | ничего                                                 |
| `src/api.js`       | `requestJson()`, `createProductsUrl()`, `getProducts()`                                                                                                                                    | ничего                                                 |
| `src/url-state.js` | `readFiltersFromUrl()`, `createUrlWithFilters()`, `writeFiltersToHistory()`                                                                                                                | ничего                                                 |
| `src/storage.js`   | `readCartSnapshot()`, `writeCartSnapshot()`                                                                                                                                                | ничего                                                 |
| `src/render.js`    | `readCatalogOptions()`, `syncFilterControls()`, `createCartItem()`, `renderCatalog()`, `renderCart()`                                                                                      | ничего                                                 |
| `src/render.js`    | `createProductCard()`                                                                                                                                                                      | ссылки на страницу товара — см. ниже                   |
| `src/app.js`       | `loadCatalog()`                                                                                                                                                                            | все вызовы `render(state)` заменяются на `renderApp()` |
| `src/app.js`       | `handleSearchInput()`, `handleDiscreteFilterChange()`, `handleResetFilters()`, `handleLoadMore()`, `handleCatalogClick()`, `handleCartClick()`, `handlePromoSubmit()`, `handleClearCart()` | ничего                                                 |
| `src/app.js`       | строка сохранения в `commitCart()` и четыре listeners каталога, корзины, промокода и очистки                                                                                               | ничего                                                 |

`handlePopState()` из 3.6 **не переносится**. В этой работе Back и Forward меняют не только фильтры, но и экран, поэтому обработчик пишется заново на этапе 7.

Готовая `renderApp()` вызывает `render(state)` и обновляет `document.title`. Поэтому в перенесённой `loadCatalog()` прямых вызовов `render(state)` остаться не должно.

В `createProductCard()` название товара стало ссылкой, и появилась кнопка «Подробнее». В объекте `fields` поле `title` заменяется следующими полями:

```js
detailsLink: card.querySelector('[data-field="details-link"]'),
detailsButton: card.querySelector('[data-field="details-button"]'),
```

а вместо `fields.title.textContent = product.title` заполняются ссылки:

```js
const detailsUrl = `/catalog/${product.id}`;

fields.detailsLink.textContent = product.title;
fields.detailsLink.href = detailsUrl;
fields.detailsButton.href = detailsUrl;
fields.detailsButton.setAttribute("aria-label", `Подробнее: ${product.title}`);
```

## Проверка этапа 0

К этапу 1 можно переходить, когда:

- в Console нет сообщений `Перенесите …`;
- на `/catalog` каталог, поиск с debounce, фильтры, «Загрузить ещё» и сценарии API работают так же, как в сданной работе 3.6; кнопка «В корзину» и счётчик в шапке обновляются;
- сам экран корзины пока недоступен: заглушка `matchRoute()` распознаёт только `/catalog`, поэтому `/cart` показывает «Маршрут не найден» до этапа 1;
- клик по названию товара или «Подробнее» пока выполняет обычный переход с полной перезагрузкой страницы и по той же причине открывает «Маршрут не найден» — это ожидаемо до этапов 1 и 6.

---

# Этап 1. Распознавание маршрутов

Файл:

```text
src/router.js
```

Готов пример каталога:

```js
if (pathname === "/" || pathname === "/catalog") {
  return createRoute("catalog", url);
}
```

Требуется добавить:

```text
/catalog/:productId
/cart
not-found
```

Для товара допустимо прозрачное регулярное выражение:

```js
const match = pathname.match(/^\/catalog\/([1-9]\d*)$/);
```

Проверка в Console. Функция находится в module scope и напрямую из Console недоступна, поэтому сначала модуль импортируется:

```js
const { matchRoute } = await import("/src/router.js");
console.log(matchRoute("/catalog"));
console.log(matchRoute("/catalog/3"));
console.log(matchRoute("/cart"));
console.log(matchRoute("/catalog/abc"));
```

Ожидается:

```text
catalog
product с productId = 3
cart
not-found
```

Адреса `/catalog/0`, `/catalog/-1` и `/catalog/abc` не считаются корректной карточкой товара.

Проверка на странице: готовая ветка `else` в `activateRoute()` уже показывает экран любого распознанного маршрута. При прямом открытии `/catalog/3` в адресной строке появляется экран товара — пока пустой, с заголовком вкладки «Товар — DeskLab SPA»; `/cart` показывает корзину, восстановленную из storage; `/unknown` — общий 404 screen. В Console больше нет сообщения `matchRoute(): неизвестный pathname`.


---

# Этап 2. Запись URL в историю

Требуется реализовать:

```js
navigate(to, { replace, state });
```

Используется:

```js
history.pushState(state, "", url);
```

или:

```js
history.replaceState(state, "", url);
```

Важно:

> `pushState()` и `replaceState()` меняют URL, но сами не вызывают `popstate`.

Поэтому после программного перехода приложение должно явно вызвать `activateRoute()`.

`popstate` нужен для другого сценария: когда пользователь перемещается по уже существующей истории через Back или Forward.

Проверка: `bootstrap()` уже вызывает `navigate()` с `replace: true`, если страница открыта по адресу `/`. После открытия `http://127.0.0.1:4173/` адресная строка без перезагрузки становится `/catalog`, а Back не возвращает на `/`: запись заменена, а не добавлена. До этого этапа адрес оставался `/`.


---

# Этап 3. Активация текущего маршрута

Требуется реализовать:

```js
activateRoute({ focus });
```

Функция должна каждый раз заново читать:

```js
new URL(window.location.href);
```

а затем вызывать:

```js
matchRoute(...)
```

## Для `catalog`

- читаются фильтры из URL;
- синхронизируются элементы формы;
- сохраняется адрес каталога для ссылки «Вернуться»;
- обновляется `state.route`;
- показывается экран;
- загружается первая страница каталога.

## Для `product`

- из маршрута берётся `route.params.productId`;
- обновляется `state.route`;
- `state.product` сбрасывается в `idle` с этим `productId`;
- если в `history.state` есть `fromCatalog`, он становится адресом для ссылки «Вернуться к каталогу»;
- показывается product screen;
- вызывается `loadProductDetails(productId)` — именно она включает loading и выполняет запрос.

## Для `cart`

- отменяются ненужные запросы;
- обновляется `state.route`;
- показывается корзина;
- новый HTTP-запрос не нужен.

## Для `not-found`

- отменяются ненужные запросы;
- обновляется `state.route`;
- показывается 404 screen.

После навигации вызывается готовая функция:

```js
focusRouteHeading(route.name);
```

Она перемещает программный фокус на заголовок нового экрана. Иначе пользователь клавиатуры или screen reader может остаться в элементе, который уже скрыт.

Она же прокручивает окно к началу документа через `window.scrollTo()`. Если клик был в конце длинного каталога, новый экран должен открыться с шапки сайта, как обычная страница. Фокус ставится с `preventScroll: true`: положение прокрутки задаёт начало документа, а не заголовок.

Проверка: при прямом открытии `/catalog/3` показан экран товара, а в Console — сообщение заглушки `loadProductDetails()` с `productId: 3`; экран пока пустой, данные появятся на этапе 4. `/cart` и `/unknown` работают как на этапе 1. Отмена запросов при смене маршрута проверяется на этапе 6, когда появится SPA-переход.


---

# Этап 4. Загрузка товара для product route

В `app.js` требуется реализовать:

```js
loadProductDetails(productId);
```

Применяется знакомая модель из задачи 3.5:

```text
отменить предыдущий request
→ создать AbortController
→ product.status = loading
→ await getProductById(productId)
→ проверить актуальность controller
→ success / not-found / error
→ очистить controller в finally
```

Форма состояния уже задана:

```js
product: {
  status: "idle",
  productId: null,
  data: null,
  error: null,
  requestPath: ""
}
```

Возможные состояния:

```text
idle
loading
success
not-found
error
```

HTTP 404 — это не общий сетевой сбой. Для него предусмотрен отдельный `not-found` внутри product screen.

Диагностика:

```js
console.log("Загружаем товар:", productId);
console.log("Текущий route:", state.route);
console.log("Контроллер запроса:", controller);
```

Проверка: при прямом открытии `/catalog/3` сначала виден skeleton, затем карточка товара с названием, ценой и кнопкой «Добавить в корзину»; в Network — запрос `/api/products/3`. `/catalog/999` показывает «Такого товара нет», а не общую ошибку. У запроса товара нет сценариев API, поэтому ошибка проверяется через DevTools → Network → Offline: кнопка повтора на экране товара при отключённой сети приводит к состоянию ошибки, после возврата Online — к успешной загрузке.

Отмена запроса при уходе с маршрута проверяется на этапе 6.

---

# Этап 5. Определение клика, который можно перехватить

Требуется реализовать:

```js
shouldHandleNavigation(event, anchor);
```

SPA должна перехватывать только:

- обычный клик основной кнопкой мыши;
- по ссылке с `data-link`;
- на тот же origin;
- без `download`;
- без другого `target`.

Стандартные возможности браузера должны сохраниться:

```text
Ctrl/Cmd + Click → открыть новую вкладку;
Shift + Click     → отдельное окно;
средняя кнопка    → новая вкладка;
target="_blank"   → обычное поведение ссылки.
```

От этого зависит корректность маршрутизации. Нельзя безусловно вызывать `preventDefault()` для всех ссылок документа.

Проверка: функцию пока никто не вызывает, поэтому она проверяется в Console на реальной ссылке и синтетических событиях:

```js
const { shouldHandleNavigation } = await import("/src/router.js");
const anchor = document.querySelector('a[data-route-link="cart"]');

shouldHandleNavigation(new MouseEvent("click", { button: 0 }), anchor);
shouldHandleNavigation(new MouseEvent("click", { button: 0, ctrlKey: true }), anchor);
shouldHandleNavigation(new MouseEvent("click", { button: 1 }), anchor);
shouldHandleNavigation(new MouseEvent("click", { button: 0 }), null);
```

Ожидается `true`, затем три раза `false`.


---

# Этап 6. Перехват внутренней ссылки

Требуется реализовать:

```js
handleDocumentClick(event);
```

Порядок:

```text
найти a[data-link]
→ проверить shouldHandleNavigation()
→ создать targetUrl
→ preventDefault()
→ записать URL через navigate()
→ явно вызвать activateRoute()
```

Для перехода из каталога к товару в `history.state` можно положить:

```js
{ fromCatalog: "/catalog?query=wireless" }
```

Это позволит ссылке «Вернуться к каталогу» сохранить исходные фильтры.

Проверка отсутствия полной перезагрузки:

1. открывается Network;
2. очищается список запросов;
3. нажимается «Подробнее»;
4. URL должен измениться;
5. должен появиться запрос `/api/products/:id`;
6. новый запрос `index.html` появляться не должен;
7. если клик был в конце длинного каталога, экран товара открывается с шапки сайта.

Дополнительная диагностика в Console:

```js
window.demoMarker = "остался";
```

После SPA-перехода:

```js
console.log(window.demoMarker);
```

Значение останется. После полной перезагрузки оно исчезнет.

Проверка отмены запроса товара — запрос отвечает быстро, поэтому в DevTools → Network включается throttling «Slow 3G»:

1. открывается товар;
2. пока он загружается, нажимается «Корзина» в шапке;
3. в Network запрос `/api/products/:id` помечен `canceled`;
4. поздний ответ не возвращает экран товара поверх корзины, в Console нет ошибок.

Ссылка «Вернуться к каталогу» на экране товара ведёт на адрес каталога с теми фильтрами, из которых был выполнен переход.


---

# Этап 7. Обработка Back и Forward

Требуется реализовать:

```js
handlePopState(event);
```

При `popstate`:

1. ещё один `pushState()` не вызывается;
2. читается уже изменившийся `window.location`;
3. вызывается `activateRoute({ focus: true })`;
4. при необходимости выводится сообщение через `announce()`.

Проверяется цепочка:

```text
/catalog?query=wireless
→ /catalog/3
→ /cart
→ Back
→ Back
→ Forward
```

На каждом шаге должны совпадать:

- URL;
- видимый экран;
- `aria-current` в навигации;
- `document.title`;
- данные экрана.

---

# Прямое открытие маршрута и роль сервера

Вручную открываются адреса:

```text
http://127.0.0.1:4173/catalog/3
http://127.0.0.1:4173/cart
```

Сервер должен вернуть `index.html`, хотя физического файла `/catalog/3` нет.

Это называется **SPA fallback**.

Следует обратить внимание на абсолютные адреса ресурсов:

```html
<link rel="stylesheet" href="/css/base.css" />
<script type="module" src="/src/app.js"></script>
```

Если написать `./src/app.js`, то при прямом открытии `/catalog/3` браузер может запросить:

```text
/catalog/src/app.js
```

что неверно.

---

# Самопроверка

## Маршруты

- `/` заменяется на `/catalog` без отдельной записи истории.
- `/catalog` показывает каталог.
- query-параметры каталога продолжают работать.
- `/catalog/3` показывает товар 3.
- `/catalog/999` показывает «Такого товара нет».
- `/cart` показывает корзину.
- неизвестный pathname показывает общий 404 screen.

## Навигация

- «Подробнее» меняет URL без полной перезагрузки.
- навигация в шапке работает без полной перезагрузки.
- Back и Forward восстанавливают экран.
- Ctrl/Cmd+Click по ссылке не ломается.
- `pushState()` не используется внутри `popstate`.
- `aria-current="page"` соответствует текущему разделу.

## Товар

- перед success виден loading.
- HTTP 404 отличается от общей ошибки.
- старый request отменяется при уходе с маршрута.
- кнопка «Повторить» повторяет текущий запрос.
- товар можно добавить в корзину.
- количество на кнопке обновляется из state.

## Корзина

- корзина не исчезает после переходов.
- корзина восстанавливается после reload на `/cart`.
- количество, удаление и промокод продолжают работать.

## Прямое открытие

- reload на `/catalog/3` не даёт серверный 404.
- CSS и JS загружаются на вложенном маршруте.
- reload на `/cart` восстанавливает экран и корзину.

## Доступность

- после перехода фокус попадает на заголовок экрана.
- после перехода окно прокручено к началу документа.
- `document.title` меняется.
- обычное поведение модифицированных кликов сохранено.
- ссылки остаются настоящими `<a href>` и работают без JavaScript как обычная навигация сервера.

---

# Ограничения

- Универсальный routing framework не создаётся.
- Весь state приложения в `history.state` не хранится.
- `preventDefault()` не вызывается для всех ссылок без проверки.
- Ссылки не подменяются кнопками только ради маршрутизации.
- HTML каждого экрана не копируется через `innerHTML`.
- При открытии корзины новый product request не запускается.
- Прямое открытие URL и серверный fallback нельзя оставлять без внимания.
- URLPattern, Navigation API или View Transitions не должны становиться обязательной частью решения: сначала должна работать фундаментальная версия на History API.

# Доп. задача

Необязательное развитие после основной работы — `URLPattern`, View Transitions и Navigation API:

```text
task-modern-navigation-extension.md
```
