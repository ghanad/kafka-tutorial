import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Ltr } from '../ui/Ltr'
import { toPersianDigits } from '../../utils/persianDigits'

interface Rec {
  id: string
  p1: number
  o1: number
  p2: number
  o2: number
}

const RECORDS: Rec[] = [
  { id: 'A1', p1: 0, o1: 0, p2: 0, o2: 0 },
  { id: 'B1', p1: 0, o1: 1, p2: 1, o2: 0 },
  { id: 'A2', p1: 0, o1: 2, p2: 0, o2: 1 },
  { id: 'C1', p1: 0, o1: 3, p2: 2, o2: 0 },
  { id: 'C2', p1: 0, o1: 4, p2: 2, o2: 1 },
]

const STAGE1_READ = [0, 1, 2, 3, 4]
const STAGE2_READ = [1, 0, 2, 3, 4]

interface SnapshotState {
  stage: 1 | 2
  produced: number
  active: number
  readOrder: number[]
  activeRead: number
}

interface Snapshot extends SnapshotState {
  caption: string
}

function buildSnapshots(): Snapshot[] {
  const snapshots: Snapshot[] = []
  let state: SnapshotState = {
    stage: 1,
    produced: 0,
    active: -1,
    readOrder: [],
    activeRead: -1,
  }

  const push = (caption: string, patch: Partial<SnapshotState> = {}) => {
    state = { ...state, active: -1, activeRead: -1, ...patch }
    snapshots.push({ ...state, caption })
  }

  push(
    'تاپیک orders سه پارتیشن دارد. پنج رکورد به ترتیب A1، B1، A2، C1 و C2 تولید می‌شوند. فعلاً همه را در partition 0 می‌نویسیم.',
  )
  RECORDS.forEach((rec, index) => {
    push(`${rec.id} در partition 0 با offset ${rec.o1} نوشته شد.`, {
      produced: index + 1,
      active: index,
    })
  })
  push(
    'مصرف‌کننده از partition 0 به ترتیب offset می‌خواند: A1، B1، A2، C1، C2. این دقیقاً همان ترتیب تولید است؛ تا وقتی همه در یک پارتیشن‌اند، ترتیب تضمین می‌شود.',
    { produced: RECORDS.length, readOrder: STAGE1_READ, activeRead: 4 },
  )

  push(
    'همان پنج رکورد، اما این بار partitioner آن‌ها را بین سه پارتیشن پخش می‌کند. ترتیب تولید تغییری نکرده است.',
    { stage: 2, produced: 0, readOrder: [], activeRead: -1 },
  )
  RECORDS.forEach((rec, index) => {
    push(
      `${rec.id} در partition ${rec.p2} با offset ${rec.o2} نوشته شد.`,
      { produced: index + 1, active: index },
    )
  })
  push(
    'مصرف‌کننده هم‌زمان از هر سه پارتیشن می‌خواند. این بار partition 1 زودتر پاسخ می‌دهد، پس B1 پیش از A1 خوانده می‌شود؛ هرچند A1 زودتر تولید شده بود.',
    { produced: RECORDS.length, readOrder: [1], activeRead: 0 },
  )
  push(
    'سپس partition 0 خوانده می‌شود: A1 و بعد A2. ترتیب داخلی partition 0 حفظ شده است.',
    { readOrder: [1, 0, 2], activeRead: 2 },
  )
  push(
    'در پایان partition 2 می‌آید: C1 و بعد C2. ترتیب داخلی هر پارتیشن درست است، اما ترتیب کلی خواندن B1، A1، A2، C1، C2 با ترتیب تولید یکی نیست.',
    { readOrder: STAGE2_READ, activeRead: 4 },
  )
  push(
    'قانون کلی: کافکا فقط ترتیب درون هر پارتیشن را تضمین می‌کند. برای حفظ ترتیب رویدادهای مرتبط، آن‌ها را با یک Key یکسان به یک پارتیشن هدایت کنید؛ ترتیب سراسری بین پارتیشن‌ها تضمین نمی‌شود.',
  )

  return snapshots
}

const SNAPSHOTS = buildSnapshots()
const TOTAL_STEPS = SNAPSHOTS.length

const LANE_TOP = (lane: number) => 84 + lane * 80
const LANE_HEIGHT = 64
const BOX_START_X = 120
const BOX_WIDTH = 100
const BOX_GAP = 10

const partitionOf = (rec: Rec, stage: 1 | 2) => (stage === 1 ? rec.p1 : rec.p2)
const offsetOf = (rec: Rec, stage: 1 | 2) => (stage === 1 ? rec.o1 : rec.o2)

function produceBoxClass(active: boolean): string {
  return active
    ? 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
    : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
}

function readBoxClass(mark: 'ok' | 'warn' | 'idle'): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-500'
    case 'warn':
      return 'fill-amber-50 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-500'
    default:
      return 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
  }
}

