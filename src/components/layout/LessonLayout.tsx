import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Copy,
  FileText,
  Home,
  ChevronDown,
  ListTree,
  RotateCcw,
  X,
} from 'lucide-react'
import { getCoursePath, getLessonPath } from '../../content/courses'
import type { Course, CourseSection, LessonMeta } from '../../content/courses'
import type { LessonContent } from '../../content/lessons/types'
import { useAppStore } from '../../store/useAppStore'
import { cn } from '../../utils/cn'
import { copyTextToClipboard } from '../../utils/clipboard'
import { extractLessonText } from '../../utils/lessonText'
import { toPersianDigits } from '../../utils/persianDigits'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { Card, CardContent } from '../ui/Card'
import { Ltr } from '../ui/Ltr'
import { InlineNotesLayer } from '../notes/InlineNotesLayer'
import type { InlineNotesLayerHandle } from '../notes/InlineNotesLayer'
import { LessonNotes } from './LessonNotes'

interface TocItem {
  id: string
  text: string
  level: number
}

function LessonContentFallback() {
  return (
    <div className="space-y-4" role="status" aria-live="polite">
      <span className="sr-only">در حال بارگذاری محتوای درس…</span>
      <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
      <div className="h-4 w-full animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
      <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
      <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
    </div>
  )
}

interface LessonContentRendererProps {
  Content: ComponentType
  onReady: () => void
}

function LessonContentRenderer({ Content, onReady }: LessonContentRendererProps) {
  useEffect(() => {
    onReady()
  }, [onReady])

  return <Content />
}

interface LessonLayoutProps {
  course: Course
  lesson: LessonMeta
  section?: CourseSection
  content?: LessonContent
  previousLesson?: LessonMeta
  nextLesson?: LessonMeta
}

