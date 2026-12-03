import { cn } from '../../utils/cn'

interface TypographyMarkProps {
  className?: string
}

/**
 * Hand-drawn "Aa" specimen used as the typography settings mark.
 * Strokes inherit `currentColor` so it works on light, dark, and gradient
 * backgrounds without extra assets.
 */
export function TypographyMark({ className }: TypographyMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <path
        d="M8 5 3.4 19M8 5l4.6 14M5.4 14.6h5.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.4" cy="16.2" r="2.8" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M20.2 13.4V19"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="20.6" cy="5.4" r="1.15" fill="currentColor" />
    </svg>
  )
}
