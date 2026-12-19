import { useMemo, useState } from 'react'
import {
  Clock,
  RotateCcw,
  Send,
  SkipForward,
  Trash2,
  Trophy,
} from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Ltr } from '../ui/Ltr'
import { toPersianDigits } from '../../utils/persianDigits'

const WINDOW_SECONDS = 60
const USER_IDS = ['101', '102', '103']
const INITIAL_SCORES: Record<string, number> = { '101': 80, '102': 95, '103': 70 }
const INITIAL_NOW = 120
const INITIAL_RANK_COMMAND = 'ZRANGE course:redis:points 0 -1 REV WITHSCORES'
const INITIAL_WINDOW_COMMAND = 'ZCOUNT submissions:102 (60 120'

interface Submission {
  id: number
  at: number
}

const INITIAL_SUBMISSIONS: Submission[] = [
  { id: 1, at: 55 },
  { id: 2, at: 90 },
  { id: 3, at: 115 },
]

function sortRanking(scores: Record<string, number>) {
  return Object.entries(scores)
    .map(([member, score]) => ({ member, score }))
    .sort((a, b) => b.score - a.score || b.member.localeCompare(a.member))
}

function formatRanking(rows: Array<{ member: string; score: number }>) {
  return rows.map((row) => `${row.member} ${row.score}`).join(' · ')
}

const INITIAL_RANK_OUTPUT = formatRanking(sortRanking(INITIAL_SCORES))

function CommandResult({
  label,
  command,
  output,
}: {
  label: string
  command: string
  output: string
}) {
  return (
    <div
      dir="ltr"
      aria-live="polite"
      className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 font-mono text-[11px] leading-6 text-slate-100"
    >
      <div className="px-3 py-2">
        <span className="text-primary-400">redis&gt;</span> {command}
      </div>
      <div className="border-t border-slate-800 px-3 py-1.5 text-emerald-300">
        <span className="sr-only">{label}: </span>
        {output}
      </div>
    </div>
  )
}

