import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { toPersianDigits } from '../../utils/persianDigits'

type Drift = 'none' | 'under' | 'over'
type Actor = 'none' | 'controller' | 'user'
type Change = 'none' | 'created' | 'removed'

interface Snapshot {
  caption: string
  desired: number
  actual: number
  drift: Drift
  actor: Actor
  change: Change
  changeIndex: number
}

const MAX_PODS = 5

const SNAPSHOTS: Snapshot[] = [
  {
    caption:
      'شما مانیفست را با replicas=3 اعمال می‌کنید. وضعیت مطلوب (desired) حالا ۳ پاد است، اما وضعیت واقعی (actual) صفر است؛ یعنی اختلاف (drift) داریم.',
    desired: 3,
    actual: 0,
    drift: 'under',
    actor: 'user',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'کنترلر Deployment این اختلاف را می‌بیند و یک ReplicaSet می‌سازد که سه پاد ایجاد می‌کند. پادها تازه ساخته شده‌اند و هنوز در حال آماده‌سازی‌اند.',
    desired: 3,
    actual: 3,
    drift: 'none',
    actor: 'controller',
    change: 'created',
    changeIndex: -1,
  },
  {
    caption:
      'هر سه پاد در حال اجرا هستند. desired و actual برابرند؛ در این حالت کنترلر کاری انجام نمی‌دهد و فقط وضعیت را تماشا می‌کند.',
    desired: 3,
    actual: 3,
    drift: 'none',
    actor: 'none',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'یک رویداد بیرونی رخ می‌دهد: یکی از پادها حذف می‌شود (مثلاً به‌خاطر تخلیهٔ نود). حالا actual به ۲ رسیده و drift منفی داریم. این تغییر را کسی به کنترلر نگفته؛ کنترلر فقط نتیجه را می‌بیند.',
    desired: 3,
    actual: 2,
    drift: 'under',
    actor: 'none',
    change: 'removed',
    changeIndex: 2,
  },
  {
    caption:
      'کنترلر با watch متوجه تغییر می‌شود: desired=3 اما actual=2. تفاوت را محاسبه می‌کند و تصمیم می‌گیرد یک پاد جدید بسازد.',
    desired: 3,
    actual: 2,
    drift: 'under',
    actor: 'controller',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'کنترلر یک پاد تازه ایجاد می‌کند. این پاد با نامی جدید ساخته می‌شود؛ پاد قدیمی برنمی‌گردد.',
    desired: 3,
    actual: 3,
    drift: 'none',
    actor: 'controller',
    change: 'created',
    changeIndex: 2,
  },
  {
    caption:
      'پاد جدید بالا آمد و دوباره desired و actual برابر شدند. کلاستر بدون هیچ دخالت انسانی خودش را ترمیم کرد.',
    desired: 3,
    actual: 3,
    drift: 'none',
    actor: 'none',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'این بار شما وضعیت مطلوب را تغییر می‌دهید: replicas را از 3 به 5 می‌برید و دوباره apply می‌کنید. فقط spec عوض شده؛ هنوز پاد جدیدی ساخته نشده.',
    desired: 5,
    actual: 3,
    drift: 'under',
    actor: 'user',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'کنترلر اختلاف جدید (desired=5، actual=3) را می‌بیند و دو پاد دیگر اضافه می‌کند تا به ۵ برسد.',
    desired: 5,
    actual: 5,
    drift: 'none',
    actor: 'controller',
    change: 'created',
    changeIndex: 4,
  },
  {
    caption:
      'یک نفر به‌صورت دستی یک پاد را حذف می‌کند. چون این کار بیرون از چرخهٔ اعلانی انجام شده، وضعیت دوباره از حالت مطلوب فاصله می‌گیرد.',
    desired: 5,
    actual: 4,
    drift: 'under',
    actor: 'none',
    change: 'removed',
    changeIndex: 4,
  },
  {
    caption:
      'کنترلر دوباره تفاوت را می‌بیند و پاد حذف‌شده را جایگزین می‌کند. هر تغییری در وضعیت واقعی، دوباره به سمت وضعیت مطلوب کشیده می‌شود.',
    desired: 5,
    actual: 5,
    drift: 'none',
    actor: 'controller',
    change: 'created',
    changeIndex: 4,
  },
  {
    caption:
      'حالا replicas را به 2 کاهش می‌دهید. desired=2 اما actual=5 است؛ این بار drift مثبت داریم و کلاستر پاد اضافه دارد.',
    desired: 2,
    actual: 5,
    drift: 'over',
    actor: 'user',
    change: 'none',
    changeIndex: -1,
  },
  {
    caption:
      'کنترلر سه پاد اضافه را حذف می‌کند تا actual به ۲ برسد. قاعدهٔ کلی: شما فقط وضعیت مطلوب را اعلام می‌کنید؛ کنترلر همیشه اختلاف را می‌بندد.',
    desired: 2,
    actual: 2,
    drift: 'none',
    actor: 'controller',
    change: 'removed',
    changeIndex: 2,
  },
]

