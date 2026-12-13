import { Bookmark } from 'lucide-react'
import { Callout } from '../ui/Callout'
import type { LessonMeta } from '../../content/courses'
import { getLessonHref } from '../../hooks/useProgressOverview'
import { ProgressLessonRow } from './ProgressLessonRow'

interface ProgressBookmarksListProps {
  lessons: LessonMeta[]
  emptyText: string
}

export function ProgressBookmarksList({ lessons, emptyText }: ProgressBookmarksListProps) {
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
              <Bookmark
                className="h-5 w-5 shrink-0 fill-current text-primary-500"
                aria-hidden="true"
              />
            }
            title={lesson.title}
          />
        </li>
      ))}
    </ul>
  )
}
