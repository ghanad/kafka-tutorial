import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Info, X } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { FontSettingsPanel, TypographyPreview } from './FontSettingsPanel'
import { TypographyMark } from './TypographyMark'

interface FontSettingsModalProps {
  open: boolean
  onClose: () => void
}

export function FontSettingsModal({ open, onClose }: FontSettingsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  useFocusTrap(open, dialogRef)

  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)

    // Prevent background scrolling while modal is open
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      document.body.style.overflow = originalOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-md sm:p-5"
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="font-settings-modal-title"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-hero border border-slate-200/80 bg-white shadow-modal dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200/80 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div
            aria-hidden="true"
            className="surface-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-10 -top-16 h-40 w-40 rounded-full bg-primary-500/10 blur-2xl dark:bg-primary-400/10"
          />
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-600/25 ring-1 ring-white/20">
                <TypographyMark className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="eyebrow">شخصی‌سازی خوانایی</p>
                <h2
                  id="font-settings-modal-title"
                  className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg"
                >
                  قلم و اندازه متن
                </h2>
                <p className="mt-0.5 text-[11px] leading-5 text-slate-500 dark:text-slate-400 sm:text-xs">
                  اندازه، خانواده قلم و فاصله خطوط را همان‌جا ببینید.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="بستن پنجره تنظیمات"
              className="rounded-full border border-slate-200 bg-white/70 p-2 text-slate-500 backdrop-blur transition-colors duration-150 ease-soft hover:bg-white hover:text-slate-700 motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="p-5 sm:p-6">
            <FontSettingsPanel showPreview={false} />
          </div>

          <aside className="border-t border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40 lg:border-s lg:border-t-0 lg:border-s-slate-200/80">
            <div className="space-y-4 lg:sticky lg:top-0">
              <TypographyPreview />
              <p className="flex items-start gap-2 rounded-control bg-white/70 p-3 text-[11px] leading-6 text-slate-500 ring-1 ring-slate-200/80 dark:bg-slate-900/60 dark:text-slate-400 dark:ring-slate-800">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-500 dark:text-primary-400"
                  aria-hidden="true"
                />
                این تنظیمات فقط روی همین مرورگر ذخیره می‌شود و به حساب شما وابسته نیست.
              </p>
              <p className="text-center text-[10px] text-slate-400 dark:text-slate-500">
                برای بستن،{' '}
                <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                  Esc
                </kbd>{' '}
                را بزنید.
              </p>
            </div>
          </aside>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