const TOTAL_STEPS = SNAPSHOTS.length

function boxClass(active: boolean): string {
  if (active) {
    return 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
  }
  return 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
}

function textClass(active: boolean): string {
  if (active) return 'fill-primary-900 dark:fill-primary-100'
  return 'fill-slate-700 dark:fill-slate-300'
}

function podClass(index: number, snapshot: Snapshot): string {
  if (snapshot.change === 'removed' && index === snapshot.changeIndex) {
    return 'fill-rose-50 stroke-rose-500 dark:fill-rose-950/50 dark:stroke-rose-500'
  }
  if (index >= snapshot.actual) {
    return 'fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700'
  }
  if (
    snapshot.change === 'created' &&
    (snapshot.changeIndex === -1 || index === snapshot.changeIndex)
  ) {
    return 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
  }
  if (snapshot.drift === 'none') {
    return 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-500'
  }
  return 'fill-slate-50 stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-500'
}

function podTextClass(index: number, snapshot: Snapshot): string {
  if (snapshot.change === 'removed' && index === snapshot.changeIndex) {
    return 'fill-rose-900 dark:fill-rose-100'
  }
  if (index >= snapshot.actual) {
    return 'fill-slate-400 dark:fill-slate-500'
  }
  if (
    snapshot.change === 'created' &&
    (snapshot.changeIndex === -1 || index === snapshot.changeIndex)
  ) {
    return 'fill-primary-900 dark:fill-primary-100'
  }
  if (snapshot.drift === 'none') {
    return 'fill-emerald-900 dark:fill-emerald-100'
  }
  return 'fill-slate-600 dark:fill-slate-300'
}

