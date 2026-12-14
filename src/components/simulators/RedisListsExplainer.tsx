import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2

type WorkerStatus = 'idle' | 'blocked' | 'served'
type WorkerId = 'A' | 'B'

interface Worker {
  id: WorkerId
  status: WorkerStatus
  result?: string
}

type Flow =
  | { type: 'LPUSH' | 'LPOP' | 'RPOP' }
  | { type: 'BLPOP'; worker: WorkerId }
  | { type: 'serve'; worker: WorkerId; item: string }

interface Snapshot {
  stage: Stage
  caption: ReactNode
  command: string
  result?: string
  resultMark?: Mark
  items: string[]
  highlightIndex?: number
  flow?: Flow
  workers?: Worker[]
}

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    command: 'LRANGE orders 0 -1',
    result: '(empty list)',
    resultMark: 'muted',
    items: [],
    caption: (
      <>
        لیست <Ltr>orders</Ltr> خالی است و <Ltr>LLEN orders</Ltr> برابر ۰ است. سر
        لیست (<Ltr>index 0</Ltr>) سمت چپ و ته آن (<Ltr>index -1</Ltr>) سمت راست
        است؛ <Ltr>LPUSH</Ltr> از سر اضافه می‌کند و <Ltr>RPOP</Ltr> از ته
        برمی‌دارد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'LPUSH orders order:1001',
    result: '(integer) 1',
    resultMark: 'ok',
    items: ['order:1001'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH orders order:1001</Ltr> مقدار <Ltr>order:1001</Ltr> را به سر
        لیست اضافه کرد. حالا تنها عضو لیست است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'LPUSH orders order:1002',
    result: '(integer) 2',
    resultMark: 'ok',
    items: ['order:1002', 'order:1001'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH orders order:1002</Ltr> عضو تازه را به سر اضافه کرد؛ پس
        <Ltr> order:1002</Ltr> در <Ltr>index 0</Ltr> نشست و
        <Ltr> order:1001</Ltr> به سمت ته رفت.
      </>
    ),
  },
  {
    stage: 1,
    command: 'LPUSH orders order:1003',
    result: '(integer) 3',
    resultMark: 'ok',
    items: ['order:1003', 'order:1002', 'order:1001'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH orders order:1003</Ltr> هم به سر اضافه شد. لیست از سر به ته
        برابر <Ltr>order:1003</Ltr>، <Ltr>order:1002</Ltr> و
        <Ltr> order:1001</Ltr> است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'RPOP orders',
    result: '"order:1001"',
    resultMark: 'ok',
    items: ['order:1003', 'order:1002'],
    flow: { type: 'RPOP' },
    caption: (
      <>
        <Ltr>RPOP orders</Ltr> از ته لیست برداشت و <Ltr>order:1001</Ltr> را
        برگرداند؛ قدیمی‌ترین سفارش اول خارج شد، پس ترکیب <Ltr>LPUSH</Ltr> و
        <Ltr> RPOP</Ltr> یک صف <Ltr>FIFO</Ltr> است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'LPOP orders',
    result: '"order:1003"',
    resultMark: 'ok',
    items: ['order:1002'],
    flow: { type: 'LPOP' },
    caption: (
      <>
        حالا <Ltr>LPOP orders</Ltr> از سر لیست برداشت و <Ltr>order:1003</Ltr> را
        برگرداند؛ تازه‌ترین عضو اول خارج شد. همین نشان می‌دهد
        <Ltr> LPUSH</Ltr> و <Ltr>LPOP</Ltr> پشته <Ltr>LIFO</Ltr> می‌سازند و
        انتخاب سر و ته تعیین‌کننده است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LRANGE jobs 0 -1',
    result: '(empty list)',
    resultMark: 'muted',
    items: [],
    workers: [
      { id: 'A', status: 'idle' },
      { id: 'B', status: 'idle' },
    ],
    caption: (
      <>
        لیست <Ltr>jobs</Ltr> خالی است و هنوز هیچ کارگری منتظر نیست. کارگرها
        می‌توانستند مرتب با <Ltr>LPOP</Ltr> تلاش کنند و <Ltr>nil</Ltr> بگیرند؛
        به‌جای آن از <Ltr>BLPOP</Ltr> استفاده می‌کنیم.
      </>
    ),
  },
  {
    stage: 2,
    command: 'BLPOP jobs 0    # worker A',
    result: 'blocked',
    resultMark: 'warn',
    items: [],
    flow: { type: 'BLPOP', worker: 'A' },
    workers: [
      { id: 'A', status: 'blocked' },
      { id: 'B', status: 'idle' },
    ],
    caption: (
      <>
        کارگر <Ltr>A</Ltr> دستور <Ltr>BLPOP jobs 0</Ltr> را اجرا کرد. چون لیست
        خالی است، اتصال <Ltr>A</Ltr> مسدود شد و در انتظار نشست؛ مقدار
        <Ltr> 0</Ltr> یعنی مهلت نامحدود. سرور <Ltr>Redis</Ltr> مسدود نشده و به
        بقیه کلاینت‌ها سرویس می‌دهد.
      </>
    ),
  },
  {
    stage: 2,
    command: 'BLPOP jobs 0    # worker B',
    result: 'waiting after A',
    resultMark: 'warn',
    items: [],
    flow: { type: 'BLPOP', worker: 'B' },
    workers: [
      { id: 'A', status: 'blocked' },
      { id: 'B', status: 'blocked' },
    ],
    caption: (
      <>
        کارگر <Ltr>B</Ltr> هم <Ltr>BLPOP jobs 0</Ltr> زد و در صف انتظار بعد از
        <Ltr> A</Ltr> قرار گرفت. <Ltr>Redis</Ltr> منتظران یک کلید را به ترتیب
        رسیدن نگه می‌دارد؛ پس اگر کاری برسد، اول به <Ltr>A</Ltr> می‌رسد.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPUSH jobs job:7',
    result: '["jobs", "job:7"] → A',
    resultMark: 'ok',
    items: [],
    flow: { type: 'serve', worker: 'A', item: 'job:7' },
    workers: [
      { id: 'A', status: 'served', result: '["jobs", "job:7"]' },
      { id: 'B', status: 'blocked' },
    ],
    caption: (
      <>
        <Ltr>LPUSH jobs job:7</Ltr> عضو را به سر لیست اضافه کرد. چون کارگر
        <Ltr> A</Ltr> از قبل منتظر بود، <Ltr>Redis</Ltr> همان عضو را به
        <Ltr> A</Ltr> تحویل داد و <Ltr>BLPOP</Ltr> او مقدار
        <Ltr> ["jobs", "job:7"]</Ltr> را برگرداند. لیست دوباره خالی است و
        <Ltr> A</Ltr> حالا مشغول پردازش است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPUSH jobs job:8',
    result: '["jobs", "job:8"] → B',
    resultMark: 'ok',
    items: [],
    flow: { type: 'serve', worker: 'B', item: 'job:8' },
    workers: [
      { id: 'A', status: 'served', result: '["jobs", "job:7"]' },
      { id: 'B', status: 'served', result: '["jobs", "job:8"]' },
    ],
    caption: (
      <>
        با <Ltr>LPUSH jobs job:8</Ltr> نوبت به کارگر <Ltr>B</Ltr> رسید و او
        <Ltr> ["jobs", "job:8"]</Ltr> را گرفت. اگر هیچ کارگری منتظر نبود، عضو
        در لیست می‌ماند تا بعداً برداشته شود؛ <Ltr>BLPOP</Ltr> فقط منتظران همان
        کلید را بیدار می‌کند.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.stage === 2,
)

const SLOT_X = [114, 236, 358, 480]
const SLOT_W = 106
const SLOT_H = 64
const SLOT_Y = 126

const QUEUE_SLOTS = [64, 170, 276]
const QUEUE_SLOT_W = 92
const QUEUE_SLOT_H = 58
const QUEUE_SLOT_Y = 124

function workerMark(worker: Worker, flow?: Flow): Mark {
  if (flow && 'worker' in flow && flow.worker === worker.id) {
    return flow.type === 'serve' ? 'ok' : 'active'
  }
  if (worker.status === 'served') return 'ok'
  if (worker.status === 'blocked') return 'warn'
  return 'idle'
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  active,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  active: boolean
}) {
  return (
    <>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeDasharray="5 4"
        strokeWidth={active ? 2.6 : 1.4}
        className={
          active
            ? 'stroke-primary-500 dark:stroke-primary-400'
            : 'stroke-slate-300 dark:stroke-slate-700'
        }
      />
      <polygon
        points={`${x2},${y2} ${x2 + (x2 >= x1 ? -12 : 12)},${y2 - 6} ${
          x2 + (x2 >= x1 ? -12 : 12)
        },${y2 + 6}`}
        className={
          active
            ? 'fill-primary-500 dark:fill-primary-400'
            : 'fill-slate-300 dark:fill-slate-700'
        }
      />
    </>
  )
}

export function RedisListsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const context =
    snapshot.stage === 1
      ? 'key: orders · pair: LPUSH + RPOP · indexes: 0 (head) .. -1 (tail)'
      : 'key: jobs · BLPOP jobs 0 · workers: A, B · timeout: 0 (indefinite)'

  return (
    <ExplainerFrame
      title="هر دستور چطور سر و ته List را تغییر می‌دهد و BLPOP چه زمانی کارگر را بیدار می‌کند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={<span>{context}</span>}
      stages={[
        {
          label: '۱ · صف و پشته',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · صف مسدودشونده BLPOP',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام تغییرات یک List در Redis برای صف، پشته و انتظار کارگرها با BLPOP"
      viewBox="0 0 720 320"
      minWidth={640}
      footnote="برای خوانایی، لیست با چند عضو و دو کارگر نمایش داده شده است؛ ترتیب اعضا و نتیجه دستورها همان رفتار واقعی Redis است."
    >
      <text
        x={360}
        y={28}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-sm font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      {snapshot.result ? (
        <g>
          <rect
            x={210}
            y={42}
            width={300}
            height={28}
            rx={14}
            strokeWidth={1.4}
            className={boxClass(snapshot.resultMark ?? 'idle')}
          />
          <text
            x={360}
            y={60}
            textAnchor="middle"
            className="fill-slate-800 font-mono text-xs font-bold dark:fill-slate-100"
          >
            {snapshot.result}
          </text>
        </g>
      ) : null}

      {snapshot.stage === 1 ? (
        <>
          <text
            x={SLOT_X[0] + SLOT_W / 2}
            y={112}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
          >
            HEAD · index 0
          </text>
          <text
            x={SLOT_X[3] + SLOT_W / 2}
            y={112}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
          >
            TAIL · index -1
          </text>

          {SLOT_X.map((x, index) => {
            const value = snapshot.items[index]
            const mark: Mark = !value
              ? 'muted'
              : snapshot.highlightIndex === index
                ? 'active'
                : 'idle'
            return (
              <g key={x}>
                <rect
                  x={x}
                  y={SLOT_Y}
                  width={SLOT_W}
                  height={SLOT_H}
                  rx={10}
                  strokeWidth={2}
                  strokeDasharray={value ? undefined : '4 4'}
                  className={boxClass(mark)}
                />
                <text
                  x={x + SLOT_W / 2}
                  y={SLOT_Y + SLOT_H / 2 + 4}
                  textAnchor="middle"
                  className={`font-mono text-[11px] font-bold ${
                    value
                      ? 'fill-slate-800 dark:fill-slate-100'
                      : 'fill-slate-400 dark:fill-slate-600'
                  }`}
                >
                  {value ?? '—'}
                </text>
              </g>
            )
          })}

          {snapshot.flow?.type === 'LPUSH' ? (
            <>
              <Arrow
                x1={52}
                y1={SLOT_Y + SLOT_H / 2}
                x2={106}
                y2={SLOT_Y + SLOT_H / 2}
                active
              />
              <text
                x={79}
                y={SLOT_Y - 8}
                textAnchor="middle"
                className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
              >
                LPUSH
              </text>
            </>
          ) : null}

          {snapshot.flow?.type === 'LPOP' ? (
            <>
              <Arrow
                x1={104}
                y1={SLOT_Y + SLOT_H / 2}
                x2={50}
                y2={SLOT_Y + SLOT_H / 2}
                active
              />
              <text
                x={77}
                y={SLOT_Y - 8}
                textAnchor="middle"
                className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
              >
                LPOP
              </text>
            </>
          ) : null}

          {snapshot.flow?.type === 'RPOP' ? (
            <>
              <Arrow
                x1={596}
                y1={SLOT_Y + SLOT_H / 2}
                x2={660}
                y2={SLOT_Y + SLOT_H / 2}
                active
              />
              <text
                x={628}
                y={SLOT_Y - 8}
                textAnchor="middle"
                className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
              >
                RPOP
              </text>
            </>
          ) : null}

          <text
            x={360}
            y={238}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[11px] dark:fill-slate-400"
          >
            LLEN orders = {snapshot.items.length}
          </text>
        </>
      ) : (
        <>
          <text
            x={QUEUE_SLOTS[0]}
            y={108}
            className="fill-slate-600 font-mono text-xs font-bold dark:fill-slate-300"
          >
            LIST jobs · LLEN 0
          </text>
          {QUEUE_SLOTS.map((x) => (
            <g key={x}>
              <rect
                x={x}
                y={QUEUE_SLOT_Y}
                width={QUEUE_SLOT_W}
                height={QUEUE_SLOT_H}
                rx={10}
                strokeWidth={1.6}
                strokeDasharray="4 4"
                className={boxClass('muted')}
              />
              <text
                x={x + QUEUE_SLOT_W / 2}
                y={QUEUE_SLOT_Y + QUEUE_SLOT_H / 2 + 4}
                textAnchor="middle"
                className="fill-slate-400 font-mono text-xs dark:fill-slate-600"
              >
                —
              </text>
            </g>
          ))}

          <text
            x={472}
            y={108}
            className="fill-slate-600 font-mono text-xs font-bold dark:fill-slate-300"
          >
            CLIENTS · BLPOP jobs 0
          </text>

          {snapshot.workers?.map((worker) => {
            const isA = worker.id === 'A'
            const cardY = isA ? 124 : 206
            const mark = workerMark(worker, snapshot.flow)
            const statusText =
              worker.status === 'idle'
                ? 'idle'
                : worker.status === 'blocked'
                  ? 'blocked · waiting'
                  : `got: ${worker.result}`

            return (
              <g key={worker.id}>
                <rect
                  x={472}
                  y={cardY}
                  width={210}
                  height={70}
                  rx={10}
                  strokeWidth={2}
                  className={boxClass(mark)}
                />
                <text
                  x={488}
                  y={cardY + 26}
                  className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
                >
                  worker {worker.id}
                </text>
                <text
                  x={488}
                  y={cardY + 48}
                  className={`font-mono text-[10px] font-bold ${
                    worker.status === 'blocked'
                      ? 'fill-amber-700 dark:fill-amber-300'
                      : worker.status === 'served'
                        ? 'fill-emerald-700 dark:fill-emerald-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {statusText}
                </text>
              </g>
            )
          })}

          {snapshot.workers
            ?.filter((worker) => worker.status !== 'idle')
            .map((worker) => {
              const isA = worker.id === 'A'
              const isServing =
                snapshot.flow?.type === 'serve' &&
                snapshot.flow.worker === worker.id
              const isBlockingCall =
                snapshot.flow?.type === 'BLPOP' &&
                snapshot.flow.worker === worker.id

              if (isServing) {
                const path = isA
                  ? 'M 368 153 H 472'
                  : 'M 368 153 H 420 V 241 H 472'
                return (
                  <g key={`conn-${worker.id}`}>
                    <path
                      d={path}
                      fill="none"
                      strokeDasharray="5 4"
                      strokeWidth={2.6}
                      className="stroke-primary-500 dark:stroke-primary-400"
                    />
                    <polygon
                      points={
                        isA
                          ? '472,153 460,147 460,159'
                          : '472,241 460,235 460,247'
                      }
                      className="fill-primary-500 dark:fill-primary-400"
                    />
                    <text
                      x={isA ? 420 : 438}
                      y={isA ? 143 : 231}
                      textAnchor="middle"
                      className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
                    >
                      {snapshot.flow?.type === 'serve'
                        ? snapshot.flow.item
                        : ''}
                    </text>
                  </g>
                )
              }

              const active = isBlockingCall
              const path = isA
                ? 'M 472 153 H 368'
                : 'M 472 241 H 420 V 153 H 368'

              return (
                <g key={`conn-${worker.id}`}>
                  <path
                    d={path}
                    fill="none"
                    strokeDasharray="5 4"
                    strokeWidth={active ? 2.6 : 1.4}
                    className={
                      active
                        ? 'stroke-primary-500 dark:stroke-primary-400'
                        : 'stroke-slate-300 dark:stroke-slate-700'
                    }
                  />
                  <polygon
                    points="368,153 380,147 380,159"
                    className={
                      active
                        ? 'fill-primary-500 dark:fill-primary-400'
                        : 'fill-slate-300 dark:fill-slate-700'
                    }
                  />
                  {active ? (
                    <text
                      x={isA ? 420 : 438}
                      y={isA ? 143 : 231}
                      textAnchor="middle"
                      className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
                    >
                      BLPOP
                    </text>
                  ) : null}
                </g>
              )
            })}
        </>
      )}
    </ExplainerFrame>
  )
}
