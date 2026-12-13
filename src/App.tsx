import { Suspense, lazy } from 'react'
import type { ReactNode } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { CoursesPage } from './pages/CoursesPage'
import { LegacyLessonRedirect } from './pages/LegacyLessonRedirect'
import { NotFoundPage } from './pages/NotFoundPage'

// Heavy routes are split into their own chunks: a visitor who only reads the
// course list never downloads the lesson layout or the progress dashboard.
const CoursePage = lazy(() =>
  import('./pages/CoursePage').then((module) => ({ default: module.CoursePage })),
)
const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((module) => ({ default: module.LessonPage })),
)
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((module) => ({ default: module.ProgressPage })),
)
const CourseProgressPage = lazy(() =>
  import('./pages/CourseProgressPage').then((module) => ({
    default: module.CourseProgressPage,
  })),
)

function PageLoadingFallback() {
  return (
    <div className="mx-auto max-w-5xl" role="status" aria-live="polite">
      <span className="sr-only">در حال بارگذاری صفحه…</span>
      <div className="rounded-hero border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="h-5 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
        <div className="mt-4 h-7 w-1/2 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
        <div className="mt-4 h-4 w-full animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
        <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
        <div className="mt-6 h-2 w-full animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-800" />
      </div>
    </div>
  )
}

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoadingFallback />}>{children}</Suspense>
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<CoursesPage />} />
          <Route
            path="courses/:courseSlug"
            element={
              <LazyPage>
                <CoursePage />
              </LazyPage>
            }
          />
          <Route
            path="courses/:courseSlug/lessons/:slug"
            element={
              <LazyPage>
                <LessonPage />
              </LazyPage>
            }
          />
          <Route
            path="courses/:courseSlug/progress"
            element={
              <LazyPage>
                <CourseProgressPage />
              </LazyPage>
            }
          />
          <Route
            path="progress"
            element={
              <LazyPage>
                <ProgressPage />
              </LazyPage>
            }
          />
          <Route path="lessons/:slug" element={<LegacyLessonRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