export function ReconciliationExplainer() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2200)

  const snapshot = SNAPSHOTS[step]
  const isLast = step === TOTAL_STEPS - 1
  const autoPlaying = playing && !isLast

  useEffect(() => {
    if (!autoPlaying) return
    const timer = window.setTimeout(
      () => setStep((current) => Math.min(current + 1, TOTAL_STEPS - 1)),
      speed,
    )
    return () => window.clearTimeout(timer)
  }, [autoPlaying, step, speed])

  function goTo(nextStep: number) {
    setPlaying(false)
    setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)))
  }

  function toggleAutoPlay() {
    if (autoPlaying) {
      setPlaying(false)
      return
    }
    if (isLast) setStep(0)
    setPlaying(true)
  }

  const diff = snapshot.desired - snapshot.actual
  const driftLabel =
    snapshot.drift === 'none'
      ? 'in sync'
      : diff > 0
        ? `drift -${diff}`
        : `drift +${-diff}`
  const driftTone =
    snapshot.drift === 'none'
      ? 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-500'
      : 'fill-amber-50 stroke-amber-500 dark:fill-amber-950/60 dark:stroke-amber-500'
  const driftTextTone =
    snapshot.drift === 'none'
      ? 'fill-emerald-900 dark:fill-emerald-100'
      : 'fill-amber-900 dark:fill-amber-100'

  const controllerActive = snapshot.actor === 'controller'
  const desiredActive = snapshot.actor === 'user'

  const linkActive = snapshot.drift !== 'none'
  const linkClass = linkActive
    ? 'stroke-primary-500 dark:stroke-primary-400'
    : 'stroke-slate-300 dark:stroke-slate-700'

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-start gap-2 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            توضیح تعاملی گام‌به‌گام
          </span>
          <h3 className="m-0 text-lg font-extrabold text-slate-900 dark:text-white">
            حلقهٔ آشتی چطور وضعیت واقعی را به وضعیت مطلوب می‌رساند؟
          </h3>
        </div>
        <Badge variant="primary">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </Badge>
      </div>

      <div
        dir="ltr"
        className="mt-4 flex flex-wrap gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400"
      >
        <span>kind: Deployment</span>
        <span>name: shop-api</span>
        <span>namespace: shop</span>
        <span>replicas: {snapshot.desired}</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => goTo(step - 1)}
          disabled={step === 0}
          startIcon={<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          گام قبلی
        </Button>
        <Button
          size="sm"
          onClick={() => goTo(step + 1)}
          disabled={isLast}
          startIcon={<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          گام بعدی
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={toggleAutoPlay}
          startIcon={
            autoPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )
          }
        >
          {autoPlaying ? 'توقف' : 'اجرای خودکار'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => goTo(0)}
          startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          از اول
        </Button>
        <label className="ms-auto flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          سرعت
          <select
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value={3200}>آهسته</option>
            <option value={2200}>متوسط</option>
            <option value={1200}>سریع</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="whitespace-nowrap tabular-nums">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </span>
        <div className="relative flex h-6 w-full items-center">
          <div
            className="absolute inset-x-0 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"
            aria-hidden="true"
          />
          <div
            className="absolute h-1.5 rounded-full bg-primary-500 dark:bg-primary-400"
            style={{
              insetInlineStart: 0,
              width: `${(step / (TOTAL_STEPS - 1)) * 100}%`,
            }}
            aria-hidden="true"
          />
          <input
            type="range"
            min={0}
            max={TOTAL_STEPS - 1}
            step={1}
            value={step}
            onChange={(event) => goTo(Number(event.target.value))}
            aria-label="انتخاب گام توضیح"
            className="relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-primary-600 dark:[&::-moz-range-thumb]:border-slate-900 dark:[&::-moz-range-thumb]:bg-primary-400 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:shadow-md dark:[&::-webkit-slider-thumb]:border-slate-900 dark:[&::-webkit-slider-thumb]:bg-primary-400"
          />
        </div>
      </div>

      <div className="mt-3 min-h-[6.5rem] rounded-xl border-s-4 border-s-primary-500 border-y border-e border-primary-100 bg-primary-50/70 p-3 text-primary-950 dark:border-primary-900/60 dark:bg-primary-950/40 dark:text-primary-100">
        <p className="mb-1 text-[10px] font-black text-primary-700 dark:text-primary-300">
          توضیح این گام
        </p>
        <p aria-live="polite" className="m-0 text-sm leading-7">
          {snapshot.caption}
        </p>
      </div>

      <div
        dir="ltr"
        className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 720 380"
          role="img"
          aria-label="حلقهٔ آشتی: وضعیت مطلوب در Deployment، کنترلر ReplicaSet و ردیفی از پادهای واقعی که کنترلر آن‌ها را با وضعیت مطلوب هم‌تراز می‌کند"
          className="h-auto w-full min-w-[620px]"
        >
          <path
            d="M360 84 L360 140"
            fill="none"
            strokeDasharray="5 4"
            strokeWidth={desiredActive ? 2.5 : 1}
            className={`transition-colors duration-500 motion-reduce:transition-none ${
              desiredActive ? 'stroke-primary-500 dark:stroke-primary-400' : linkClass
            }`}
          />
          <path
            d="M360 204 L360 290"
            fill="none"
            strokeDasharray="5 4"
            strokeWidth={controllerActive ? 2.5 : 1}
            className={`transition-colors duration-500 motion-reduce:transition-none ${
              controllerActive ? 'stroke-primary-500 dark:stroke-primary-400' : linkClass
            }`}
          />

          <g>
            <rect
              x={250}
              y={20}
              width={220}
              height={64}
              rx={8}
              strokeWidth={1}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                desiredActive,
              )}`}
            />
            <text
              x={360}
              y={44}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
                desiredActive,
              )}`}
            >
              desired state
            </text>
            <text
              x={360}
              y={64}
              textAnchor="middle"
              fontSize={11}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              replicas = {snapshot.desired}
            </text>
          </g>

          <g>
            <rect
              x={250}
              y={140}
              width={220}
              height={64}
              rx={8}
              strokeWidth={1}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                controllerActive,
              )}`}
            />
            <text
              x={360}
              y={164}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
                controllerActive,
              )}`}
            >
              ReplicaSet controller
            </text>
            <text
              x={360}
              y={184}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              observe · diff · act
            </text>
          </g>

          <g>
            <rect
              x={520}
              y={150}
              width={180}
              height={44}
              rx={8}
              strokeWidth={1}
              className={`transition-colors duration-500 motion-reduce:transition-none ${driftTone}`}
            />
            <text
              x={610}
              y={177}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${driftTextTone}`}
            >
              {driftLabel}
            </text>
          </g>

          <text
            x={60}
            y={272}
            fontSize={11}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            actual pods
          </text>
          {Array.from({ length: MAX_PODS }).map((_, index) => (
            <g key={`pod-${index}`}>
              <rect
                x={60 + index * 130}
                y={290}
                width={100}
                height={52}
                rx={8}
                strokeWidth={1}
                className={`transition-colors duration-500 motion-reduce:transition-none ${podClass(
                  index,
                  snapshot,
                )}`}
              />
              <text
                x={110 + index * 130}
                y={321}
                textAnchor="middle"
                fontSize={11}
                className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${podTextClass(
                  index,
                  snapshot,
                )}`}
              >
                pod
              </text>
            </g>
          ))}

          <text
            x={60}
            y={366}
            fontSize={10}
            className="fill-slate-500 dark:fill-slate-400"
          >
            desired {snapshot.desired} · actual {snapshot.actual}
          </text>
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن همهٔ پادها، نمودار را افقی بکشید.
      </p>

      <p className="mt-3 text-[10px] leading-5 text-slate-400 dark:text-slate-500">
        برای خوانایی حداکثر پنج پاد نشان داده شده است؛ منطق همان چیزی است که
        کوبرنتیز اجرا می‌کند: شما فقط وضعیت مطلوب را اعلام می‌کنید و کنترلر در
        هر دور، اختلاف وضعیت واقعی با وضعیت مطلوب را می‌بندد.
      </p>
    </div>
  )
}
