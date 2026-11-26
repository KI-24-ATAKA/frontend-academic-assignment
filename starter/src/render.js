const eventItemTemplate = document.querySelector("#event-item-template");
const sessionTemplate = document.querySelector("#session-template");

export const ui = {
  eventsRegion: document.querySelector("#events-region"),
  eventsList: document.querySelector("#events-list"),
  eventsLoading: document.querySelector("#events-loading"),
  eventsError: document.querySelector("#events-error"),
  eventsErrorMessage: document.querySelector("#events-error-message"),
  eventsEmpty: document.querySelector("#events-empty"),
  eventsRetry: document.querySelector("#events-retry"),
  reloadEvents: document.querySelector("#reload-events"),
  detailsRegion: document.querySelector("#details-region"),
  detailsIdle: document.querySelector("#details-idle"),
  detailsLoading: document.querySelector("#details-loading"),
  detailsError: document.querySelector("#details-error"),
  detailsErrorMessage: document.querySelector("#details-error-message"),
  detailsRetry: document.querySelector("#details-retry"),
  detailsEmpty: document.querySelector("#details-empty"),
  detailsEmptyTitle: document.querySelector("#details-empty-title"),
  eventDetails: document.querySelector("#event-details"),
  detailsIcon: document.querySelector("#details-icon"),
  detailsTrack: document.querySelector("#details-track"),
  detailsTitle: document.querySelector("#details-title"),
  detailsDescription: document.querySelector("#details-description"),
  detailsDate: document.querySelector("#details-date"),
  detailsCity: document.querySelector("#details-city"),
  detailsFormat: document.querySelector("#details-format"),
  detailsLevel: document.querySelector("#details-level"),
  detailsSpeakers: document.querySelector("#details-speakers"),
  detailsSessions: document.querySelector("#details-sessions"),
  sessionsCount: document.querySelector("#sessions-count"),
  eventsScenario: document.querySelector("#events-scenario"),
  detailsScenario: document.querySelector("#details-scenario"),
  requestStatus: document.querySelector("#request-status"),
};

let previousAnnouncement = "";

function setOnlyVisible(elements, visibleElement) {
  elements.forEach((element) => {
    element.hidden = element !== visibleElement;
  });
}

function createEventItem(eventItem, selectedEventId) {
  const button = eventItemTemplate.content.firstElementChild.cloneNode(true);
  const fields = {
    icon: button.querySelector('[data-field="icon"]'),
    track: button.querySelector('[data-field="track"]'),
    title: button.querySelector('[data-field="title"]'),
    description: button.querySelector('[data-field="description"]'),
    date: button.querySelector('[data-field="date"]'),
    city: button.querySelector('[data-field="city"]'),
  };

  button.dataset.eventId = String(eventItem.id);
  button.dataset.accent = eventItem.accent;
  button.setAttribute("aria-pressed", String(eventItem.id === selectedEventId));
  fields.icon.textContent = eventItem.icon;
  fields.track.textContent = eventItem.track;
  fields.title.textContent = eventItem.title;
  fields.description.textContent = eventItem.shortDescription;
  fields.date.textContent = eventItem.date;
  fields.city.textContent = eventItem.city;

  return button;
}

function renderList(listState, selectedEventId) {
  const stateElements = [
    ui.eventsLoading,
    ui.eventsError,
    ui.eventsEmpty,
    ui.eventsList,
  ];

  ui.eventsRegion.setAttribute(
    "aria-busy",
    String(listState.status === "loading"),
  );

  if (listState.status === "loading") {
    setOnlyVisible(stateElements, ui.eventsLoading);
    return;
  }

  if (listState.status === "error") {
    ui.eventsErrorMessage.textContent = listState.error;
    setOnlyVisible(stateElements, ui.eventsError);
    return;
  }

  if (listState.status === "empty") {
    ui.eventsList.replaceChildren();
    setOnlyVisible(stateElements, ui.eventsEmpty);
    return;
  }

  if (listState.status === "success") {
    const buttons = listState.items.map((item) =>
      createEventItem(item, selectedEventId),
    );
    ui.eventsList.replaceChildren(...buttons);
    setOnlyVisible(stateElements, ui.eventsList);
    return;
  }

  setOnlyVisible(stateElements, null);
}

