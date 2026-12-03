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
    swatch: 'bg-yellow-300 dark:bg-yellow-500/90',
    dot: 'bg-yellow-300 dark:bg-yellow-500',
  },
  {
    id: 'green',
    label: 'سبز',
    swatch: 'bg-emerald-300 dark:bg-emerald-500/90',
    dot: 'bg-emerald-300 dark:bg-emerald-500',
  },
  {
    id: 'blue',
    label: 'آبی',
    swatch: 'bg-sky-300 dark:bg-sky-500/90',
    dot: 'bg-sky-300 dark:bg-sky-500',
  },
  {
    id: 'pink',
    label: 'صورتی',
    swatch: 'bg-rose-300 dark:bg-rose-500/90',
    dot: 'bg-rose-300 dark:bg-rose-500',
  },
]

export function getHighlightColorOption(color: HighlightColor): HighlightColorOption {
  return (
    HIGHLIGHT_COLOR_OPTIONS.find((option) => option.id === color) ??
    HIGHLIGHT_COLOR_OPTIONS[0]
  )
}

// The highlight layer is composited with `mix-blend-multiply` in light mode and
// `mix-blend-screen` in dark mode (see InlineNotesLayer). So light mode uses a
// soft pastel that tints the paper while keeping the glyphs dark, and dark mode
// uses a deep shade that gently lifts the dark surface without dimming the text.
export const HIGHLIGHT_RECT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-yellow-200 dark:bg-yellow-900',
  green: 'bg-emerald-200 dark:bg-emerald-900',
  blue: 'bg-sky-200 dark:bg-sky-900',
  pink: 'bg-rose-200 dark:bg-rose-900',
}

export const HIGHLIGHT_RECT_ACTIVE_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-yellow-300 dark:bg-yellow-800',
  green: 'bg-emerald-300 dark:bg-emerald-800',
  blue: 'bg-sky-300 dark:bg-sky-800',
  pink: 'bg-rose-300 dark:bg-rose-800',
}
