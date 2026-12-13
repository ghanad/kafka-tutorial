import { Link } from 'react-router-dom'
import { FileText, PencilLine } from 'lucide-react'
import { Callout } from '../ui/Callout'
import { toPersianDigits } from '../../utils/persianDigits'
import { previewQuote } from '../../utils/inlineNoteAnchor'
import { getLessonHref } from '../../hooks/useProgressOverview'
import type { NotedLesson } from '../../hooks/useProgressOverview'

interface ProgressNotesListProps {
  items: NotedLesson[]
  emptyText: string
}

export function ProgressNotesList({ items, emptyText }: ProgressNotesListProps) {
  if (items.length === 0) {
    return <Callout variant="info">{emptyText}</Callout>
  }

  return (
    <ul className="space-y-3">
      {items.map(({ lesson, note, anchors }) => (
        <li key={lesson.id}>
          <Link
            to={getLessonHref(lesson)}
            className="group block rounded-xl border border-slate-200/80 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <FileText
                  className="h-4 w-4 shrink-0 text-indigo-500"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {lesson.title}
                </span>
              </div>
              <span className="shrink-0 text-xs text-slate-500">
                {toPersianDigits(lesson.readingTime)} دقیقه
              </span>
            </div>
            {note && (
              <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                {note}
              </p>
            )}
            {anchors.length > 0 && (
              <p className="mt-2 flex items-start gap-1.5 text-xs leading-6 text-amber-700 dark:text-amber-300">
                <PencilLine className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">
                  {toPersianDigits(anchors.length)} یادداشت روی متن: «
                  {previewQuote(anchors[anchors.length - 1].anchor.quote, 70)}»
                </span>
              </p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
