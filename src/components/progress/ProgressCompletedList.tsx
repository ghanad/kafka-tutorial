import { CheckCircle2 } from 'lucide-react'
import { Callout } from '../ui/Callout'
import { toPersianDigits } from '../../utils/persianDigits'
import type { LessonMeta } from '../../content/courses'
import { getLessonHref } from '../../hooks/useProgressOverview'
import { ProgressLessonRow } from './ProgressLessonRow'

interface ProgressCompletedListProps {
  lessons: LessonMeta[]
  emptyText: string
}

export function ProgressCompletedList({ lessons, emptyText }: ProgressCompletedListProps) {
  if (lessons.length === 0) {
    return <Callout variant="info">{emptyText}</Callout>
  }

  return (
    <ul className="space-y-2">
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <ProgressLessonRow
            to={getLessonHref(lesson)}
            icon={
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
            }
            title={lesson.title}
            meta={`${toPersianDigits(lesson.readingTime)} دقیقه`}
          />
        </li>
      ))}
    </ul>
  )
}