export function RedisSortedSetsPlayground() {
  const [scores, setScores] = useState<Record<string, number>>({
    ...INITIAL_SCORES,
  })
  const [lastRankedMember, setLastRankedMember] = useState<string | null>(null)
  const [rankCommand, setRankCommand] = useState(INITIAL_RANK_COMMAND)
  const [rankOutput, setRankOutput] = useState(INITIAL_RANK_OUTPUT)

  const [now, setNow] = useState(INITIAL_NOW)
  const [submissions, setSubmissions] = useState<Submission[]>(
    INITIAL_SUBMISSIONS,
  )
  const [nextSubmissionId, setNextSubmissionId] = useState(4)
  const [windowCommand, setWindowCommand] = useState(INITIAL_WINDOW_COMMAND)
  const [windowOutput, setWindowOutput] = useState('(integer) 2')

  const ranking = useMemo(() => sortRanking(scores), [scores])
  const maxScore = Math.max(...ranking.map((row) => row.score), 1)
  const windowStart = now - WINDOW_SECONDS

  const sortedSubmissions = useMemo(
    () => [...submissions].sort((a, b) => a.at - b.at || a.id - b.id),
    [submissions],
  )
  const insideCount = submissions.filter(
    (submission) => submission.at > windowStart,
  ).length

  const domainMax = Math.max(now, INITIAL_NOW) + 10
  const windowLeftPercent = (windowStart / domainMax) * 100
  const windowWidthPercent = (WINDOW_SECONDS / domainMax) * 100

  function boostUser(member: string) {
    const nextScore = scores[member] + 20
    setScores((previous) => ({ ...previous, [member]: previous[member] + 20 }))
    setLastRankedMember(member)
    setRankCommand(`ZINCRBY course:redis:points 20 ${member}`)
    setRankOutput(`"${nextScore}"`)
  }

  function advanceTime() {
    const nextNow = now + 10
    const nextWindowStart = nextNow - WINDOW_SECONDS
    const count = submissions.filter(
      (submission) =>
        submission.at > nextWindowStart && submission.at <= nextNow,
    ).length

    setNow(nextNow)
    setWindowCommand(`ZCOUNT submissions:102 (${nextWindowStart} ${nextNow}`)
    setWindowOutput(`(integer) ${count}`)
  }

  function sendSubmission() {
    const nextSubmission: Submission = { id: nextSubmissionId, at: now }

    setSubmissions((previous) => [...previous, nextSubmission])
    setNextSubmissionId(nextSubmissionId + 1)
    setWindowCommand(`ZADD submissions:102 ${now} sub:${nextSubmission.id}`)
    setWindowOutput('(integer) 1')
  }

  function trimSubmissions() {
    const remaining = submissions.filter(
      (submission) => submission.at > windowStart,
    )
    const removedCount = submissions.length - remaining.length

    setSubmissions(remaining)
    setWindowCommand(
      `ZREMRANGEBYSCORE submissions:102 -inf ${windowStart}`,
    )
    setWindowOutput(`(integer) ${removedCount}`)
  }

  function resetAll() {
    setScores({ ...INITIAL_SCORES })
    setLastRankedMember(null)
    setRankCommand(INITIAL_RANK_COMMAND)
    setRankOutput(INITIAL_RANK_OUTPUT)
    setNow(INITIAL_NOW)
    setSubmissions(INITIAL_SUBMISSIONS)
    setNextSubmissionId(4)
    setWindowCommand(INITIAL_WINDOW_COMMAND)
    setWindowOutput('(integer) 2')
  }

  return (
    <div
      data-lesson-figure
      className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            آزمایش تعاملی
          </span>
          <h3 className="m-0 text-lg font-extrabold text-slate-900 dark:text-white">
            خودتان امتیاز بدهید و پنجره زمانی را جلو ببرید
          </h3>
          <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
            روی شناسه هر کاربر بزنید تا <Ltr>ZINCRBY</Ltr> امتیازش را ۲۰ واحد
            بالا ببرد و جایگاهش را در جدول ببینید. در بخش دوم، زمان را جلو
            ببرید، درخواست تازه بفرستید یا درخواست‌های قدیمی را حذف کنید.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={resetAll}
          startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          هر دو آزمایش از ابتدا
        </Button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section
          aria-label="آزمایش رتبه‌بندی Sorted Set"
          className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy
                className="h-4 w-4 text-primary-500"
                aria-hidden="true"
              />
              <h4 className="m-0 text-sm font-extrabold text-slate-900 dark:text-white">
                جدول رتبه‌بندی
              </h4>
            </div>
            <Badge variant="neutral" size="sm">
              {toPersianDigits(ranking.length)} عضو
            </Badge>
          </div>

          <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            به هر کاربر ۲۰ امتیاز اضافه کنید:{' '}
            <Ltr>ZINCRBY course:redis:points 20 member</Ltr>
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {USER_IDS.map((member) => (
              <button
                key={member}
                type="button"
                onClick={() => boostUser(member)}
                className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs transition-colors hover:border-primary-300 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-primary-700 dark:hover:bg-primary-950/40"
              >
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  کاربر {toPersianDigits(member)}
                </span>
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  {toPersianDigits(scores[member])}
                </span>
                <span className="rounded-md bg-primary-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary-700 transition-colors group-hover:bg-primary-600 group-hover:text-white dark:bg-primary-950/70 dark:text-primary-200 dark:group-hover:bg-primary-500 dark:group-hover:text-slate-950">
                  +۲۰
                </span>
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="mt-4 space-y-2"
            aria-label="ترتیب نزولی اعضا بر اساس امتیاز"
          >
            {ranking.map((row, index) => {
              const highlighted = lastRankedMember === row.member
              const barWidth = Math.max(
                8,
                Math.round((row.score / maxScore) * 100),
              )

              return (
                <div
                  key={row.member}
                  className={`rounded-lg border p-2.5 transition-colors ${
                    highlighted
                      ? 'border-primary-300 bg-primary-50/70 dark:border-primary-700 dark:bg-primary-950/30'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 font-mono text-[10px] font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                        {toPersianDigits(index + 1)}
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        کاربر {toPersianDigits(row.member)}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      {toPersianDigits(row.score)} امتیاز
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-primary-500 transition-[width] duration-300 motion-reduce:transition-none"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <CommandResult
            label="خروجی آخرین دستور رتبه‌بندی"
            command={rankCommand}
            output={rankOutput}
          />
        </section>

        <section
          aria-label="آزمایش پنجره زمانی لغزان"
          className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary-500" aria-hidden="true" />
              <h4 className="m-0 text-sm font-extrabold text-slate-900 dark:text-white">
                پنجره ۶۰ ثانیه‌ای اخیر
              </h4>
            </div>
            <Badge
              variant={insideCount > 0 ? 'primary' : 'neutral'}
              size="sm"
            >
              {toPersianDigits(insideCount)} درخواست داخل پنجره
            </Badge>
          </div>

          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300">
            <Ltr>
              now={now} · window=({windowStart}, {now}]
            </Ltr>
          </div>

          <div
            aria-hidden="true"
            className="relative mt-3 h-14 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-slate-200 dark:bg-slate-800" />
            <div
              className="absolute top-2 bottom-2 rounded-lg border border-primary-300 bg-primary-100/70 transition-[left,width] duration-300 motion-reduce:transition-none dark:border-primary-700 dark:bg-primary-950/60"
              style={{
                left: `${windowLeftPercent}%`,
                width: `${windowWidthPercent}%`,
              }}
            />
            {sortedSubmissions.map((submission) => {
              const inside = submission.at > windowStart
              return (
                <span
                  key={submission.id}
                  className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[left] duration-300 motion-reduce:transition-none ${
                    inside
                      ? 'border-primary-700 bg-primary-500 dark:border-primary-300 dark:bg-primary-400'
                      : 'border-slate-400 bg-white dark:border-slate-500 dark:bg-slate-800'
                  }`}
                  style={{ left: `${(submission.at / domainMax) * 100}%` }}
                />
              )
            })}
            <span
              className="absolute top-1 bottom-1 w-px bg-slate-400 dark:bg-slate-500"
              style={{ left: `${(now / domainMax) * 100}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {sortedSubmissions.length === 0 ? (
              <span className="text-[11px] italic text-slate-400 dark:text-slate-500">
                مجموعه خالی است؛ درخواست تازه‌ای بفرستید.
              </span>
            ) : (
              sortedSubmissions.map((submission) => {
                const inside = submission.at > windowStart
                return (
                  <span
                    key={submission.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] font-bold ${
                      inside
                        ? 'border-primary-300 bg-primary-50 text-primary-800 dark:border-primary-800 dark:bg-primary-950/50 dark:text-primary-200'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400'
                    }`}
                  >
                    <Ltr>sub:{submission.id}</Ltr>
                    <span className="font-sans font-medium">
                      ثانیه {toPersianDigits(submission.at)}
                    </span>
                    <span className="font-sans font-medium">
                      {inside ? '· داخل' : '· خارج'}
                    </span>
                  </span>
                )
              })
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={advanceTime}
              startIcon={
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              }
            >
              ۱۰ ثانیه جلو
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={sendSubmission}
              startIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              ارسال جدید
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={trimSubmissions}
              startIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              حذف قدیمی‌ها
            </Button>
          </div>

          <CommandResult
            label="خروجی آخرین دستور پنجره زمانی"
            command={windowCommand}
            output={windowOutput}
          />
        </section>
      </div>
    </div>
  )
}
