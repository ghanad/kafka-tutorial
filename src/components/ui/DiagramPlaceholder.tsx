import type { ReactNode } from 'react'

interface DiagramPlaceholderProps {
  title: ReactNode
  description: ReactNode
  elements: ReactNode
}

/**
 * جای‌گذار نمودار برای بخش‌هایی که هنوز SVG اختصاصی ندارند.
 * قالب متن عمداً ثابت است تا بعداً بتوان نمودار واقعی را جای آن گذاشت.
 */
export function DiagramPlaceholder({
  title,
  description,
  elements,
}: DiagramPlaceholderProps) {
  return (
    <div className="my-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-sm leading-7 text-slate-700 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
      <p>
        [نمودار: {title} | توضیح: {description} | عناصر: {elements}]
      </p>
    </div>
  )
}
