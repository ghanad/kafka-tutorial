import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Ltr } from '../ui/Ltr'
import { toPersianDigits } from '../../utils/persianDigits'

const NODE_COUNT = 3
const QUORUM = Math.floor(NODE_COUNT / 2) + 1
const SLOT_COUNT = 8

const LANE_TOP = [116, 196, 276] as const
const CELL_X0 = 196
const CELL_STEP = 52
const CELL_W = 44
const CELL_H = 40

type RequestStatus = 'pending' | 'ok' | 'fail'

interface SnapshotState {
  alive: boolean[]
  logs: number[]
  committed: number
  leader: number | null
  epoch: number
  request: { label: string; status: RequestStatus } | null
}

interface Snapshot extends SnapshotState {
  caption: ReactNode
}

function buildSnapshots(): Snapshot[] {
  const snapshots: Snapshot[] = []
  let state: SnapshotState = {
    alive: [true, true, true],
    logs: [5, 5, 5],
    committed: 5,
    leader: 0,
    epoch: 1,
    request: null,
  }

  const push = (caption: ReactNode, patch: Partial<SnapshotState> = {}) => {
    state = { ...state, ...patch }
    snapshots.push({ ...state, caption })
  }

  push(
    <>
      وضعیت شروع: هر سه کنترلر روشن‌اند. برای سه کنترلر،{' '}
      <Ltr>quorum = floor(3 / 2) + 1 = 2</Ltr> است. <Ltr>C1</Ltr> کنترلر فعال
      است و <Ltr>C2</Ltr> و <Ltr>C3</Ltr> نسخه‌های <Ltr>standby</Ltr> هستند که
      لاگ متادیتا را دنبال می‌کنند. لاگ تا ایندکس <Ltr>5</Ltr> commit شده است.
    </>,
  )

  push(
    <>
      کلاینت درخواست ساخت تاپیک <Ltr>orders</Ltr> را می‌فرستد. کنترلر فعال{' '}
      (<Ltr>C1</Ltr>) این تغییر را به‌عنوان رکورد جدید (ایندکس <Ltr>6</Ltr>) به
      لاگ خود اضافه می‌کند. این رکورد هنوز commit نشده است؛ رنگ کهربایی یعنی
      «نوشته‌شده ولی تأییدنشده».
    </>,
    { request: { label: 'create topic orders', status: 'pending' }, logs: [6, 5, 5] },
  )

  push(
    <>
      <Ltr>C1</Ltr> رکورد را برای <Ltr>C2</Ltr> و <Ltr>C3</Ltr> می‌فرستد و هر دو
      آن را در لاگ خود می‌نویسند. حالا هر سه نسخه رکورد را دارند، اما هنوز هیچ‌کس
      آن را commit‌شده نمی‌داند.
    </>,
    { logs: [6, 6, 6] },
  )

  push(
    <>
      وقتی اکثریت کنترلرها (اینجا هر سه) رکورد را تأیید کردند، رکورد commit
      می‌شود و <Ltr>HighWatermark</Ltr> به <Ltr>6</Ltr> می‌رسد. از این لحظه این
      تغییر متادیتا قطعی است و بروکرها هم آن را اعمال می‌کنند.
    </>,
    { committed: 6, request: { label: 'create topic orders', status: 'ok' } },
  )

  push(
    <>
      <Ltr>C2</Ltr> از دسترس خارج می‌شود. دو کنترلر دیگر (<Ltr>C1</Ltr> و{' '}
      <Ltr>C3</Ltr>) زنده‌اند، پس تعداد زنده <Ltr>2</Ltr> است و هنوز به{' '}
      <Ltr>quorum</Ltr> می‌رسیم. خوشه می‌تواند تغییرات جدید را commit کند.
    </>,
    { alive: [true, false, true], request: null },
  )

  push(
    <>
      یک تغییر متادیتای جدید (ایندکس <Ltr>7</Ltr>) ثبت می‌شود. <Ltr>C1</Ltr> آن
      را می‌نویسد و <Ltr>C3</Ltr> تکرار می‌کند؛ با تأیید این دو کنترلر، اکثریت
      حاصل و رکورد commit می‌شود. <Ltr>C2</Ltr> که خاموش است این رکورد را ندارد و
      بعداً همگام می‌شود.
    </>,
    {
      logs: [7, 6, 7],
      committed: 7,
      request: { label: 'add partition', status: 'ok' },
    },
  )

  push(
    <>
      حالا <Ltr>C3</Ltr> هم خاموش می‌شود. فقط <Ltr>C1</Ltr> زنده است: تعداد زنده{' '}
      <Ltr>1</Ltr> کمتر از <Ltr>quorum = 2</Ltr> است، پس اکثریت از دست رفت.
    </>,
    { alive: [true, false, false], request: null },
  )

  push(
    <>
      کلاینت تغییر جدیدی می‌خواهد، اما <Ltr>C1</Ltr> تنهاست و نمی‌تواند اکثریت
      را جلب کند. رکورد جدید commit نمی‌شود و درخواست شکست می‌خورد. توجه کنید:
      داده‌های commit‌شده تا ایندکس <Ltr>7</Ltr> پاک نشده‌اند؛ فقط امکان تغییر
      متادیتا از دست رفته است.
    </>,
    { request: { label: 'create topic payments', status: 'fail' } },
  )

  push(
    <>
      <Ltr>C2</Ltr> دوباره روشن می‌شود و لاگ خود را از <Ltr>C1</Ltr> تا ایندکس{' '}
      <Ltr>7</Ltr> همگام می‌کند. حالا دو کنترلر زنده‌اند و <Ltr>quorum</Ltr>{' '}
      برگشته است.
    </>,
    { alive: [true, true, false], logs: [7, 7, 7], request: null },
  )

  push(
    <>
      همان تغییر قبلی حالا موفق می‌شود: <Ltr>C1</Ltr> رکورد ایندکس <Ltr>8</Ltr>{' '}
      را می‌نویسد، <Ltr>C2</Ltr> تکرار می‌کند و با تأیید اکثریت commit می‌شود.{' '}
      <Ltr>C3</Ltr> هنوز خاموش است و در این رأی‌گیری شرکتی ندارد.
    </>,
    {
      logs: [8, 8, 7],
      committed: 8,
      request: { label: 'create topic payments', status: 'ok' },
    },
  )

  push(
    <>
      <Ltr>C3</Ltr> هم روشن می‌شود و تا ایندکس <Ltr>8</Ltr> همگام می‌شود. قانون
      کلی: از دست رفتن <Ltr>quorum</Ltr> یعنی توقف commit تغییرات متادیتا، نه از
      بین رفتن داده‌های ذخیره‌شده. به‌محض بازگشت اکثریت، خوشه دوباره تغییرات را
      می‌پذیرد.
    </>,
    { alive: [true, true, true], logs: [8, 8, 8] },
  )

  return snapshots
}

