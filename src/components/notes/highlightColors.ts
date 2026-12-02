import type { HighlightColor } from '../../store/useAppStore'

export interface HighlightColorOption {
  id: HighlightColor
  label: string
  swatch: string
  dot: string
}

export const HIGHLIGHT_COLOR_OPTIONS: HighlightColorOption[] = [
  {
    id: 'yellow',
    label: 'زرد',
    swatch: 'bg-yellow-300 dark:bg-yellow-400/80',
    dot: 'bg-yellow-400 dark:bg-yellow-300',
  },
  {
    id: 'green',
    label: 'سبز',
    swatch: 'bg-emerald-300 dark:bg-emerald-400/80',
    dot: 'bg-emerald-400 dark:bg-emerald-300',
  },
  {
    id: 'blue',
    label: 'آبی',
    swatch: 'bg-sky-300 dark:bg-sky-400/80',
    dot: 'bg-sky-400 dark:bg-sky-300',
  },
  {
    id: 'pink',
    label: 'صورتی',
    swatch: 'bg-rose-300 dark:bg-rose-400/80',
    dot: 'bg-rose-400 dark:bg-rose-300',
  },
]

export function getHighlightColorOption(color: HighlightColor): HighlightColorOption {
  return (
    HIGHLIGHT_COLOR_OPTIONS.find((option) => option.id === color) ??
    HIGHLIGHT_COLOR_OPTIONS[0]
  )
}

export const HIGHLIGHT_RECT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-yellow-200/70 dark:bg-yellow-400/25',
  green: 'bg-emerald-200/70 dark:bg-emerald-400/25',
  blue: 'bg-sky-200/70 dark:bg-sky-400/25',
  pink: 'bg-rose-200/70 dark:bg-rose-400/25',
}

export const HIGHLIGHT_RECT_ACTIVE_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-yellow-300/90 dark:bg-yellow-400/40',
  green: 'bg-emerald-300/90 dark:bg-emerald-400/40',
  blue: 'bg-sky-300/90 dark:bg-sky-400/40',
  pink: 'bg-rose-300/90 dark:bg-rose-400/40',
}