function createSpeakerItem(speaker) {
  const item = document.createElement("li");
  item.textContent = speaker;
  return item;
}

function createSessionItem(session) {
  const item = sessionTemplate.content.firstElementChild.cloneNode(true);
  item.querySelector('[data-field="time"]').textContent = session.time;
  item.querySelector('[data-field="title"]').textContent = session.title;
  item.querySelector('[data-field="speaker"]').textContent = session.speaker;
  item.querySelector('[data-field="duration"]').textContent = session.duration;
  return item;
}

function getSessionLabel(count) {
  const mod100 = count % 100;
  const mod10 = count % 10;

  if (mod100 >= 11 && mod100 <= 14) return `${count} докладов`;
  if (mod10 === 1) return `${count} доклад`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} доклада`;
  return `${count} докладов`;
}

function fillDetails(details) {
  ui.detailsIcon.textContent = details.icon;
  ui.detailsTrack.textContent = details.track;
  ui.detailsTitle.textContent = details.title;
  ui.detailsDescription.textContent = details.description;
  ui.detailsDate.textContent = `${details.date} · ${details.duration}`;
  ui.detailsCity.textContent = details.city;
  ui.detailsFormat.textContent = details.format;
  ui.detailsLevel.textContent = details.level;
  ui.detailsSpeakers.replaceChildren(
    ...details.speakers.map(createSpeakerItem),
  );
  ui.detailsSessions.replaceChildren(
    ...details.sessions.map(createSessionItem),
  );
  ui.sessionsCount.textContent = getSessionLabel(details.sessions.length);
}

function renderDetails(detailsState) {
  const stateElements = [
    ui.detailsIdle,
    ui.detailsLoading,
    ui.detailsError,
    ui.detailsEmpty,
    ui.eventDetails,
  ];

  ui.detailsRegion.setAttribute(
    "aria-busy",
    String(detailsState.status === "loading"),
  );

  if (detailsState.status === "loading") {
    setOnlyVisible(stateElements, ui.detailsLoading);
    return;
  }

  if (detailsState.status === "error") {
    ui.detailsErrorMessage.textContent = detailsState.error;
    setOnlyVisible(stateElements, ui.detailsError);
    return;
  }

  if (detailsState.status === "empty") {
    ui.detailsEmptyTitle.textContent = detailsState.data?.title
      ? `Программа «${detailsState.data.title}» ещё не опубликована`
      : "Расписание ещё не опубликовано";
    setOnlyVisible(stateElements, ui.detailsEmpty);
    return;
  }

  if (detailsState.status === "success") {
    fillDetails(detailsState.data);
    setOnlyVisible(stateElements, ui.eventDetails);
    return;
  }

  setOnlyVisible(stateElements, ui.detailsIdle);
}

function getAnnouncement(state) {
  if (state.list.status === "loading") return "Загружается афиша событий.";
  if (state.list.status === "error") return "Не удалось загрузить афишу.";
  if (state.list.status === "empty") return "События не найдены.";
  if (state.details.status === "loading") return "Загружается программа события.";
  if (state.details.status === "error") return "Не удалось загрузить программу события.";
  if (state.details.status === "empty") return "Программа события пока пуста.";
  if (state.details.status === "success") {
    return `Загружена программа: ${state.details.data.title}.`;
  }
  if (state.list.status === "success") {
    return `Загружено событий: ${state.list.items.length}.`;
  }
  return "";
}

export function renderApp(state) {
  renderList(state.list, state.details.selectedId);
  renderDetails(state.details);

  const announcement = getAnnouncement(state);
  if (announcement && announcement !== previousAnnouncement) {
    ui.requestStatus.textContent = announcement;
    previousAnnouncement = announcement;
  }
}
