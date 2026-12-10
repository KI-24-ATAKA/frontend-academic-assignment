import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = process.env.HOST ?? "127.0.0.1";
const DISPLAY_HOST = HOST === "0.0.0.0" ? "127.0.0.1" : HOST;
const PORT = 4173;
const ROOT = fileURLToPath(new URL(".", import.meta.url));

const CATEGORY_META = {
  keyboards: { label: "Клавиатуры", icon: "⌨" },
  mice: { label: "Мыши и трекпады", icon: "◉" },
  monitors: { label: "Мониторы", icon: "▣" },
  audio: { label: "Аудио", icon: "◖" },
  cameras: { label: "Камеры", icon: "◎" },
  lighting: { label: "Освещение", icon: "✦" },
  hubs: { label: "Хабы и док-станции", icon: "⌘" },
  stands: { label: "Подставки и крепления", icon: "△" },
  accessories: { label: "Аксессуары", icon: "◇" },
};

const products = [
  {
    id: 1,
    title: "Механическая клавиатура KeyPro 75",
    brand: "KeyPro",
    category: "keyboards",
    price: 8990,
    rating: 4.8,
    stock: 12,
    tags: ["mechanical", "wireless", "compact"],
    description: "Компактная механическая клавиатура с горячей заменой переключателей.",
    accent: "violet",
  },
  {
    id: 2,
    title: "Клавиатура OfficeType K2",
    brand: "OfficeType",
    category: "keyboards",
    price: 3490,
    rating: 4.2,
    stock: 0,
    tags: ["membrane", "full-size"],
    description: "Полноразмерная клавиатура для спокойной офисной работы.",
    accent: "sand",
  },
  {
    id: 3,
    title: "Мышь Pulse M8",
    brand: "Pulse",
    category: "mice",
    price: 4590,
    rating: 4.7,
    stock: 18,
    tags: ["wireless", "gaming"],
    description: "Лёгкая беспроводная мышь с точным сенсором и USB-C.",
    accent: "cyan",
  },
  {
    id: 4,
    title: "Мышь QuietClick",
    brand: "OfficeType",
    category: "mice",
    price: 2290,
    rating: 4.3,
    stock: 7,
    tags: ["silent", "wireless"],
    description: "Тихие переключатели и форма для долгой работы без усталости.",
    accent: "mint",
  },
  {
    id: 5,
    title: "Монитор ViewPoint 27 QHD",
    brand: "ViewPoint",
    category: "monitors",
    price: 32990,
    rating: 4.9,
    stock: 5,
    tags: ["27-inch", "qhd", "ips"],
    description: "QHD-панель с точной цветопередачей для разработки и дизайна.",
    accent: "blue",
  },
  {
    id: 6,
    title: "Монитор ViewPoint 24",
    brand: "ViewPoint",
    category: "monitors",
    price: 18990,
    rating: 4.5,
    stock: 0,
    tags: ["24-inch", "full-hd", "ips"],
    description: "Универсальный IPS-монитор для компактного рабочего места.",
    accent: "blue",
  },
  {
    id: 7,
    title: "Наушники SoundArc Pro",
    brand: "SoundArc",
    category: "audio",
    price: 12990,
    rating: 4.6,
    stock: 9,
    tags: ["wireless", "noise-cancelling"],
    description: "Полноразмерные наушники с активным шумоподавлением.",
    accent: "rose",
  },
  {
    id: 8,
    title: "Гарнитура SoundArc Lite",
    brand: "SoundArc",
    category: "audio",
    price: 5990,
    rating: 4.1,
    stock: 15,
    tags: ["microphone", "wired"],
    description: "Проводная гарнитура для созвонов, игр и дистанционного обучения.",
    accent: "rose",
  },
  {
    id: 9,
    title: "Веб-камера StreamCam 2K",
    brand: "StreamLab",
    category: "cameras",
    price: 8490,
    rating: 4.4,
    stock: 4,
    tags: ["2k", "autofocus"],
    description: "Камера 2K с автофокусом и корректной экспозицией лица.",
    accent: "amber",
  },
  {
    id: 10,
    title: "Веб-камера StreamCam Mini",
    brand: "StreamLab",
    category: "cameras",
    price: 3990,
    rating: 3.9,
    stock: 0,
    tags: ["full-hd", "compact"],
    description: "Компактная Full HD камера для ноутбука и небольшого стола.",
    accent: "amber",
  },
  {
    id: 11,
    title: "USB-микрофон VoiceOne",
    brand: "SoundArc",
    category: "audio",
    price: 9990,
    rating: 4.7,
    stock: 6,
    tags: ["usb", "cardioid"],
    description: "Кардиоидный микрофон для лекций, стримов и подкастов.",
    accent: "rose",
  },
  {
    id: 12,
    title: "Трекпад MotionPad",
    brand: "KeyPro",
    category: "mice",
    price: 7490,
    rating: 4.0,
    stock: 3,
    tags: ["wireless", "gesture"],
    description: "Большая сенсорная поверхность с поддержкой жестов.",
    accent: "mint",
  },
  {
    id: 13,
    title: "Эргономичная клавиатура KeyPro Split",
    brand: "KeyPro",
    category: "keyboards",
    price: 15990,
    rating: 4.8,
    stock: 5,
    tags: ["split", "mechanical", "ergonomic"],
    description: "Раздельная механическая клавиатура с регулируемым углом.",
    accent: "violet",
  },
  {
    id: 14,
    title: "Клавиатура TypeCraft Mini",
    brand: "TypeCraft",
    category: "keyboards",
    price: 6490,
    rating: 4.4,
    stock: 14,
    tags: ["wireless", "compact", "low-profile"],
    description: "Низкопрофильная клавиатура для нескольких устройств.",
    accent: "violet",
  },
  {
    id: 15,
    title: "Мышь Pulse M5",
    brand: "Pulse",
    category: "mice",
    price: 3190,
    rating: 4.5,
    stock: 22,
    tags: ["wireless", "lightweight"],
    description: "Лёгкая универсальная мышь с двумя режимами подключения.",
    accent: "cyan",
  },
  {
    id: 16,
    title: "Трекпад MotionPad Pro",
    brand: "KeyPro",
    category: "mice",
    price: 11990,
    rating: 4.6,
    stock: 8,
    tags: ["wireless", "gesture", "large"],
    description: "Увеличенный стеклянный трекпад для жестов и точной навигации.",
    accent: "mint",
  },
  {
    id: 17,
    title: "Монитор ViewPoint 32 4K",
    brand: "ViewPoint",
    category: "monitors",
    price: 54990,
    rating: 4.8,
    stock: 4,
    tags: ["32-inch", "4k", "usb-c"],
    description: "Большой 4K-монитор с USB-C и зарядкой ноутбука.",
    accent: "blue",
  },
  {
    id: 18,
    title: "Монитор ColorLab 27",
    brand: "ColorLab",
    category: "monitors",
    price: 42990,
    rating: 4.7,
    stock: 6,
    tags: ["27-inch", "qhd", "color"],
    description: "Монитор с заводской калибровкой для интерфейсов и графики.",
    accent: "blue",
  },
  {
    id: 19,
    title: "Наушники SoundArc Studio",
    brand: "SoundArc",
    category: "audio",
    price: 17990,
    rating: 4.9,
    stock: 7,
    tags: ["studio", "wired", "closed-back"],
    description: "Закрытые студийные наушники с нейтральной подачей.",
    accent: "rose",
  },
  {
    id: 20,
    title: "USB-микрофон VoiceOne Mini",
    brand: "SoundArc",
    category: "audio",
    price: 6490,
    rating: 4.3,
    stock: 12,
    tags: ["usb", "compact", "cardioid"],
    description: "Небольшой микрофон для звонков и записи учебных материалов.",
    accent: "rose",
  },
  {
    id: 21,
    title: "Веб-камера StreamCam 4K",
    brand: "StreamLab",
    category: "cameras",
    price: 14990,
    rating: 4.8,
    stock: 5,
    tags: ["4k", "autofocus", "hdr"],
    description: "4K-камера с HDR и быстрым автофокусом для стриминга.",
    accent: "amber",
  },
  {
    id: 22,
    title: "Лампа LightBar Desk",
    brand: "Luma",
    category: "lighting",
    price: 7290,
    rating: 4.6,
    stock: 11,
    tags: ["monitor", "dimmable", "usb-c"],
    description: "Лампа на монитор без бликов с регулировкой температуры света.",
    accent: "lime",
  },
  {
    id: 23,
    title: "Кольцевая лампа Halo 12",
    brand: "Luma",
    category: "lighting",
    price: 4590,
    rating: 4.2,
    stock: 9,
    tags: ["ring-light", "video", "dimmable"],
    description: "Кольцевой свет для видеозвонков и записи коротких роликов.",
    accent: "lime",
  },
  {
    id: 24,
    title: "Док-станция DockHub 12",
    brand: "DockHub",
    category: "hubs",
    price: 13990,
    rating: 4.7,
    stock: 8,
    tags: ["usb-c", "ethernet", "display"],
    description: "Док-станция с двумя видеовыходами, Ethernet и кардридером.",
    accent: "slate",
  },
  {
    id: 25,
    title: "USB-C хаб DockHub Mini",
    brand: "DockHub",
    category: "hubs",
    price: 4990,
    rating: 4.4,
    stock: 20,
    tags: ["usb-c", "compact", "hdmi"],
    description: "Компактный хаб с HDMI, USB-A и сквозной зарядкой.",
    accent: "slate",
  },
  {
    id: 26,
    title: "Подставка ErgoStand Air",
    brand: "ErgoWorks",
    category: "stands",
    price: 5490,
    rating: 4.5,
    stock: 16,
    tags: ["laptop", "aluminum", "adjustable"],
    description: "Регулируемая алюминиевая подставка для ноутбука.",
    accent: "sand",
  },
  {
    id: 27,
    title: "Кронштейн FlexArm Duo",
    brand: "ErgoWorks",
    category: "stands",
    price: 11990,
    rating: 4.6,
    stock: 6,
    tags: ["monitor-arm", "dual", "vesa"],
    description: "Газлифт-кронштейн для двух мониторов с креплением VESA.",
    accent: "sand",
  },
  {
    id: 28,
    title: "Панель быстрых команд StreamKeys Mini",
    brand: "StreamLab",
    category: "accessories",
    price: 9990,
    rating: 4.5,
    stock: 7,
    tags: ["shortcuts", "streaming", "programmable"],
    description: "Программируемая панель для команд, сцен и автоматизации.",
    accent: "cyan",
  },
  {
    id: 29,
    title: "Зарядная станция PowerCube 100W",
    brand: "DockHub",
    category: "accessories",
    price: 8990,
    rating: 4.6,
    stock: 10,
    tags: ["gan", "usb-c", "100w"],
    description: "GaN-зарядка на четыре порта для ноутбука и мобильных устройств.",
    accent: "slate",
  },
  {
    id: 30,
    title: "Набор кабелей CableKit Pro",
    brand: "DockHub",
    category: "accessories",
    price: 2990,
    rating: 4.1,
    stock: 25,
    tags: ["usb-c", "displayport", "organizer"],
    description: "Комплект кабелей и фиксаторов для аккуратного рабочего места.",
    accent: "slate",
  },
];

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
  return new Set(["normal", "slow", "error", "next-error"]).has(value)
    ? value
    : "normal";
}

