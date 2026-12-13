import { Bookmark, CheckCircle2, FileText } from 'lucide-react'
import { Card, CardContent } from '../ui/Card'
import { cn } from '../../utils/cn'
import { toPersianDigits } from '../../utils/persianDigits'

interface ProgressStatsCardsProps {
  completedCount: number
  bookmarkCount: number
  noteCount: number
}

export function ProgressStatsCards({
  completedCount,
  bookmarkCount,
  noteCount,
}: ProgressStatsCardsProps) {
  const stats = [
    {
      icon: CheckCircle2,
      label: 'درس تکمیل‌شده',
      value: toPersianDigits(completedCount),
      tone: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      icon: Bookmark,
      label: 'نشانک',
      value: toPersianDigits(bookmarkCount),
      tone: 'text-primary-600 dark:text-primary-300',
    },
    {
      icon: FileText,
      label: 'یادداشت',
      value: toPersianDigits(noteCount),
      tone: 'text-indigo-600 dark:text-indigo-400',
    },
  ]

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <Icon className={cn('h-5 w-5', stat.tone)} aria-hidden="true" />
              <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
