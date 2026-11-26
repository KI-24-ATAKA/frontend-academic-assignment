import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "127.0.0.1";
const PORT = 4173;
const ROOT = fileURLToPath(new URL(".", import.meta.url));

const events = [
  {
    id: 1,
    title: "Browser Platform 2026",
    track: "Web Platform",
    date: "12 сентября",
    city: "Онлайн",
    format: "Интенсив",
    duration: "3 часа",
    level: "Базовый +",
    icon: "🌐",
    accent: "violet",
    shortDescription:
      "Новые и фундаментальные возможности браузера без фреймворков.",
    description:
      "Разберём путь от DOM и событий до History API, доступных динамических состояний и современных возможностей Web Platform.",
    speakers: ["Мария Волкова", "Илья Ким"],
    sessions: [
      {
        time: "10:00",
        title: "DOM как отображение состояния",
        speaker: "Мария Волкова",
        duration: "45 мин",
      },
      {
        time: "11:00",
        title: "URL, History API и навигация",
        speaker: "Илья Ким",
        duration: "50 мин",
      },
      {
        time: "12:10",
        title: "Progressive enhancement в 2026 году",
        speaker: "Мария Волкова",
        duration: "40 мин",
      },
    ],
  },
  {
    id: 2,
    title: "AI-assisted Interface Lab",
    track: "AI × Frontend",
    date: "18 сентября",
    city: "Онлайн",
    format: "Лаборатория",
    duration: "2,5 часа",
    level: "Любой",
    icon: "✦",
    accent: "cyan",
    shortDescription:
      "Как применять AI и при этом сохранять инженерное понимание решения.",
    description:
      "Практикум по постановке задач агенту, проверке сгенерированного интерфейса, диагностике ошибок и защите собственных решений.",
    speakers: ["Алексей Орлов", "Нина Пак"],
    sessions: [
      {
        time: "15:00",
        title: "Хороший контекст вместо магического промпта",
        speaker: "Алексей Орлов",
        duration: "35 мин",
      },
      {
        time: "15:50",
        title: "Review AI-generated frontend-кода",
        speaker: "Нина Пак",
        duration: "50 мин",
      },
      {
        time: "16:55",
        title: "Live changes как проверка понимания",
        speaker: "Алексей Орлов",
        duration: "35 мин",
      },
    ],
  },
  {
    id: 3,
    title: "Frontend Performance Clinic",
    track: "Performance",
    date: "24 сентября",
    city: "Красноярск",
    format: "Практикум",
    duration: "4 часа",
    level: "Средний",
    icon: "⚡",
    accent: "amber",
    shortDescription:
      "Диагностика main thread, DOM, памяти и пользовательских задержек.",
    description:
      "Участники получают медленную страницу, находят узкие места через DevTools и последовательно проверяют эффект исправлений.",
    speakers: ["Олег Сафин", "Диана Ли"],
    sessions: [
      {
        time: "11:00",
        title: "Performance panel: читаем трассировку",
        speaker: "Олег Сафин",
        duration: "55 мин",
      },
      {
        time: "12:10",
        title: "DOM size, layout и rendering",
        speaker: "Диана Ли",
        duration: "50 мин",
      },
      {
        time: "13:20",
        title: "Поиск утечек памяти",
        speaker: "Олег Сафин",
        duration: "55 мин",
      },
    ],
  },
  {
    id: 4,
    title: "Accessibility by Default",
    track: "Accessibility",
    date: "2 октября",
    city: "Онлайн",
    format: "Воркшоп",
    duration: "3 часа",
    level: "Базовый",
    icon: "◉",
    accent: "green",
    shortDescription:
      "Клавиатура, focus, формы и динамические состояния без формального чек-листа.",
    description:
      "На реальных компонентах разберём нативную семантику, доступные ошибки формы, live regions и управление фокусом.",
    speakers: ["Елена Морозова"],
    sessions: [
      {
        time: "10:00",
        title: "Нативная семантика прежде ARIA",
        speaker: "Елена Морозова",
        duration: "45 мин",
      },
      {
        time: "11:00",
        title: "Доступные формы и ошибки",
        speaker: "Елена Морозова",
        duration: "50 мин",
      },
      {
        time: "12:05",
        title: "Async UI для screen reader",
        speaker: "Елена Морозова",
        duration: "40 мин",
      },
    ],
  },
  {
    id: 5,
    title: "Design Systems Assembly",
    track: "UI Architecture",
    date: "9 октября",
    city: "Новосибирск",
    format: "Мастерская",
    duration: "4 часа",
    level: "Средний",
    icon: "▦",
    accent: "rose",
    shortDescription:
      "От повторяющейся разметки до устойчивого набора UI-компонентов.",
    description:
      "Соберём небольшой design system: токены, состояния компонентов, документация и границы между стилями и поведением.",
    speakers: ["Софья Белова", "Роман Цой"],
    sessions: [
      {
        time: "12:00",
        title: "Токены и визуальные решения",
        speaker: "Софья Белова",
        duration: "50 мин",
      },
      {
        time: "13:05",
        title: "Состояния и API компонента",
        speaker: "Роман Цой",
        duration: "55 мин",
      },
      {
        time: "14:20",
        title: "Документация как часть системы",
        speaker: "Софья Белова",
        duration: "45 мин",
      },
    ],
  },
  {
    id: 6,
    title: "State & Routing Workshop",
    track: "Architecture",
    date: "16 октября",
    city: "Онлайн",
    format: "Воркшоп",
    duration: "3,5 часа",
    level: "Средний",
    icon: "↗",
    accent: "blue",
    shortDescription:
      "Путь от объекта state и History API до маршрутов во фреймворке.",
    description:
      "Построим небольшой state-driven интерфейс, синхронизируем его с URL и разберём фундамент клиентской маршрутизации.",
    speakers: ["Антон Лебедев", "Кира Чен"],
    sessions: [
      {
        time: "14:00",
        title: "State как источник истины",
        speaker: "Антон Лебедев",
        duration: "45 мин",
      },
      {
        time: "15:00",
        title: "History API без магии",
        speaker: "Кира Чен",
        duration: "50 мин",
      },
      {
        time: "16:05",
        title: "Мост к router во фреймворке",
        speaker: "Антон Лебедев",
        duration: "45 мин",
      },
    ],
  },
];

