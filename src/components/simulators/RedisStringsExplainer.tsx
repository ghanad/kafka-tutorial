import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2

interface RequestState {
  command: string
  detail?: string
  mark: Mark
}

interface Flow {
  request: 0 | 1
  direction: 'read' | 'write'
  label: string
}

interface Snapshot {
  stage: Stage
  counter: number
  counterMark: Mark
  requests: [RequestState, RequestState]
  flow?: Flow
  caption: ReactNode
}

const IDLE_REQUEST: RequestState = {
  command: '—',
  mark: 'muted',
}

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    counter: 10,
    counterMark: 'active',
    requests: [IDLE_REQUEST, IDLE_REQUEST],
    caption: (
      <>
        دو کاربر هم‌زمان درس را باز کرده‌اند. شمارنده در{' '}
        <Ltr>lesson:15:views</Ltr> از ۱۰ شروع می‌شود و اگر هر دو بازدید ثبت شود
        باید به ۱۲ برسد. در این بخش، هر درخواست اول مقدار را با{' '}
        <Ltr>GET</Ltr> می‌خواند، یکی اضافه می‌کند و بعد با <Ltr>SET</Ltr>{' '}
        می‌نویسد.
      </>
    ),
  },
  {
    stage: 1,
    counter: 10,
    counterMark: 'idle',
    requests: [
      { command: 'GET → 10', detail: 'local = 10', mark: 'active' },
      IDLE_REQUEST,
    ],
    flow: { request: 0, direction: 'read', label: 'GET 10' },
    caption: (
      <>
        درخواست اول با <Ltr>GET</Ltr> مقدار ۱۰ را خواند و در حافظه خودش نگه
        داشت، اما هنوز چیزی ننوشته است. تا وقتی <Ltr>SET</Ltr> اجرا نشود،
        مقدار <Ltr>Redis</Ltr> همان ۱۰ می‌ماند.
      </>
    ),
  },
  {
    stage: 1,
    counter: 10,
    counterMark: 'idle',
    requests: [
      { command: 'GET → 10', detail: 'local = 10', mark: 'ok' },
      { command: 'GET → 10', detail: 'local = 10', mark: 'active' },
    ],
    flow: { request: 1, direction: 'read', label: 'GET 10' },
    caption: (
      <>
        درخواست دوم هم در همین فاصله <Ltr>GET</Ltr> زد و همان ۱۰ را خواند.
        حالا هر دو درخواست مقدار ۱۰ را در حافظه خودشان دارند و هر دو قرار است
        ۱۱ بنویسند؛ هنوز شمارنده تغییر نکرده است.
      </>
    ),
  },
  {
    stage: 1,
    counter: 11,
    counterMark: 'active',
    requests: [
      { command: 'SET 11', detail: 'from local = 10', mark: 'ok' },
      { command: 'GET → 10', detail: 'local = 10', mark: 'warn' },
    ],
    flow: { request: 0, direction: 'write', label: 'SET 11' },
    caption: (
      <>
        درخواست اول <Ltr>SET</Ltr> را با مقدار ۱۱ اجرا کرد و شمارنده در{' '}
        <Ltr>Redis</Ltr> به ۱۱ رسید. درخواست دوم هنوز از مقدار قدیمی ۱۰
        استفاده می‌کند و خبری از نوشتن اولی ندارد.
      </>
    ),
  },
  {
    stage: 1,
    counter: 11,
    counterMark: 'bad',
    requests: [
      { command: 'SET 11', detail: 'from local = 10', mark: 'ok' },
      { command: 'SET 11', detail: 'from local = 10', mark: 'warn' },
    ],
    flow: { request: 1, direction: 'write', label: 'SET 11' },
    caption: (
      <>
        درخواست دوم هم ۱۱ نوشت و همان ۱۱ را دوباره روی ۱۱ انداخت. دو بازدید
        ثبت شد، اما شمارنده فقط یک واحد بالا رفت؛ این همان شرایط مسابقه یا{' '}
        <Ltr>lost update</Ltr> است. علتش این بود که <Ltr>GET</Ltr> و{' '}
        <Ltr>SET</Ltr> دو عملیات جدا بودند و در میانشان درخواست دیگری توانست
        وارد شود.
      </>
    ),
  },
  {
    stage: 2,
    counter: 10,
    counterMark: 'active',
    requests: [IDLE_REQUEST, IDLE_REQUEST],
    caption: (
      <>
        حالا از ۱۰ شروع می‌کنیم و همان سناریو را با <Ltr>INCR</Ltr> تکرار
        می‌کنیم. این بار هر درخواست به‌جای خواندن و نوشتن جداگانه، از{' '}
        <Ltr>Redis</Ltr> می‌خواهد خودش شمارنده را یک واحد افزایش دهد و مقدار
        جدید را برگرداند.
      </>
    ),
  },
  {
    stage: 2,
    counter: 11,
    counterMark: 'active',
    requests: [
      { command: 'INCR → 11', detail: 'atomic', mark: 'ok' },
      IDLE_REQUEST,
    ],
    flow: { request: 0, direction: 'write', label: 'INCR' },
    caption: (
      <>
        درخواست اول <Ltr>INCR</Ltr> زد. <Ltr>Redis</Ltr> مقدار ۱۰ را خواند،
        یکی اضافه کرد و ۱۱ را نوشت؛ هر سه مرحله در یک عملیات اتمیک انجام شد و
        نتیجه ۱۱ برگشت. هیچ درخواست دیگری نمی‌تواند وسط این عملیات وارد شود.
      </>
    ),
  },
  {
    stage: 2,
    counter: 12,
    counterMark: 'ok',
    requests: [
      { command: 'INCR → 11', detail: 'atomic', mark: 'ok' },
      { command: 'INCR → 12', detail: 'atomic', mark: 'ok' },
    ],
    flow: { request: 1, direction: 'write', label: 'INCR' },
    caption: (
      <>
        درخواست دوم هم <Ltr>INCR</Ltr> زد، اما این بار <Ltr>Redis</Ltr> مقدار
        فعلی یعنی ۱۱ را دید و آن را به ۱۲ رساند. شمارنده به ۱۲ رسید و هر دو
        بازدید ثبت شدند. تفاوت <Ltr>INCR</Ltr> با <Ltr>GET</Ltr> و{' '}
        <Ltr>SET</Ltr> همین اتمیک بودن خواندن، افزایش و نوشتن است.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.stage === 2,
)

const FLOW_POINTS = [
  {
    read: { x1: 300, y1: 132, x2: 186, y2: 196 },
    write: { x1: 186, y1: 196, x2: 300, y2: 132 },
  },
  {
    read: { x1: 420, y1: 132, x2: 534, y2: 196 },
    write: { x1: 534, y1: 196, x2: 420, y2: 132 },
  },
] as const

function arrowPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const length = 11
  const spread = 0.45
  const p1x = x2 - length * Math.cos(angle - spread)
  const p1y = y2 - length * Math.sin(angle - spread)
  const p2x = x2 - length * Math.cos(angle + spread)
  const p2y = y2 - length * Math.sin(angle + spread)
  return `${x2},${y2} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`
}

