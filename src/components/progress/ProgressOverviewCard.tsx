import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'
import {
  courses,
  getCourseProgressPath,
  getCourseSections,
} from '../../content/courses'
import type { Course } from '../../content/courses'
import { toPersianDigits } from '../../utils/persianDigits'
import { getCourseProgress } from '../../utils/progress'

interface ProgressOverviewCardProps {
  course?: Course
  completedLessons: string[]
  completedSet: Set<string>
}

export function ProgressOverviewCard({
  course,
  completedLessons,
  completedSet,
}: ProgressOverviewCardProps) {
  const scopeSections = course ? getCourseSections(course) : null

  return (
    <section aria-labelledby="section-progress-title">
      <Card>
        <CardHeader className="border-b border-slate-200/80 dark:border-slate-800">
          <CardTitle id="section-progress-title">
            {course ? 'پیشرفت فصل‌ها' : 'پیشرفت دوره‌ها'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-5">
          {scopeSections
            ? scopeSections.map((section) => {
                const published = section.lessons.filter(
                  (lesson) => lesson.status === 'published',
                )
                const done = published.filter((lesson) =>
                  completedSet.has(lesson.id),
                ).length
                const percent =
                  published.length > 0 ? Math.round((done / published.length) * 100) : 0

                return (
                  <div key={section.id}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {section.title}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {published.length > 0
                          ? `${toPersianDigits(done)}/${toPersianDigits(published.length)}`
                          : 'به‌زودی'}
                      </span>
                    </div>
                    <ProgressBar
                      value={percent}
                      label={`پیشرفت ${section.title}`}
                      className="[&>div:first-child]:h-1.5"
                    />
                  </div>
                )
              })
            : courses.map((courseItem) => {
                const courseProgress = getCourseProgress(courseItem, completedLessons)

                return (
                  <Link
                    key={courseItem.id}
                    to={getCourseProgressPath(courseItem)}
                    className="block rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {courseItem.shortTitle}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {courseProgress.published > 0
                          ? `${toPersianDigits(courseProgress.completed)}/${toPersianDigits(courseProgress.published)}`
                          : 'به‌زودی'}
                      </span>
                    </div>
                    <ProgressBar
                      value={courseProgress.percent}
                      label={`پیشرفت ${courseItem.shortTitle}`}
                      className="[&>div:first-child]:h-1.5"
                    />
                  </Link>
                )
              })}
        </CardContent>
      </Card>
    </section>
  )
}