const listItems = events.map(
  ({
    id,
    title,
    track,
    date,
    city,
    format,
    icon,
    accent,
    shortDescription,
  }) => ({
    id,
    title,
    track,
    date,
    city,
    format,
    icon,
    accent,
    shortDescription,
  }),
);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeScenario(value) {
  return new Set(["normal", "slow", "empty", "error"]).has(value)
    ? value
    : "normal";
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

async function handleEventsApi(request, response, url) {
  const scenario = normalizeScenario(url.searchParams.get("scenario"));
  const detailMatch = url.pathname.match(/^\/api\/events\/(\d+)$/);

  if (!detailMatch) {
    await wait(scenario === "slow" ? 2200 : 450);

    if (response.destroyed) return;

    if (scenario === "error") {
      sendJson(response, 503, {
        message: "Афиша временно недоступна. Попробуйте ещё раз.",
      });
      return;
    }

    sendJson(response, 200, scenario === "empty" ? [] : listItems);
    return;
  }

  const eventId = Number(detailMatch[1]);
  const event = events.find((item) => item.id === eventId);
  const slowDelays = {
    1: 2400,
    2: 380,
    3: 1800,
    4: 520,
    5: 1500,
    6: 700,
  };

  await wait(scenario === "slow" ? slowDelays[eventId] ?? 1400 : 650);

  if (response.destroyed) return;

  if (!event) {
    sendJson(response, 404, { message: "Событие не найдено." });
    return;
  }

  if (scenario === "error") {
    sendJson(response, 502, {
      message: `Не удалось загрузить программу «${event.title}».`,
    });
    return;
  }

  sendJson(
    response,
    200,
    scenario === "empty" ? { ...event, sessions: [] } : event,
  );
}

async function serveStatic(response, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const safePath = normalize(requestedPath)
    .replace(/^[/\\]+/, "")
    .replace(/^(\.\.[/\\])+/, "");
  const filePath = join(ROOT, safePath);

  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const body = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(filePath)] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(body);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error(error);
    }

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

  try {
    if (url.pathname === "/api/events" || /^\/api\/events\/\d+$/.test(url.pathname)) {
      await handleEventsApi(request, response, url);
      return;
    }

    await serveStatic(response, decodeURIComponent(url.pathname));
  } catch (error) {
    console.error(error);

    if (!response.headersSent) {
      sendJson(response, 500, { message: "Внутренняя ошибка учебного сервера." });
    } else if (!response.destroyed) {
      response.end();
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Frontend Pulse: http://${HOST}:${PORT}`);
  console.log(`Учебный API:     http://${HOST}:${PORT}/api/events`);
});
