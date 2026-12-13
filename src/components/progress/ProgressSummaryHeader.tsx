import { Link } from 'react-router-dom'
import { BarChart3 } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import type { Course } from '../../content/courses'
import { toPersianDigits } from '../../utils/persianDigits'

interface ProgressSummaryHeaderProps {
  course?: Course
  progressPercent: number
  completedCount: number
  publishedCount: number
}

export function ProgressSummaryHeader({
  course,
  progressPercent,
  completedCount,
  publishedCount,
}: ProgressSummaryHeaderProps) {
  return (
    <header className="rounded-hero border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div>
        <Badge variant="primary">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          پنل شخصی
        </Badge>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          {course ? `پیشرفت دوره ${course.shortTitle}` : 'پیشرفت من'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-8 text-slate-600 dark:text-slate-300">
          {course
            ? `وضعیت درس‌های دوره ${course.shortTitle} به‌همراه نشانک‌ها و یادداشت‌های شما.`
            : 'وضعیت همه دوره‌ها به‌همراه نشانک‌ها و یادداشت‌های شما.'}{' '}
          پیشرفت و نشانک‌ها برای مهمان در همین مرورگر نگه‌داری می‌شوند و با ورود با
          گوگل به حساب شخصی‌تان همگام می‌شوند. می‌توانید از داده‌های محلی نسخه
          پشتیبان بگیرید یا آن‌ها را پاک کنید.
        </p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {course ? `پیشرفت دوره ${course.shortTitle}` : 'پیشرفت کل پلتفرم'}
            </span>
            <span className="font-extrabold text-primary-700 dark:text-primary-300">
              {toPersianDigits(progressPercent)}٪
            </span>
          </div>
          <ProgressBar
            value={progressPercent}
            label={course ? `پیشرفت دوره ${course.shortTitle}` : 'پیشرفت کل پلتفرم'}
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {toPersianDigits(completedCount)} از {toPersianDigits(publishedCount)} درس
            منتشرشده تکمیل شده است.
          </p>
          {course && (
            <Link
              to="/progress"
              className="mt-2 inline-flex text-xs font-medium text-primary-600 transition-colors hover:text-primary-700 dark:text-primary-300 dark:hover:text-primary-200"
            >
              مشاهده پیشرفت همه دوره‌ها
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