function counterValueClass(mark: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-700 dark:fill-emerald-300'
    case 'bad':
      return 'fill-rose-700 dark:fill-rose-300'
    case 'warn':
      return 'fill-amber-700 dark:fill-amber-300'
    case 'active':
      return 'fill-primary-700 dark:fill-primary-300'
    default:
      return 'fill-slate-900 dark:fill-slate-100'
  }
}

function requestCommandClass(mark: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-700 dark:fill-emerald-300'
    case 'bad':
      return 'fill-rose-700 dark:fill-rose-300'
    case 'warn':
      return 'fill-amber-700 dark:fill-amber-300'
    case 'active':
      return 'fill-primary-700 dark:fill-primary-300'
    case 'muted':
      return 'fill-slate-400 dark:fill-slate-600'
    default:
      return 'fill-slate-800 dark:fill-slate-100'
  }
}

export function RedisStringsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const flow = snapshot.flow
  const flowPoints = flow
    ? FLOW_POINTS[flow.request][flow.direction]
    : null
  const flowLabelX = flow ? (flow.request === 0 ? 243 : 477) : 0

  return (
    <ExplainerFrame
      title="چرا دو بازدید هم‌زمان با GET و SET گم می‌شود و INCR چه فرقی ایجاد می‌کند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={
        <span>
          key: lesson:15:views · type: string · concurrent clients: 2 · expected
          final value: 12
        </span>
      }
      stages={[
        {
          label: '۱ · GET و SET',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · INCR',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام دو درخواست هم‌زمان روی شمارنده Redis و مقایسه GET و SET با INCR"
      viewBox="0 0 720 330"
      minWidth={640}
      footnote="شمارنده در این نمایش از ۱۰ شروع می‌شود و دو درخواست هم‌زمان را نشان می‌دهد. برای خوانایی، ترتیب اجرای دو درخواست ساده و قطعی نمایش داده شده است؛ اعداد و خروجی دستورها همان رفتار واقعی Redis است."
    >
      <rect
        x={230}
        y={32}
        width={260}
        height={100}
        rx={14}
        strokeWidth={2}
        className={boxClass(snapshot.counterMark)}
      />
      <text
        x={360}
        y={58}
        textAnchor="middle"
        className="fill-slate-500 font-mono text-[11px] font-bold dark:fill-slate-400"
      >
        lesson:15:views
      </text>
      <text
        x={360}
        y={106}
        textAnchor="middle"
        className={`font-mono text-4xl font-bold ${counterValueClass(
          snapshot.counterMark,
        )}`}
      >
        {snapshot.counter}
      </text>
      <text
        x={360}
        y={152}
        textAnchor="middle"
        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
      >
        expected final value: 12
      </text>

      {snapshot.requests.map((request, index) => {
        const x = index === 0 ? 36 : 384
        return (
          <g key={index}>
            <rect
              x={x}
              y={196}
              width={300}
              height={94}
              rx={12}
              strokeWidth={2}
              className={boxClass(request.mark)}
            />
            <text
              x={x + 16}
              y={222}
              className="fill-slate-500 font-mono text-[10px] font-bold dark:fill-slate-400"
            >
              request {index + 1}
            </text>
            <text
              x={x + 16}
              y={254}
              className={`font-mono text-[16px] font-bold ${requestCommandClass(
                request.mark,
              )}`}
            >
              {request.command}
            </text>
            {request.detail ? (
              <text
                x={x + 16}
                y={274}
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                {request.detail}
              </text>
            ) : null}
          </g>
        )
      })}

      {flow && flowPoints ? (
        <g>
          <line
            x1={flowPoints.x1}
            y1={flowPoints.y1}
            x2={flowPoints.x2}
            y2={flowPoints.y2}
            strokeDasharray="5 4"
            strokeWidth={2.6}
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <polygon
            points={arrowPoints(
              flowPoints.x1,
              flowPoints.y1,
              flowPoints.x2,
              flowPoints.y2,
            )}
            className="fill-primary-500 dark:fill-primary-400"
          />
          <rect
            x={flowLabelX - 40}
            y={152}
            width={80}
            height={24}
            rx={8}
            strokeWidth={1}
            className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700"
          />
          <text
            x={flowLabelX}
            y={168}
            textAnchor="middle"
            className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
          >
            {flow.label}
          </text>
        </g>
      ) : null}
    </ExplainerFrame>
  )
}