const SNAPSHOTS = buildSnapshots()
const TOTAL_STEPS = SNAPSHOTS.length

function cellClass(present: boolean, committedCell: boolean): string {
  if (!present) {
    return 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800'
  }
  if (committedCell) {
    return 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-500'
  }
  return 'fill-amber-100 stroke-amber-500 dark:fill-amber-950/60 dark:stroke-amber-500'
}

function labelClass(isLeader: boolean, alive: boolean): string {
  if (!alive) {
    return 'fill-rose-50 stroke-rose-300 dark:fill-rose-950/40 dark:stroke-rose-800'
  }
  if (isLeader) {
    return 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
  }
  return 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
}

function requestBoxClass(status: RequestStatus | null): string {
  switch (status) {
    case 'ok':
      return 'fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/40 dark:stroke-emerald-700'
    case 'pending':
      return 'fill-amber-50 stroke-amber-400 dark:fill-amber-950/40 dark:stroke-amber-700'
    case 'fail':
      return 'fill-rose-50 stroke-rose-400 dark:fill-rose-950/40 dark:stroke-rose-700'
    default:
      return 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700'
  }
}

function requestStatusClass(status: RequestStatus | null): string {
  switch (status) {
    case 'ok':
      return 'fill-emerald-700 dark:fill-emerald-300'
    case 'pending':
      return 'fill-amber-700 dark:fill-amber-300'
    case 'fail':
      return 'fill-rose-700 dark:fill-rose-300'
    default:
      return 'fill-slate-400 dark:fill-slate-500'
  }
}

