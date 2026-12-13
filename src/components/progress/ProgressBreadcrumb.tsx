import { Link } from 'react-router-dom'
import { getCoursePath } from '../../content/courses'
import type { Course } from '../../content/courses'

export function ProgressBreadcrumb({ course }: { course?: Course }) {
  return (
    <nav
      aria-label="مسیر صفحه"
      className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
    >
      <Link
        to="/"
        className="transition-colors hover:text-primary-600 dark:hover:text-primary-300"
      >
        همه دوره‌ها
      </Link>
      <span aria-hidden="true">/</span>
      {course ? (
        <>
          <Link
            to={getCoursePath(course)}
            className="transition-colors hover:text-primary-600 dark:hover:text-primary-300"
          >
            {course.shortTitle}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">پیشرفت</span>
        </>
      ) : (
        <span className="font-semibold text-slate-700 dark:text-slate-200">پیشرفت من</span>
      )}
    </nav>
  )
}