export function PartitionOrderingExplainer() {
  const [step, setStep] = useState(0)

  const snapshot = SNAPSHOTS[step]
  const isLast = step === TOTAL_STEPS - 1

  const goTo = (next: number) => {
    setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, next)))
  }

  const lanes = [0, 1, 2]

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-start gap-2 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            توضیح تعاملی گام‌به‌گام
          </span>
          <h3 className="m-0 text-lg font-extrabold text-slate-900 dark:text-white">
            ترتیب پیام‌ها کجا تضمین می‌شود؟
          </h3>
        </div>
        <Badge variant="primary">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </Badge>
      </div>

      <div className="mt-4 flex gap-2">
        <div
          className={`flex-1 rounded-lg border px-2 py-2 text-center text-[13px] transition-colors ${
            snapshot.stage === 1
              ? 'border-primary-400 bg-primary-50 text-primary-700 dark:border-primary-600 dark:bg-primary-950/50 dark:text-primary-200'
              : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400'
          }`}
        >
          ۱ · همه در یک پارتیشن
        </div>
        <div
          className={`flex-1 rounded-lg border px-2 py-2 text-center text-[13px] transition-colors ${
            snapshot.stage === 2
              ? 'border-primary-400 bg-primary-50 text-primary-700 dark:border-primary-600 dark:bg-primary-950/50 dark:text-primary-200'
              : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400'
          }`}
        >
          ۲ · پخش بین پارتیشن‌ها
        </div>
      </div>

      <div
        dir="ltr"
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-start font-mono text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400"
      >
        <span>
          topic:{' '}
          <span className="font-bold text-slate-700 dark:text-slate-200">
            orders
          </span>
        </span>
        <span>
          partitions:{' '}
          <span className="font-bold text-slate-700 dark:text-slate-200">3</span>
        </span>
        <span>
          produced:{' '}
          <span className="font-bold text-slate-700 dark:text-slate-200">
            A1 → B1 → A2 → C1 → C2
          </span>
        </span>
      </div>

      <div className="mt-3">
        <div
          className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={step + 1}
          aria-label="پیشرفت توضیح تعاملی"
        >
          <div
            className="h-full rounded-full bg-primary-500 transition-[width] duration-300 motion-reduce:transition-none dark:bg-primary-400"
            style={{ width: `${(step / (TOTAL_STEPS - 1)) * 100}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => goTo(step - 1)}
            disabled={step === 0}
            startIcon={
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            }
          >
            گام قبل
          </Button>
          <Button
            size="sm"
            onClick={() => goTo(step + 1)}
            disabled={isLast}
            startIcon={
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            }
          >
            گام بعد
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => goTo(0)}
            startIcon={
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            }
          >
            از اول
          </Button>
          <span className="ms-auto text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
          </span>
        </div>
      </div>

      <div
        aria-live="polite"
        className="mt-2.5 rounded-xl border border-slate-200 border-s-4 border-s-primary-500 bg-white p-3 dark:border-slate-800 dark:border-s-primary-400"
      >
        <p className="m-0 text-[13px] leading-7 text-slate-700 dark:text-slate-300">
          {snapshot.caption}
        </p>
      </div>

      <div
        dir="ltr"
        className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 720 400"
          role="img"
          aria-label="نمای سه پارتیشن از تاپیک orders؛ پنج رکورد تولید می‌شوند و ترتیب خواندن در حالت یک‌پارتیشنه و چندپارتیشنه مقایسه می‌شود"
          className="h-auto w-full min-w-[620px]"
        >
          <text
            x={16}
            y={18}
            fontSize={11}
            className="fill-slate-500 dark:fill-slate-400"
          >
            produced order
          </text>
          {RECORDS.map((rec, index) => {
            const x = 16 + index * 88
            const active = index === snapshot.active
            return (
              <g key={`produced-${rec.id}`}>
                <rect
                  x={x}
                  y={26}
                  width={80}
                  height={26}
                  rx={6}
                  strokeWidth={active ? 2 : 1}
                  className={`transition-colors duration-300 motion-reduce:transition-none ${
                    active
                      ? 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
                      : 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700'
                  }`}
                />
                <text
                  x={x + 40}
                  y={43}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  className="fill-slate-800 font-mono dark:fill-slate-200"
                >
                  {rec.id}
                </text>
              </g>
            )
          })}

          {lanes.map((lane) => {
            const laneRecords = RECORDS.map((rec, index) => ({ rec, index }))
              .filter(
                ({ rec }) => partitionOf(rec, snapshot.stage) === lane,
              )

            return (
              <g key={`lane-${lane}`}>
                <rect
                  x={8}
                  y={LANE_TOP(lane)}
                  width={704}
                  height={LANE_HEIGHT}
                  rx={10}
                  strokeWidth={1}
                  className="fill-slate-50/60 stroke-slate-200 dark:fill-slate-950/40 dark:stroke-slate-800"
                />
                <text
                  x={16}
                  y={LANE_TOP(lane) + 38}
                  fontSize={12}
                  fontWeight={700}
                  className="fill-slate-700 font-mono dark:fill-slate-200"
                >
                  partition {lane}
                </text>

                {laneRecords.map(({ rec, index }, slot) => {
                  const x = BOX_START_X + slot * (BOX_WIDTH + BOX_GAP)
                  const active = index === snapshot.active
                  return (
                    <g key={`rec-${rec.id}`}>
                      <rect
                        x={x}
                        y={LANE_TOP(lane) + 8}
                        width={BOX_WIDTH}
                        height={48}
                        rx={8}
                        strokeWidth={active ? 2 : 1}
                        className={`transition-colors duration-300 motion-reduce:transition-none ${produceBoxClass(
                          active,
                        )}`}
                      />
                      <text
                        x={x + BOX_WIDTH / 2}
                        y={LANE_TOP(lane) + 28}
                        textAnchor="middle"
                        fontSize={14}
                        fontWeight={700}
                        className="fill-slate-900 font-mono dark:fill-slate-100"
                      >
                        {rec.id}
                      </text>
                      <text
                        x={x + BOX_WIDTH / 2}
                        y={LANE_TOP(lane) + 45}
                        textAnchor="middle"
                        fontSize={10}
                        className="fill-slate-500 font-mono dark:fill-slate-400"
                      >
                        offset {offsetOf(rec, snapshot.stage)}
                      </text>
                    </g>
                  )
                })}

                {laneRecords.length === 0 ? (
                  <text
                    x={BOX_START_X}
                    y={LANE_TOP(lane) + 38}
                    fontSize={11}
                    className="fill-slate-400 dark:fill-slate-500"
                  >
                    هنوز رکوردی ندارد
                  </text>
                ) : null}
              </g>
            )
          })}

          <line
            x1={8}
            y1={320}
            x2={712}
            y2={320}
            strokeDasharray="4 3"
            strokeWidth={1}
            className="stroke-slate-300 dark:stroke-slate-700"
          />

          <text
            x={16}
            y={340}
            fontSize={11}
            className="fill-slate-500 dark:fill-slate-400"
          >
            read order
          </text>
          {RECORDS.map((_, position) => {
            const x = BOX_START_X + position * (BOX_WIDTH + BOX_GAP)
            const hasRead = position < snapshot.readOrder.length
            const recIndex = hasRead ? snapshot.readOrder[position] : -1
            const rec = hasRead ? RECORDS[recIndex] : null
            const mark: 'ok' | 'warn' | 'idle' = !hasRead
              ? 'idle'
              : recIndex === position
                ? 'ok'
                : 'warn'
            const active = position === snapshot.activeRead

            return (
              <g key={`read-${position}`}>
                <rect
                  x={x}
                  y={348}
                  width={BOX_WIDTH}
                  height={44}
                  rx={8}
                  strokeWidth={active ? 2.5 : 1}
                  strokeDasharray={hasRead ? undefined : '4 3'}
                  className={`transition-colors duration-300 motion-reduce:transition-none ${readBoxClass(
                    mark,
                  )}`}
                />
                {rec ? (
                  <>
                    <text
                      x={x + BOX_WIDTH / 2}
                      y={368}
                      textAnchor="middle"
                      fontSize={13}
                      fontWeight={700}
                      className="fill-slate-900 font-mono dark:fill-slate-100"
                    >
                      {rec.id}
                    </text>
                    <text
                      x={x + BOX_WIDTH / 2}
                      y={383}
                      textAnchor="middle"
                      fontSize={9}
                      className="fill-slate-500 font-mono dark:fill-slate-400"
                    >
                      P{partitionOf(rec, snapshot.stage)} ·{' '}
                      {offsetOf(rec, snapshot.stage)}
                    </text>
                  </>
                ) : (
                  <text
                    x={x + BOX_WIDTH / 2}
                    y={374}
                    textAnchor="middle"
                    fontSize={11}
                    className="fill-slate-400 dark:fill-slate-500"
                  >
                    —
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن کل نمودار، آن را افقی بکشید.
      </p>

      <p className="mt-3 text-[10px] leading-5 text-slate-400 dark:text-slate-500">
        برای خوانایی، فقط پنج رکورد نشان داده شده است. رنگ{' '}
        <Ltr>emerald</Ltr> یعنی رکورد در همان جایگاه ترتیب تولید خوانده شد و رنگ{' '}
        <Ltr>amber</Ltr> یعنی جایگاهش با ترتیب تولید فرق دارد؛ منطق همان چیزی است
        که کافکا اجرا می‌کند: ترتیب فقط درون هر پارتیشن تضمین می‌شود.
      </p>
    </div>
  )
}