function roleLabel(isLeader: boolean, alive: boolean): string {
  if (!alive) return 'offline'
  return isLeader ? 'active' : 'standby'
}

export function KraftQuorumExplainer() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1800)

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

  const aliveCount = snapshot.alive.filter(Boolean).length
  const hasQuorum = aliveCount >= QUORUM
  const hwX =
    snapshot.committed > 0
      ? CELL_X0 + (snapshot.committed - 1) * CELL_STEP + CELL_W
      : null

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-start gap-2 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            توضیح تعاملی گام‌به‌گام
          </span>
          <h3 className="m-0 text-lg font-extrabold text-slate-900 dark:text-white">
            وقتی اکثریت کنترلرها از دست می‌رود چه اتفاقی می‌افتد؟
          </h3>
        </div>
        <Badge variant="primary">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </Badge>
      </div>

      <div
        dir="ltr"
        className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300"
      >
        {`controllers=3 · quorum=2 · __cluster_metadata (partition 0) · commit index / HighWatermark`}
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
            <option value={2800}>آهسته</option>
            <option value={1800}>متوسط</option>
            <option value={900}>سریع</option>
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

      <div className="mt-3 min-h-[7rem] rounded-xl border border-primary-100 bg-primary-50/70 p-3 text-primary-950 dark:border-primary-900/60 dark:bg-primary-950/40 dark:text-primary-100">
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
          viewBox="0 0 900 350"
          role="img"
          aria-label="نمای سه کنترلر، لاگ متادیتای هر کدام، شاخص commit و وضعیت quorum در طول گام‌ها"
          className="h-auto w-full min-w-[720px]"
        >
          <rect
            x={16}
            y={16}
            width={560}
            height={80}
            rx={8}
            strokeWidth={1}
            className={`transition-colors duration-300 motion-reduce:transition-none ${requestBoxClass(
              snapshot.request?.status ?? null,
            )}`}
          />
          <text
            x={30}
            y={40}
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            metadata change
          </text>
          <text
            x={30}
            y={66}
            fontSize={15}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            {snapshot.request ? snapshot.request.label : '—'}
          </text>
          <text
            x={560}
            y={66}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            className={`font-mono ${requestStatusClass(
              snapshot.request?.status ?? null,
            )}`}
          >
            {snapshot.request
              ? snapshot.request.status === 'ok'
                ? 'COMMITTED'
                : snapshot.request.status === 'pending'
                  ? 'UNCOMMITTED'
                  : 'REJECTED'
              : ''}
          </text>

          <rect
            x={600}
            y={16}
            width={284}
            height={80}
            rx={8}
            strokeWidth={1.5}
            className={
              hasQuorum
                ? 'fill-emerald-50/60 stroke-emerald-400 dark:fill-emerald-950/30 dark:stroke-emerald-700'
                : 'fill-rose-50/60 stroke-rose-400 dark:fill-rose-950/30 dark:stroke-rose-700'
            }
          />
          <text
            x={616}
            y={40}
            fontSize={11}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            alive {aliveCount} / {NODE_COUNT}
          </text>
          <text
            x={868}
            y={40}
            textAnchor="end"
            fontSize={11}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            quorum {QUORUM}
          </text>
          <text
            x={616}
            y={62}
            fontSize={11}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            commit {snapshot.committed}
          </text>
          <text
            x={868}
            y={62}
            textAnchor="end"
            fontSize={11}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            epoch {snapshot.epoch}
          </text>
          <text
            x={742}
            y={84}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className={
              hasQuorum
                ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                : 'fill-rose-700 font-mono dark:fill-rose-300'
            }
          >
            {hasQuorum ? 'QUORUM OK' : 'NO QUORUM'}
          </text>

          {Array.from({ length: SLOT_COUNT }, (_, index) => (
            <text
              key={`ruler-${index}`}
              x={CELL_X0 + index * CELL_STEP + CELL_W / 2}
              y={LANE_TOP[0] - 8}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-400 font-mono dark:fill-slate-500"
            >
              {index + 1}
            </text>
          ))}

          {snapshot.alive.map((alive, lane) => {
            const isLeader = snapshot.leader === lane
            const top = LANE_TOP[lane]
            return (
              <g key={`lane-${lane}`}>
                <rect
                  x={16}
                  y={top}
                  width={150}
                  height={52}
                  rx={8}
                  strokeWidth={1.5}
                  className={`transition-colors duration-300 motion-reduce:transition-none ${labelClass(
                    isLeader,
                    alive,
                  )}`}
                />
                <text
                  x={30}
                  y={top + 22}
                  fontSize={14}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  C{lane + 1}
                </text>
                <text
                  x={30}
                  y={top + 40}
                  fontSize={10}
                  className={
                    alive
                      ? isLeader
                        ? 'fill-primary-700 font-mono dark:fill-primary-300'
                        : 'fill-slate-500 font-mono dark:fill-slate-400'
                      : 'fill-rose-600 font-mono dark:fill-rose-300'
                  }
                >
                  {roleLabel(isLeader, alive)}
                </text>

                <g
                  className={`transition-opacity duration-300 motion-reduce:transition-none ${
                    alive ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  {Array.from({ length: SLOT_COUNT }, (_, index) => {
                    const entry = index + 1
                    const present = entry <= snapshot.logs[lane]
                    const committedCell = present && entry <= snapshot.committed
                    return (
                      <rect
                        key={`cell-${lane}-${index}`}
                        x={CELL_X0 + index * CELL_STEP}
                        y={top + 6}
                        width={CELL_W}
                        height={CELL_H}
                        rx={4}
                        strokeWidth={1}
                        className={`transition-colors duration-300 motion-reduce:transition-none ${cellClass(
                          present,
                          committedCell,
                        )}`}
                      />
                    )
                  })}
                </g>
              </g>
            )
          })}

          {hwX !== null && (
            <g>
              <line
                x1={hwX}
                y1={LANE_TOP[0] - 4}
                x2={hwX}
                y2={LANE_TOP[2] + CELL_H + 6}
                strokeDasharray="4 3"
                strokeWidth={1.5}
                className="stroke-slate-400 dark:stroke-slate-500"
              />
              <text
                x={hwX}
                y={LANE_TOP[0] - 20}
                textAnchor="middle"
                fontSize={10}
                className="fill-slate-500 font-mono dark:fill-slate-400"
              >
                HW
              </text>
            </g>
          )}
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن همه کنترلرها، نمودار را افقی بکشید.
      </p>

      <p className="mt-3 text-[10px] leading-5 text-slate-400 dark:text-slate-500">
        تعداد خانه‌های لاگ برای خوانایی کوچک شده است؛ <Ltr>quorum</Ltr> برای سه
        کنترلر برابر <Ltr>2</Ltr> است. در این سناریو کنترلر فعال (<Ltr>C1</Ltr>)
        تغییر نمی‌کند، بنابراین <Ltr>epoch</Ltr> ثابت می‌ماند؛ تغییر آن را در بخش
        Epoch می‌بینید. منطق commit با اکثریت، همان چیزی است که{' '}
        <Ltr>Raft</Ltr> در <Ltr>KRaft</Ltr> اجرا می‌کند.
      </p>
    </div>
  )
}
