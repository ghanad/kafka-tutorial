import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, CheckCircle2, Sparkles } from 'lucide-react'
import { Badge } from '../components/ui/Badge'
import { buttonClasses } from '../components/ui/buttonStyles'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Ltr } from '../components/ui/Ltr'
import { ProgressBar } from '../components/ui/ProgressBar'
import { getCourseIcon } from '../components/ui/courseIcons'
import {
  allLessons,
  courses,
  findLessonById,
  getCoursePath,
  getCourseProgressPath,
  getCoursePublishedLessons,
  getLessonPath,
  publishedLessons,
} from '../content/courses'
import { siteConfig } from '../content/site'
import { useAppStore } from '../store/useAppStore'
import { toPersianDigits } from '../utils/persianDigits'
import { getCourseProgress, getProgressPercent } from '../utils/progress'

export function CoursesPage() {
  const completedLessons = useAppStore((state) => state.completedLessons)
  const lastVisitedLessonId = useAppStore((state) => state.lastVisitedLesson)
  const lastLesson = lastVisitedLessonId ? findLessonById(lastVisitedLessonId) : undefined
  const lastCourse = lastLesson
    ? courses.find((course) => course.id === lastLesson.courseId)
    : undefined
  const continueTarget =
    lastCourse && lastLesson?.status === 'published'
      ? { course: lastCourse, lesson: lastLesson }
      : undefined
  const overallProgress = getProgressPercent(completedLessons)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${siteConfig.name} | ${siteConfig.tagline}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="mx-auto max-w-6xl">
      <section className="relative overflow-hidden rounded-hero border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="surface-grid absolute inset-0 opacity-50 dark:opacity-30" aria-hidden="true" />

        <div className="relative p-6 sm:p-8 lg:p-10">
          <div className="max-w-3xl">
            <Badge variant="primary" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {siteConfig.tagline}
            </Badge>

            <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.35] text-slate-900 dark:text-white sm:text-4xl xl:text-[2.75rem]">
              {siteConfig.name}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-600 dark:text-slate-300 sm:text-base">
              {siteConfig.description} هر دوره مسیر مستقل خودش را دارد و همه درس‌ها
              فارسی، تعاملی و کاملاً آفلاین هستند.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {continueTarget ? (
                <Link
                  to={getLessonPath(continueTarget.course, continueTarget.lesson)}
                  className={buttonClasses({ size: 'lg' })}
                >
                  ادامه یادگیری
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : courses[0] ? (
                <Link to={getCoursePath(courses[0])} className={buttonClasses({ size: 'lg' })}>
                  شروع یادگیری
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              <Link
                to="/progress"
                className={buttonClasses({ variant: 'outline', size: 'lg' })}
              >
                پیشرفت من
              </Link>
            </div>

            {continueTarget && (
              <p className="mt-3 text-xs leading-6 text-slate-600 dark:text-slate-400">
                آخرین درس باز‌شده:{' '}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {continueTarget.lesson.title}
                </span>{' '}
                در دوره {continueTarget.course.shortTitle}
              </p>
            )}

            <div className="mt-8 grid max-w-lg grid-cols-3 overflow-hidden rounded-card border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60">
              {[
                { value: toPersianDigits(courses.length), label: 'دوره' },
                { value: toPersianDigits(publishedLessons.length), label: 'درس آماده' },
                { value: '۱۰۰٪', label: 'بدون اینترنت' },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={
                    index === 0
                      ? 'px-3 py-3 text-center'
                      : 'border-s border-slate-200 px-3 py-3 text-center dark:border-slate-800'
                  }
                >
                  <p className="text-lg font-extrabold text-primary-700 dark:text-primary-200">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {completedLessons.length > 0 && (
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  شما {toPersianDigits(completedLessons.length)} درس را تکمیل کرده‌اید و
                  پیشرفت کلی {toPersianDigits(overallProgress)}٪ است.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="courses-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <p className="eyebrow">دوره‌ها</p>
            <h2 id="courses-title" className="section-title mt-2">
              مسیر یادگیری خود را انتخاب کنید
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
              هر دوره ساختار مستقل دارد و پیشرفت آن جداگانه محاسبه می‌شود.
            </p>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {toPersianDigits(allLessons.length)} درس ثبت‌شده در{' '}
            {toPersianDigits(courses.length)} دوره
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const Icon = getCourseIcon(course.icon)
            const published = getCoursePublishedLessons(course)
            const progress = getCourseProgress(course, completedLessons)
            const courseContinue =
              continueTarget?.course.id === course.id ? continueTarget.lesson : undefined

            return (
              <Card key={course.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-card bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-200">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <Badge variant="neutral" size="sm">
                      {course.level}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2">
                    <Link
                      to={getCoursePath(course)}
                      className="transition-colors duration-150 ease-soft hover:text-primary-700 motion-reduce:transition-none dark:hover:text-primary-300"
                    >
                      {course.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {course.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="mt-auto space-y-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {toPersianDigits(course.sections.length)} فصل
                    </span>
                    <span>{toPersianDigits(published.length)} درس آماده</span>
                    <span className="font-bold text-primary-700 dark:text-primary-300">
                      {toPersianDigits(progress.percent)}٪
                    </span>
                  </div>
                  <ProgressBar
                    value={progress.percent}
                    label={`پیشرفت ${course.shortTitle}`}
                  />

                  {courseContinue && (
                    <Link
                      to={getLessonPath(course, courseContinue)}
                      className="flex items-center gap-1.5 text-xs font-medium text-primary-700 transition-colors duration-150 ease-soft hover:text-primary-800 motion-reduce:transition-none dark:text-primary-300 dark:hover:text-primary-200"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="truncate">ادامه: {courseContinue.title}</span>
                    </Link>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      to={getCoursePath(course)}
                      className={buttonClasses({ size: 'sm' })}
                    >
                      ورود به دوره
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to={getCourseProgressPath(course)}
                      className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                    >
                      پیشرفت دوره
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      <p className="mt-10 text-center text-xs leading-6 text-slate-600 dark:text-slate-400">
        <Ltr>{siteConfig.name}</Ltr> — مطالعه آزاد است؛ برای ذخیره‌ی یادداشت‌ها با
        گوگل وارد شوید.
      </p>
    </div>
  )
}
