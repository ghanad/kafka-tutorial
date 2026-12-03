import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  Menu,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useActiveCourse } from '../../hooks/useActiveCourse'
import { useTheme } from '../../hooks/useTheme'
import { useLessonSearch } from '../../hooks/useLessonSearch'
import {
  courses,
  getCoursePath,
  getCourseProgressPath,
  getCoursePublishedLessons,
  getLessonPath,
} from '../../content/courses'
import { siteConfig } from '../../content/site'
import { useAppStore } from '../../store/useAppStore'
import { cn } from '../../utils/cn'
import { toPersianDigits } from '../../utils/persianDigits'
import { getProgressPercent } from '../../utils/progress'
import { LoginButton } from '../auth/LoginButton'
import { buttonClasses } from '../ui/buttonStyles'
import { FontSettingsModal } from '../ui/FontSettingsModal'
import { Ltr } from '../ui/Ltr'
import { ProgressBar } from '../ui/ProgressBar'
import { SiteLogo } from '../ui/SiteLogo'
import { TypographyMark } from '../ui/TypographyMark'

interface HeaderProps {
  onOpenSidebar: () => void
}

interface HeaderSearchProps {
  autoFocus?: boolean
  onNavigate?: () => void
}

function HeaderSearch({ autoFocus = false, onNavigate }: HeaderSearchProps) {
  const navigate = useNavigate()
  const inputId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const results = useLessonSearch(query)
  const showResults = searchOpen && query.trim() !== ''

  useEffect(() => {
    if (!searchOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setSearchOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSearchOpen(false)
        inputRef.current?.blur()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [searchOpen])

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  function closeSearch() {
    setQuery('')
    setSearchOpen(false)
    onNavigate?.()
  }

  function openFirstResult() {
    const firstResult = results[0]
    if (!firstResult) return
    setQuery('')
    setSearchOpen(false)
    navigate(getLessonPath(firstResult.course, firstResult.lesson))
    onNavigate?.()
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        جستجوی درس
      </label>
      <Search
        className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setSearchOpen(true)
        }}
        onFocus={() => setSearchOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') openFirstResult()
        }}
        placeholder="جستجو در همه درس‌ها…"
        autoComplete="off"
        className="h-10 w-full rounded-control border border-slate-200 bg-slate-50 ps-9 pe-9 text-sm text-slate-800 outline-none transition-colors duration-150 ease-soft placeholder:text-slate-500 focus:border-primary-400 focus:bg-white motion-reduce:transition-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-500 [&::-webkit-search-cancel-button]:hidden"
      />
      {query !== '' && (
        <button
          type="button"
          onClick={closeSearch}
          aria-label="پاک کردن جستجو"
          className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-control p-1.5 text-slate-500 transition-colors duration-150 ease-soft hover:bg-slate-200 hover:text-slate-700 motion-reduce:transition-none dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}

      {showResults && (
        <div className="absolute top-full z-50 mt-2 w-full overflow-hidden rounded-card border border-slate-200 bg-white shadow-popover dark:border-slate-700 dark:bg-slate-900">
          {results.length > 0 ? (
            <ul className="max-h-80 overflow-y-auto p-1.5" aria-label="نتایج جستجو">
              {results.map(({ lesson, course }) => (
                <li key={`${course.id}:${lesson.id}`}>
                  <Link
                    to={getLessonPath(course, lesson)}
                    onClick={closeSearch}
                    className="flex items-start gap-3 rounded-control px-3 py-2.5 transition-colors duration-150 ease-soft hover:bg-slate-100 motion-reduce:transition-none dark:hover:bg-slate-800"
                  >
                    <BookOpen
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary-500"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-primary-600 dark:text-primary-300">
                        {course.shortTitle}
                      </span>
                      <span className="block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                        {lesson.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-600 dark:text-slate-400">
                        {lesson.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-center text-sm text-slate-600 dark:text-slate-400">
              درسی با این عبارت پیدا نشد.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export function Header({ onOpenSidebar }: HeaderProps) {
  const { theme, toggleTheme } = useTheme()
  const activeCourse = useActiveCourse()
  const completedLessons = useAppStore((state) => state.completedLessons)
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed)
  const toggleSidebarCollapsed = useAppStore((state) => state.toggleSidebarCollapsed)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [fontModalOpen, setFontModalOpen] = useState(false)
  const courseMenuRef = useRef<HTMLDetailsElement>(null)
  const progressPercent = activeCourse
    ? getProgressPercent(completedLessons, getCoursePublishedLessons(activeCourse))
    : getProgressPercent(completedLessons)
  const progressPath = activeCourse ? getCourseProgressPath(activeCourse) : '/progress'

  function closeCourseMenu() {
    if (courseMenuRef.current) courseMenuRef.current.open = false
  }

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const menu = courseMenuRef.current
      if (!menu || !menu.open) return
      if (!menu.contains(event.target as Node)) menu.open = false
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeCourseMenu()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-2 px-3 sm:gap-3 sm:px-4">
        {activeCourse && (
          <>
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="باز کردن فهرست درس‌ها"
              className={buttonClasses({
                variant: 'ghost',
                size: 'icon',
                className: 'lg:hidden',
              })}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-expanded={!sidebarCollapsed}
              aria-controls="course-sidebar"
              aria-label={
                sidebarCollapsed
                  ? 'نمایش فهرست دوره'
                  : 'پنهان کردن فهرست دوره برای مطالعه متمرکز'
              }
              title={sidebarCollapsed ? 'نمایش فهرست دوره' : 'پنهان کردن فهرست دوره'}
              className={cn(
                buttonClasses({ variant: 'ghost', size: 'icon' }),
                'hidden border border-slate-200 lg:inline-flex dark:border-slate-800',
              )}
            >
              {sidebarCollapsed ? (
                <PanelRightOpen className="h-5 w-5" aria-hidden="true" />
              ) : (
                <PanelRightClose className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </>
        )}

        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-control focus-visible:outline-none"
          aria-label={`صفحه اصلی ${siteConfig.name}`}
        >
          <SiteLogo className="h-9 w-9 shrink-0" />
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-extrabold text-slate-900 dark:text-white">
              {siteConfig.name}
            </span>
            <span className="block text-xs text-slate-600 dark:text-slate-400">
              {activeCourse ? activeCourse.shortTitle : siteConfig.tagline}
            </span>
          </span>
        </Link>

        <details ref={courseMenuRef} className="relative hidden shrink-0 md:block">
          <summary
            className={cn(
              buttonClasses({ variant: 'ghost', size: 'sm' }),
              'cursor-pointer list-none border border-slate-200 dark:border-slate-800 [&::-webkit-details-marker]:hidden',
            )}
            aria-label="انتخاب دوره"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="max-w-28 truncate">
              {activeCourse ? activeCourse.shortTitle : 'همه دوره‌ها'}
            </span>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </summary>
          <div className="absolute top-full z-50 mt-2 w-56 overflow-hidden rounded-card border border-slate-200 bg-white p-1.5 shadow-popover dark:border-slate-700 dark:bg-slate-900">
            <Link
              to="/"
              onClick={closeCourseMenu}
              className={cn(
                'flex items-center gap-2 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150 ease-soft hover:bg-slate-100 motion-reduce:transition-none dark:hover:bg-slate-800',
                !activeCourse
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-200'
                  : 'text-slate-600 dark:text-slate-300',
              )}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              همه دوره‌ها
            </Link>
            {courses.map((course) => (
              <Link
                key={course.id}
                to={getCoursePath(course)}
                onClick={closeCourseMenu}
                className={cn(
                  'flex items-center gap-2 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150 ease-soft hover:bg-slate-100 motion-reduce:transition-none dark:hover:bg-slate-800',
                  activeCourse?.id === course.id
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-200'
                    : 'text-slate-600 dark:text-slate-300',
                )}
              >
                <Ltr>{course.shortTitle}</Ltr>
              </Link>
            ))}
          </div>
        </details>

        <div className="mx-auto hidden w-full max-w-md md:block">
          <HeaderSearch />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="hidden items-center gap-2 lg:flex"
            title={
              activeCourse
                ? `پیشرفت ${activeCourse.shortTitle}: ${toPersianDigits(progressPercent)} درصد`
                : `پیشرفت کل پلتفرم: ${toPersianDigits(progressPercent)} درصد`
            }
          >
            <ProgressBar value={progressPercent} className="w-24" />
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
              {toPersianDigits(progressPercent)}٪
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileSearchOpen((open) => !open)}
            aria-label="جستجوی درس"
            aria-expanded={mobileSearchOpen}
            aria-controls="mobile-search-panel"
            title="جستجوی درس"
            className={cn(
              buttonClasses({ variant: 'ghost', size: 'icon' }),
              'border border-slate-200 md:hidden dark:border-slate-800',
              mobileSearchOpen &&
                'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-200',
            )}
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <NavLink
            to={progressPath}
            aria-label={activeCourse ? 'پیشرفت این دوره' : 'پیشرفت من'}
            title={activeCourse ? 'پیشرفت این دوره' : 'پیشرفت من'}
            className={({ isActive }) =>
              cn(
                buttonClasses({
                  variant: 'ghost',
                  size: 'icon',
                  className: 'border border-slate-200 dark:border-slate-800',
                }),
                isActive &&
                  'bg-primary-50 text-primary-700 dark:bg-primary-950/60 dark:text-primary-200',
              )
            }
          >
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </NavLink>

          <button
            type="button"
            onClick={() => setFontModalOpen(true)}
            aria-label="تنظیمات قلم و خوانایی"
            title="تنظیمات قلم و خوانایی"
            className={cn(
              buttonClasses({ variant: 'ghost', size: 'icon' }),
              'border border-slate-200 dark:border-slate-800',
            )}
          >
            <TypographyMark className="h-5 w-5 text-slate-700 dark:text-slate-300" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'روشن کردن تم' : 'تاریک کردن تم'}
            title={theme === 'dark' ? 'روشن کردن تم' : 'تاریک کردن تم'}
            className={cn(
              buttonClasses({ variant: 'ghost', size: 'icon' }),
              'border border-slate-200 dark:border-slate-800',
            )}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 text-primary-600" aria-hidden="true" />
            )}
          </button>

          <LoginButton />
        </div>
      </div>

      {mobileSearchOpen && (
        <div
          id="mobile-search-panel"
          className="border-t border-slate-200 px-3 py-2 md:hidden dark:border-slate-800"
        >
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <HeaderSearch autoFocus onNavigate={() => setMobileSearchOpen(false)} />
            </div>
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="بستن جستجو"
              className={buttonClasses({ variant: 'ghost', size: 'icon' })}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <FontSettingsModal
        open={fontModalOpen}
        onClose={() => setFontModalOpen(false)}
      />
    </header>
  )
}
