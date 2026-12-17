const categoryMeta = {
  keyboards: { label: 'Клавиатуры', icon: '⌨' },
  mice: { label: 'Мыши и трекпады', icon: '◉' },
  monitors: { label: 'Мониторы', icon: '▣' },
  audio: { label: 'Аудио', icon: '◖' },
  cameras: { label: 'Камеры', icon: '◎' },
}

export const categoryOptions = Object.entries(categoryMeta).map(
  ([value, { label }]) => ({ value, label }),
)

export function getCategoryMeta(category) {
  return categoryMeta[category]
}
