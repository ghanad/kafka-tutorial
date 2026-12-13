import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface ProgressLessonRowProps {
  to: string
  icon: ReactNode
  title: string
  meta?: string
}

const rowClass =
  'flex items-center gap-3 rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:hover:border-primary-700 dark:hover:bg-primary-950/30'

export function ProgressLessonRow({ to, icon, title, meta }: ProgressLessonRowProps) {
  return (
    <Link to={to} className={rowClass}>
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1 text-sm font-bold text-slate-800 dark:text-slate-100">
        {title}
      </span>
      {meta && <span className="shrink-0 text-xs text-slate-500">{meta}</span>}
    </Link>
  )
}