function clampInteger(value, fallback, min, max) {
  const number = Number(value);

  if (!Number.isInteger(number)) {
    return fallback;
  }

  return Math.min(Math.max(number, min), max);
}

function roundToOneDecimal(value) {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

function getRequestDelay(scenario, query, page) {
  if (scenario !== "slow") {
    return 420;
  }

  const queryPenalty = Math.max(0, 1500 - query.length * 150);
  return Math.max(380, queryPenalty + page * 120);
}

function filterProducts(items, url) {
  const query = String(url.searchParams.get("query") ?? "")
    .trim()
    .toLowerCase();
  const category = String(url.searchParams.get("category") ?? "all");
  const onlyInStock = url.searchParams.get("stock") === "1";
  const tokens = query.split(/\s+/).filter(Boolean);

  return items.filter((product) => {
    const matchesCategory =
      category === "all" || product.category === category;
    const matchesStock = !onlyInStock || product.stock > 0;
    const searchableText = [
      product.title,
      product.brand,
      product.description,
      ...product.tags,
    ]
      .join(" ")
      .toLowerCase();
    const matchesQuery = tokens.every((token) => searchableText.includes(token));

    return matchesCategory && matchesStock && matchesQuery;
  });
}

function sortProducts(items, sort) {
  const comparators = {
    "price-asc": (left, right) =>
      left.price - right.price || left.title.localeCompare(right.title, "ru"),
    "price-desc": (left, right) =>
      right.price - left.price || left.title.localeCompare(right.title, "ru"),
    "rating-desc": (left, right) =>
      right.rating - left.rating || left.title.localeCompare(right.title, "ru"),
    "title-asc": (left, right) => left.title.localeCompare(right.title, "ru"),
  };

  const comparator = comparators[sort];
  return comparator ? [...items].sort(comparator) : [...items];
}

function createSummary(items) {
  if (items.length === 0) {
    return {
      count: 0,
      inStockCount: 0,
      averageRating: 0,
      minPrice: 0,
      maxPrice: 0,
    };
  }

  const totals = items.reduce(
    (summary, product) => ({
      rating: summary.rating + product.rating,
      inStockCount: summary.inStockCount + (product.stock > 0 ? 1 : 0),
      minPrice: Math.min(summary.minPrice, product.price),
      maxPrice: Math.max(summary.maxPrice, product.price),
    }),
    {
      rating: 0,
      inStockCount: 0,
      minPrice: Number.POSITIVE_INFINITY,
      maxPrice: 0,
    },
  );

  return {
    count: items.length,
    inStockCount: totals.inStockCount,
    averageRating: roundToOneDecimal(totals.rating / items.length),
    minPrice: totals.minPrice,
    maxPrice: totals.maxPrice,
  };
}

function createCategoryList() {
  return Object.entries(CATEGORY_META).map(([value, meta]) => ({
    value,
    label: meta.label,
    icon: meta.icon,
    count: products.filter((product) => product.category === value).length,
  }));
}

async function handleProductsApi(response, url) {
  if (url.pathname === "/api/categories") {
    await wait(180);
    if (response.destroyed) return;
    sendJson(response, 200, createCategoryList());
    return;
  }

  if (url.pathname === "/api/products/lookup") {
    const ids = String(url.searchParams.get("ids") ?? "")
      .split(",")
      .map(Number)
      .filter((id) => Number.isInteger(id));
    const order = new Map(ids.map((id, index) => [id, index]));
    const items = products
      .filter((product) => order.has(product.id))
      .sort((left, right) => order.get(left.id) - order.get(right.id));

    await wait(220);
    if (response.destroyed) return;
    sendJson(response, 200, { items });
    return;
  }

  const detailMatch = url.pathname.match(/^\/api\/products\/(\d+)$/);

  if (detailMatch) {
    const product = products.find((item) => item.id === Number(detailMatch[1]));
    await wait(360);
    if (response.destroyed) return;

    if (!product) {
      sendJson(response, 404, { message: "Товар не найден." });
      return;
    }

    sendJson(response, 200, product);
    return;
  }

  const scenario = normalizeScenario(url.searchParams.get("scenario"));
  const page = clampInteger(url.searchParams.get("page"), 1, 1, 1000);
  const limit = clampInteger(url.searchParams.get("limit"), 6, 1, 12);
  const query = String(url.searchParams.get("query") ?? "").trim();
  const sort = String(url.searchParams.get("sort") ?? "default");

  await wait(getRequestDelay(scenario, query, page));
  if (response.destroyed) return;

  if (scenario === "error") {
    sendJson(response, 503, {
      message: "Каталог временно недоступен. Попробуйте повторить запрос.",
    });
    return;
  }

  if (scenario === "next-error" && page > 1) {
    sendJson(response, 502, {
      message: "Следующую страницу загрузить не удалось. Уже полученные товары сохранены.",
    });
    return;
  }

  const filtered = filterProducts(products, url);
  const sorted = sortProducts(filtered, sort);
  const totalItems = sorted.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = sorted.slice(start, start + limit);

  sendJson(response, 200, {
    items,
    summary: createSummary(sorted),
    pagination: {
      page: safePage,
      limit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
    },
  });
}

async function serveStatic(response, pathname, { spaFallback = false } = {}) {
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

    if (error.code === "ENOENT" && spaFallback) {
      const body = await readFile(join(ROOT, "index.html"));
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      response.end(body);
      return;
    }

    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

  try {
    if (
      url.pathname === "/api/products" ||
      url.pathname === "/api/products/lookup" ||
      url.pathname === "/api/categories" ||
      /^\/api\/products\/\d+$/.test(url.pathname)
    ) {
      await handleProductsApi(response, url);
      return;
    }

    const decodedPathname = decodeURIComponent(url.pathname);
    const acceptsHtml = String(request.headers.accept ?? "").includes("text/html");
    const hasFileExtension = extname(decodedPathname) !== "";

    await serveStatic(response, decodedPathname, {
      spaFallback: acceptsHtml && !hasFileExtension,
    });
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
  console.log(`DeskLab SPA:    http://${DISPLAY_HOST}:${PORT}`);
  console.log(`Учебный API:   http://${DISPLAY_HOST}:${PORT}/api/products`);
});
