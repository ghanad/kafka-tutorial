import { Tabs } from '../ui/Tabs'
import type { Course, LessonMeta } from '../../content/courses'
import { toPersianDigits } from '../../utils/persianDigits'
import type { NotedLesson } from '../../hooks/useProgressOverview'
import { ProgressCompletedList } from './ProgressCompletedList'
import { ProgressBookmarksList } from './ProgressBookmarksList'
import { ProgressNotesList } from './ProgressNotesList'

interface ProgressDetailsTabsProps {
  course?: Course
  completed: LessonMeta[]
  bookmarkedLessons: LessonMeta[]
  notedLessons: NotedLesson[]
}

export function ProgressDetailsTabs({
  course,
  completed,
  bookmarkedLessons,
  notedLessons,
}: ProgressDetailsTabsProps) {
  return (
    <section aria-labelledby="details-title">
      <h2 id="details-title" className="sr-only">
        جزئیات پیشرفت
      </h2>
      <Tabs
        ariaLabel="جزئیات پیشرفت"
        items={[
          {
            id: 'completed',
            label: `تکمیل‌شده‌ها (${toPersianDigits(completed.length)})`,
            content: (
              <ProgressCompletedList
                lessons={completed}
                emptyText={
                  course
                    ? 'هنوز درسی از این دوره را تکمیل نکرده‌اید. از صفحه دوره شروع کنید.'
                    : 'هنوز درسی را تکمیل نکرده‌اید. از صفحه اصلی شروع کنید.'
                }
              />
            ),
          },
          {
            id: 'bookmarks',
            label: `نشانک‌ها (${toPersianDigits(bookmarkedLessons.length)})`,
            content: (
              <ProgressBookmarksList
                lessons={bookmarkedLessons}
                emptyText="هنوز نشانکی اضافه نکرده‌اید. در هر درس می‌توانید نشانک بگذارید."
              />
            ),
          },
          {
            id: 'notes',
            label: `یادداشت‌ها (${toPersianDigits(notedLessons.length)})`,
            content: (
              <ProgressNotesList
                items={notedLessons}
                emptyText="هنوز برای هیچ درسی یادداشتی ثبت نکرده‌اید. در صفحه هر درس، متن یا پاراگراف موردنظر را انتخاب کنید و همان‌جا یادداشت بگذارید."
              />
            ),
          },
        ]}
      />
    </section>
  )
}