export function LessonLayout({
  course,
  lesson,
  section,
  content,
  previousLesson,
  nextLesson,
}: LessonLayoutProps) {
  const shouldReduceMotion = useReducedMotion()
  const contentRef = useRef<HTMLDivElement>(null)
  const inlineNotesRef = useRef<InlineNotesLayerHandle>(null)
  const [toc, setToc] = useState<TocItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [contentReady, setContentReady] = useState(0)
  const [lessonCopied, setLessonCopied] = useState(false)
  const copyTimer = useRef<number | undefined>(undefined)
  const notifyContentReady = useCallback(() => setContentReady((value) => value + 1), [])

  const completedLessons = useAppStore((state) => state.completedLessons)
  const bookmarks = useAppStore((state) => state.bookmarks)
  const hasNote = useAppStore(
    (state) =>
      Boolean(state.notes[lesson.id]?.trim()) ||
      Boolean(state.inlineNotes[lesson.id]?.length),
  )
  const toggleLessonComplete = useAppStore((state) => state.toggleLessonComplete)
  const toggleBookmark = useAppStore((state) => state.toggleBookmark)
  const tocCollapsed = useAppStore((state) => state.tocCollapsed)
  const toggleTocCollapsed = useAppStore((state) => state.toggleTocCollapsed)
  const setTocCollapsed = useAppStore((state) => state.setTocCollapsed)

  const isCompleted = completedLessons.includes(lesson.id)
  const isBookmarked = bookmarks.includes(lesson.id)
  const sectionIndex = section
    ? course.sections.findIndex((item) => item.id === section.id)
    : -1

  useEffect(() => {
    return () => {
      if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current)
    }
  }, [])

  async function copyLessonText() {
    const root = contentRef.current
    if (!root || contentReady === 0) return

    const body = extractLessonText(root)
    if (!body) return
    const text = `${lesson.title}\n\n${body}`

    try {
      await copyTextToClipboard(text)
      setLessonCopied(true)
      if (copyTimer.current !== undefined) window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setLessonCopied(false), 2000)
    } catch {
      setLessonCopied(false)
    }
  }

  function scrollToNotes() {
    const el = document.getElementById('lesson-notes')
    if (el) {
      el.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
      if (!hasNote) {
        const textarea = document.getElementById('lesson-note-textarea')
        if (textarea) {
          textarea.focus({ preventScroll: true })
        }
      }
    }
  }

  useEffect(() => {
    const root = contentRef.current
    if (!root) {
      setToc([])
      return
    }

    const headings = Array.from(root.querySelectorAll<HTMLHeadingElement>('h2, h3'))
    const items = headings
      .map((heading, index) => {
        if (!heading.id) {
          heading.id = `${lesson.slug}-heading-${index + 1}`
        }
        return {
          id: heading.id,
          text: heading.textContent?.trim() ?? '',
          level: heading.tagName === 'H2' ? 2 : 3,
        }
      })
      .filter((item) => item.text !== '')

    setToc(items)
    setActiveId(items[0]?.id ?? null)
  }, [lesson.slug, content, contentReady])

  useEffect(() => {
    if (toc.length === 0) return

    const headingElements = toc
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null)

    let frame = 0

    function updateActiveHeading() {
      frame = 0
      const threshold = 130
      let currentId = headingElements[0]?.id ?? null

      for (const heading of headingElements) {
        if (heading.getBoundingClientRect().top <= threshold) {
          currentId = heading.id
        } else {
          break
        }
      }

      setActiveId(currentId)
    }

    function handleScroll() {
      if (frame === 0) frame = window.requestAnimationFrame(updateActiveHeading)
    }

    updateActiveHeading()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (frame !== 0) window.cancelAnimationFrame(frame)
    }
  }, [toc])

  function jumpToHeading(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const Content = content?.Content

  const tocList =
    toc.length > 0 ? (
      <ol className="mt-3 space-y-1">
        {toc.map((item) => {
          const isActive = item.id === activeId
          return (
            <li key={item.id} className={cn(item.level === 3 && 'ps-3')}>
              <button
                type="button"
                onClick={() => jumpToHeading(item.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'w-full rounded-lg px-2 py-1.5 text-start text-xs leading-5 transition-colors',
                  isActive
                    ? 'bg-primary-50 font-bold text-primary-700 dark:bg-primary-950/60 dark:text-primary-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
                )}
              >
                {item.text}
              </button>
            </li>
          )
        })}
      </ol>
    ) : (
      <p className="mt-3 text-xs leading-6 text-slate-500 dark:text-slate-400">
        برای این درس هنوز فهرست مطالب ساخته نشده است.
      </p>
    )

  return (
    <div className={cn('mx-auto max-w-6xl', tocCollapsed && 'xl:max-w-4xl')}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5">
        <nav
          aria-label="مسیر صفحه"
          className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link
            to="/"
            className="flex items-center gap-1 transition-colors hover:text-primary-600 dark:hover:text-primary-300"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            همه دوره‌ها
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={getCoursePath(course)}
            className="transition-colors hover:text-primary-600 dark:hover:text-primary-300"
          >
            {course.shortTitle}
          </Link>
          <span aria-hidden="true">/</span>
          {section && (
            <>
              <span>{section.title}</span>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="font-semibold text-slate-700 dark:text-slate-200">{lesson.title}</span>
        </nav>

        <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {sectionIndex >= 0 && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary-700 dark:text-primary-300">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-500" aria-hidden="true" />
              فصل {toPersianDigits(sectionIndex + 1)}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {toPersianDigits(lesson.readingTime)} دقیقه مطالعه
          </span>
          {lesson.status === 'planned' && (
            <span className="font-semibold text-amber-700 dark:text-amber-300">به‌زودی</span>
          )}
        </p>
      </div>

      <article>
        <header className="border-b border-slate-200/80 pb-4 dark:border-slate-800">
          <div className="flex flex-col xl:grid xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-x-6">
            <h1 className="max-w-3xl text-balance text-[1.6rem] font-extrabold leading-[1.45] text-slate-900 dark:text-white md:text-[1.85rem] md:leading-[1.4] xl:col-start-1 xl:row-start-1 xl:self-center">
              {lesson.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300 md:mt-2 xl:col-start-1 xl:row-start-2">
              {lesson.description}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2 xl:col-start-2 xl:row-start-1 xl:mt-0 xl:self-center">
              <Button
                size="sm"
                variant={isCompleted ? 'secondary' : 'primary'}
                onClick={() => toggleLessonComplete(lesson.id)}
                startIcon={
                  isCompleted ? (
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
              >
                {isCompleted ? 'لغو تکمیل درس' : 'تکمیل درس'}
              </Button>

              <div className="flex items-center gap-1.5 border-s border-slate-200/80 ps-2 dark:border-slate-800">
                <Button
                  size="sm"
                  variant={isBookmarked ? 'secondary' : 'outline'}
                  onClick={() => toggleBookmark(lesson.id)}
                  title={isBookmarked ? 'حذف نشانک' : 'افزودن نشانک'}
                  aria-label={isBookmarked ? 'حذف نشانک' : 'افزودن نشانک'}
                  className="h-9 w-9 p-0"
                >
                  <Bookmark
                    className={cn(
                      'h-4 w-4',
                      isBookmarked && 'fill-current text-primary-600 dark:text-primary-400',
                    )}
                    aria-hidden="true"
                  />
                </Button>

                <Button
                  size="sm"
                  variant={hasNote ? 'secondary' : 'outline'}
                  onClick={scrollToNotes}
                  title={hasNote ? 'مشاهده یادداشت‌های این درس' : 'افزودن یادداشت برای این درس'}
                  aria-label={hasNote ? 'مشاهده یادداشت‌های این درس' : 'افزودن یادداشت برای این درس'}
                  className="relative h-9 w-9 p-0"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {hasNote && (
                    <span
                      className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary-600 dark:bg-primary-400"
                      aria-hidden="true"
                    />
                  )}
                </Button>

                {Content && (
                  <Button
                    size="sm"
                    variant={lessonCopied ? 'secondary' : 'outline'}
                    onClick={copyLessonText}
                    title={lessonCopied ? 'متن درس کپی شد' : 'کپی کردن متن درس'}
                    aria-label={lessonCopied ? 'متن درس کپی شد' : 'کپی کردن متن درس'}
                    className="h-9 w-9 p-0"
                  >
                    {lessonCopied ? (
                      <Check
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Button>
                )}

                <Button
                  size="sm"
                  variant={tocCollapsed ? 'outline' : 'secondary'}
                  onClick={toggleTocCollapsed}
                  aria-expanded={!tocCollapsed}
                  aria-controls={tocCollapsed ? undefined : 'lesson-toc'}
                  title={
                    tocCollapsed
                      ? 'نمایش فهرست مطالب درس'
                      : 'پنهان کردن فهرست مطالب برای مطالعه متمرکز'
                  }
                  aria-label={tocCollapsed ? 'نمایش فهرست مطالب درس' : 'پنهان کردن فهرست مطالب درس'}
                  className="h-9 w-9 p-0"
                >
                  <ListTree className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div
          className={cn(
            'mt-6 grid gap-6',
            !tocCollapsed && 'xl:grid-cols-[minmax(0,1fr)_16rem]',
          )}
        >
          <div className="relative min-w-0 scroll-mt-24" id="lesson-content-start">
            {Content ? (
              <div ref={contentRef} className="lesson-prose">
                <Suspense fallback={<LessonContentFallback />}>
                  <LessonContentRenderer Content={Content} onReady={notifyContentReady} />
                </Suspense>
              </div>
            ) : (
              <Card>
                <CardContent className="p-5 sm:p-6">
                  <Callout variant="info" title="این درس هنوز منتشر نشده است">
                    ساختار این درس در برنامه دوره ثبت شده و محتوای کامل آن در گام‌های
                    بعدی اضافه می‌شود. تا آن زمان می‌توانید از درس‌های منتشرشده
                    استفاده کنید.
                  </Callout>
                </CardContent>
              </Card>
            )}

            {Content && (
              <InlineNotesLayer
                ref={inlineNotesRef}
                lessonId={lesson.id}
                contentRef={contentRef}
              />
            )}
          </div>

          {!tocCollapsed && (
            <aside id="lesson-toc" className="order-first xl:order-none">
              <div className="space-y-3 xl:sticky xl:top-20">
                <nav aria-label="فهرست مطالب درس" className="xl:hidden">
                  <details className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 shadow-soft dark:border-slate-800 dark:bg-slate-900/70">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-4 focus-visible:outline-none">
                      <span className="flex items-center gap-2">
                        <ListTree className="h-4 w-4 text-primary-500" aria-hidden="true" />
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          در این درس
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {toPersianDigits(toc.length)} سرفصل
                        </span>
                      </span>
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
                      {tocList}
                    </div>
                  </details>
                </nav>

                <nav
                  aria-label="فهرست مطالب درس"
                  className="hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900/70 xl:block"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <ListTree className="h-4 w-4 text-primary-500" aria-hidden="true" />
                      <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        در این درس
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTocCollapsed(true)}
                      aria-label="بستن فهرست مطالب درس"
                      title="بستن فهرست مطالب درس"
                      className="-me-1 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {tocList}
                </nav>
              </div>
            </aside>
          )}
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.3 }}
          className="mt-8"
        >
          <LessonNotes
            lessonId={lesson.id}
            onOpenInlineNote={(noteId) => inlineNotesRef.current?.openNote(noteId)}
          />
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.3 }}
          className="mt-8"
        >
          <Card>
            <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">وضعیت این درس</p>
                <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  با تکمیل درس، پیشرفت شما در حافظه مرورگر ذخیره می‌شود و در صفحه
                  «پیشرفت من» قابل مشاهده است.
                </p>
              </div>
              <Button
                variant={isCompleted ? 'outline' : 'primary'}
                size="sm"
                onClick={() => toggleLessonComplete(lesson.id)}
                startIcon={
                  isCompleted ? (
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  )
                }
              >
                {isCompleted ? 'علامت‌گذاری به‌عنوان ناتمام' : 'علامت‌گذاری به‌عنوان تکمیل‌شده'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <nav aria-label="درس قبلی و بعدی" className="mt-6 grid gap-3 sm:grid-cols-2">
          {previousLesson ? (
            <Link
              to={getLessonPath(course, previousLesson)}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
            >
              <ArrowRight
                className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  درس قبلی
                </span>
                <span className="mt-0.5 block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                  {previousLesson.title}
                </span>
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 p-4 opacity-60 dark:border-slate-800">
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                درس قبلی وجود ندارد
              </span>
            </div>
          )}

          {nextLesson ? (
            <Link
              to={getLessonPath(course, nextLesson)}
              className="group flex items-center justify-end gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 text-end transition-colors hover:border-primary-300 hover:bg-primary-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-primary-700 dark:hover:bg-primary-950/30"
            >
              <span className="min-w-0">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  درس بعدی
                </span>
                <span className="mt-0.5 block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                  {nextLesson.title}
                </span>
              </span>
              <ArrowLeft
                className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <div className="flex items-center justify-end gap-3 rounded-2xl border border-dashed border-slate-200 p-4 opacity-60 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                درس بعدی وجود ندارد
              </span>
              <ArrowLeft className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            </div>
          )}
        </nav>

        <p className="mt-8 text-center text-[11px] leading-6 text-slate-400 dark:text-slate-500">
          این درس بخشی از دوره <Ltr>{course.shortTitle}</Ltr> است. همه داده‌ها فقط در همین
          مرورگر نگهداری می‌شوند.
        </p>
      </article>
    </div>
  )
}
