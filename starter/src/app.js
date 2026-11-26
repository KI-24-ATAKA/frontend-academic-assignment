import { ApiError, getEventDetails, getEvents } from "./api.js";
import { renderApp, ui } from "./render.js";

let state = {
  list: {
    status: "idle",
    items: [],
    error: null,
  },
  details: {
    status: "idle",
    selectedId: null,
    data: null,
    error: null,
  },
};

let listRequestController = null;
let detailsRequestController = null;

function getErrorMessage(error) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Произошла непредвиденная ошибка. Попробуйте ещё раз.";
}

function isAbortError(error) {
  return error instanceof DOMException && error.name === "AbortError";
}

function setListState(patch) {
  state = {
    ...state,
    list: {
      ...state.list,
      ...patch,
    },
  };

  renderApp(state);
}

function setDetailsState(patch) {
  state = {
    ...state,
    details: {
      ...state.details,
      ...patch,
    },
  };

  renderApp(state);
}

function resetDetails() {
  detailsRequestController?.abort();
  detailsRequestController = null;

  setDetailsState({
    status: "idle",
    selectedId: null,
    data: null,
    error: null,
  });
}

async function loadEvents() {
  listRequestController?.abort();
  resetDetails();

  const controller = new AbortController();
  listRequestController = controller;

  setListState({
    status: "loading",
    items: [],
    error: null,
  });

  try {
    const items = await getEvents({
      scenario: ui.eventsScenario.value,
      signal: controller.signal,
    });

    if (listRequestController !== controller) {
      return;
    }

    console.log("Полученная афиша:", items);

    setListState({
      status: items.length === 0 ? "empty" : "success",
      items,
      error: null,
    });
  } catch (error) {
    if (isAbortError(error)) {
      console.log("Запрос афиши отменён.");
      return;
    }

    if (listRequestController !== controller) {
      return;
    }

    console.error("Ошибка загрузки афиши:", error);

    setListState({
      status: "error",
      items: [],
      error: getErrorMessage(error),
    });
  } finally {
    if (listRequestController === controller) {
      listRequestController = null;
    }
  }
}

async function selectEvent(eventId) {
  // TODO: реализуйте lifecycle запроса подробностей по образцу loadEvents().
  // 1. отмените предыдущий запрос подробностей;
  // 2. создайте новый AbortController;
  // 3. включите status: "loading" и сохраните selectedId;
  // 4. вызовите getEventDetails();
  // 5. после await убедитесь, что ответ всё ещё относится к текущему запросу;
  // 6. выберите status: "success" или "empty";
  // 7. AbortError не показывайте как ошибку;
  // 8. в finally освободите только актуальный controller.
  console.log("Выбрано событие:", eventId);
  console.log("Сценарий подробностей:", ui.detailsScenario.value);

  detailsRequestController?.abort();

  const controller = new AbortController();
  detailsRequestController = controller;

  setDetailsState({
    status: "loading",
    selectedId: eventId,
    data: null,
    error: null,
  });

  try {
    const details = await getEventDetails(eventId, {
      scenario: ui.detailsScenario.value,
      signal: controller.signal,
    });

    if (detailsRequestController !== controller) {
      return;
    }

    console.log("Подробности события:", details);

    setDetailsState({
      status: details.sessions.length === 0 ? "empty" : "success",
      selectedId: eventId,
      data: details,
      error: null,
    });
  } catch (error) {
    if (isAbortError(error)) {
      console.log("Запрос подробностей отменён.");
      return;
    }

    if (detailsRequestController !== controller) {
      return;
    }

    console.error("Ошибка загрузки подробностей:", error);

    setDetailsState({
      status: "error",
      selectedId: eventId,
      data: null,
      error: getErrorMessage(error),
    });
  } finally {
    if (detailsRequestController === controller) {
      detailsRequestController = null;
    }
  }
}

function handleEventListClick(event) {
  const eventButton = event.target.closest("[data-event-id]");

  if (!eventButton || !ui.eventsList.contains(eventButton)) {
    return;
  }

  const eventId = Number(eventButton.dataset.eventId);
  selectEvent(eventId);
}

function retryDetails() {
  if (state.details.selectedId === null) {
    return;
  }

  selectEvent(state.details.selectedId);
}

ui.eventsList.addEventListener("click", handleEventListClick);
ui.reloadEvents.addEventListener("click", loadEvents);
ui.eventsRetry.addEventListener("click", loadEvents);
ui.detailsRetry.addEventListener("click", retryDetails);
ui.eventsScenario.addEventListener("change", loadEvents);
ui.detailsScenario.addEventListener("change", () => {
  if (state.details.selectedId !== null) {
    selectEvent(state.details.selectedId);
  }
});

renderApp(state);
loadEvents();
