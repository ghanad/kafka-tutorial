import { useEffect } from 'react'
import type { Course } from '../content/courses'
import { siteConfig } from '../content/site'
import { useProgressOverview } from '../hooks/useProgressOverview'
import { ProgressBreadcrumb } from '../components/progress/ProgressBreadcrumb'
import { ProgressSummaryHeader } from '../components/progress/ProgressSummaryHeader'
import { ProgressStatsCards } from '../components/progress/ProgressStatsCards'
import { ProgressOverviewCard } from '../components/progress/ProgressOverviewCard'
import { ProgressDetailsTabs } from '../components/progress/ProgressDetailsTabs'
import { ProgressTypographyCard } from '../components/progress/ProgressTypographyCard'
import { ProgressBackupCard } from '../components/progress/ProgressBackupCard'

export function ProgressPage({ course }: { course?: Course }) {
  const overview = useProgressOverview(course)

  useEffect(() => {
    const previousTitle = document.title
    document.title = course
      ? `پیشرفت ${course.shortTitle} | ${siteConfig.name}`
      : `پیشرفت من | ${siteConfig.name}`
    return () => {
      document.title = previousTitle
    }
  }, [course])

  return (
    <div className="mx-auto max-w-5xl">
      <ProgressBreadcrumb course={course} />

      <ProgressSummaryHeader
        course={course}
        progressPercent={overview.progressPercent}
        completedCount={overview.completedCount}
        publishedCount={overview.scopePublished.length}
      />

      <ProgressStatsCards
        completedCount={overview.completedCount}
        bookmarkCount={overview.bookmarkedLessons.length}
        noteCount={overview.notedLessons.length}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="min-w-0 space-y-6">
          <ProgressOverviewCard
            course={course}
            completedLessons={overview.completedLessons}
            completedSet={overview.completedSet}
          />

          <ProgressDetailsTabs
            course={course}
            completed={overview.completed}
            bookmarkedLessons={overview.bookmarkedLessons}
            notedLessons={overview.notedLessons}
          />
        </div>

        <aside className="min-w-0 space-y-6">
          <ProgressTypographyCard />
          <ProgressBackupCard />
        </aside>
      </div>
    </div>
  )
}
