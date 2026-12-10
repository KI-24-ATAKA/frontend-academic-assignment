export const PAGE_SIZE = 6;

export const CATEGORY_META = {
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

export const AVAILABLE_CATEGORIES = Object.keys(CATEGORY_META);
