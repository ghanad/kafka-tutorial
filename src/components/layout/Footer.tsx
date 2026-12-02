import { Link } from 'react-router-dom'
import { courses, getCoursePath, getCoursePublishedLessons, getLessonPath } from '../../content/courses'
import { siteConfig } from '../../content/site'
import { Ltr } from '../ui/Ltr'
import { SiteLogo } from '../ui/SiteLogo'

export function Footer() {
  const firstCourse = courses[0]
  const firstLesson = firstCourse ? getCoursePublishedLessons(firstCourse)[0] : undefined

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3">
          <SiteLogo className="h-8 w-8 shrink-0" />
          <div>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {siteConfig.name}
            </p>
            <p className="mt-1 max-w-md text-xs leading-6 text-slate-600 dark:text-slate-400">
              {siteConfig.tagline}. مطالعه بدون ورود آزاد است؛ پیشرفت مهمان در
              همین مرورگر می‌ماند و با ورود با گوگل، یادداشت‌ها و پیشرفت شما روی
              حساب شخصی‌تان ذخیره می‌شود.
            </p>
          </div>
        </div>

        <nav aria-label="پیوندهای پاورقی" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            to="/"
            className="text-xs font-medium text-slate-600 transition-colors duration-150 ease-soft hover:text-primary-600 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-primary-300"
          >
            همه دوره‌ها
          </Link>
          {courses.map((course) => (
            <Link
              key={course.id}
              to={getCoursePath(course)}
              className="text-xs font-medium text-slate-600 transition-colors duration-150 ease-soft hover:text-primary-600 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-primary-300"
            >
              {course.shortTitle}
            </Link>
          ))}
          {firstCourse && firstLesson && (
            <Link
              to={getLessonPath(firstCourse, firstLesson)}
              className="text-xs font-medium text-slate-600 transition-colors duration-150 ease-soft hover:text-primary-600 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-primary-300"
            >
              شروع یادگیری
            </Link>
          )}
          <Link
            to="/progress"
            className="text-xs font-medium text-slate-600 transition-colors duration-150 ease-soft hover:text-primary-600 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-primary-300"
          >
            پیشرفت من
          </Link>
          <span className="text-xs text-slate-500 dark:text-slate-500">
            ساخته‌شده با <Ltr>React</Ltr> و <Ltr>Tailwind CSS</Ltr>
          </span>
        </nav>
      </div>
    </footer>
  )
}
