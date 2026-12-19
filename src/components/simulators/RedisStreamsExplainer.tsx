import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2
type ReaderId = 'A' | 'B'
type WorkerId = 'worker-1' | 'worker-2'

interface StreamOrder {
  id: string
  orderId: number
  amount: number
}

interface ReaderState {
  lastId: string
  got?: number
}

interface WorkerState {
  delivered: number[]
  pending: number[]
  last?: number
}

interface Flow {
  direction: 'read' | 'ack'
  orderId: number
  reader?: ReaderId
  worker?: WorkerId
}

interface Snapshot {
  stage: Stage
  command: string
  result: string
  resultMark: Mark
  highlight: number[]
  activeReader?: ReaderId
  readers?: Record<ReaderId, ReaderState>
  workers?: Record<WorkerId, WorkerState>
  flow?: Flow
  caption: ReactNode
}

const ORDERS: StreamOrder[] = [
  { id: '1710000000000-0', orderId: 101, amount: 500 },
  { id: '1710000000100-0', orderId: 102, amount: 800 },
  { id: '1710000000200-0', orderId: 103, amount: 300 },
]

function orderById(orderId: number): StreamOrder {
  const order = ORDERS.find((item) => item.orderId === orderId)
  if (!order) throw new Error(`Unknown order ${orderId}`)
  return order
}

const EMPTY_WORKER: WorkerState = { delivered: [], pending: [] }

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    command: 'XLEN orders',
    result: '(integer) 3',
    resultMark: 'ok',
    highlight: [],
    readers: {
      A: { lastId: '0-0' },
      B: { lastId: '0-0' },
    },
    caption: (
      <>
        سه سفارش در <Ltr>Stream</Ltr> <Ltr>orders</Ltr> ثبت شده‌اند و هنوز
        هیچ‌کدام خوانده نشده است. دو خوانندهٔ مستقل <Ltr>A</Ltr> و <Ltr>B</Ltr>{' '}
        هر کدام شناسهٔ آخرین پیام خوانده‌شدهٔ خودشان را نگه می‌دارند؛ فعلاً هر دو
        روی <Ltr>0-0</Ltr> هستند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'XREAD COUNT 1 STREAMS orders 0-0',
    result: 'order_id 101 · amount 500',
    resultMark: 'ok',
    highlight: [101],
    activeReader: 'A',
    flow: { direction: 'read', orderId: 101, reader: 'A' },
    readers: {
      A: { lastId: '1710000000000-0', got: 101 },
      B: { lastId: '0-0' },
    },
    caption: (
      <>
        خوانندهٔ <Ltr>A</Ltr> از <Ltr>0-0</Ltr> یعنی ابتدای <Ltr>Stream</Ltr>{' '}
        خواند و سفارش ۱۰۱ را گرفت. آخرین شناسهٔ خوانده‌شده نزد خودش{' '}
        <Ltr>1710000000000-0</Ltr> شد؛ در <Ltr>Redis</Ltr> چیزی حذف نشد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'XREAD COUNT 1 STREAMS orders 0-0',
    result: 'order_id 101 · amount 500',
    resultMark: 'ok',
    highlight: [101],
    activeReader: 'B',
    flow: { direction: 'read', orderId: 101, reader: 'B' },
    readers: {
      A: { lastId: '1710000000000-0', got: 101 },
      B: { lastId: '1710000000000-0', got: 101 },
    },
    caption: (
      <>
        خوانندهٔ <Ltr>B</Ltr> هم همان دستور را از <Ltr>0-0</Ltr> اجرا کرد و باز
        هم سفارش ۱۰۱ را گرفت. چون <Ltr>XREAD</Ltr> پیام را حذف نمی‌کند و هر
        خواننده شناسهٔ خودش را نگه می‌دارد، دو سرویس می‌توانند یک رویداد را
        مستقل از هم ببینند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'XREAD COUNT 1 STREAMS orders 1710000000000-0',
    result: 'order_id 102 · amount 800',
    resultMark: 'ok',
    highlight: [102],
    activeReader: 'A',
    flow: { direction: 'read', orderId: 102, reader: 'A' },
    readers: {
      A: { lastId: '1710000000100-0', got: 102 },
      B: { lastId: '1710000000000-0', got: 101 },
    },
    caption: (
      <>
        خوانندهٔ <Ltr>A</Ltr> شناسهٔ آخرین پیام خودش را به <Ltr>Redis</Ltr> داد و
        این بار سفارش ۱۰۲ را گرفت. خوانندهٔ <Ltr>B</Ltr> هنوز روی شناسهٔ قبلی
        است؛ پس هر دو مسیر خواندن مستقل از هم پیش می‌روند.
      </>
    ),
  },
  {
    stage: 2,
    command: 'XGROUP CREATE orders processing 0-0',
    result: 'OK',
    resultMark: 'ok',
    highlight: [],
    workers: {
      'worker-1': { ...EMPTY_WORKER },
      'worker-2': { ...EMPTY_WORKER },
    },
    caption: (
      <>
        گروه مصرف‌کنندهٔ <Ltr>processing</Ltr> از ابتدای <Ltr>Stream</Ltr> ساخته
        شد. از این به بعد پیام‌های تازه بین اعضای گروه تقسیم می‌شوند، نه اینکه
        به همه برسند. دو عضو <Ltr>worker-1</Ltr> و <Ltr>worker-2</Ltr> هنوز
        پیامی نگرفته‌اند.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'XREADGROUP GROUP processing worker-1 COUNT 1 STREAMS orders >',
    result: 'order_id 101 · amount 500',
    resultMark: 'ok',
    highlight: [101],
    workers: {
      'worker-1': { delivered: [101], pending: [101], last: 101 },
      'worker-2': { ...EMPTY_WORKER },
    },
    flow: { direction: 'read', orderId: 101, worker: 'worker-1' },
    caption: (
      <>
        <Ltr>worker-1</Ltr> با علامت <Ltr>&gt;</Ltr> اولین پیام تحویل‌نشده به
        گروه را خواست و سفارش ۱۰۱ را گرفت. تا وقتی پردازش را تأیید نکند، ۱۰۱ در
        فهرست <Ltr>Pending</Ltr> همین عضو می‌ماند.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'XREADGROUP GROUP processing worker-2 COUNT 1 STREAMS orders >',
    result: 'order_id 102 · amount 800',
    resultMark: 'ok',
    highlight: [102],
    workers: {
      'worker-1': { delivered: [101], pending: [101], last: 101 },
      'worker-2': { delivered: [102], pending: [102], last: 102 },
    },
    flow: { direction: 'read', orderId: 102, worker: 'worker-2' },
    caption: (
      <>
        <Ltr>worker-2</Ltr> هم پیام تحویل‌نشدهٔ بعدی را خواست و این بار سفارش
        ۱۰۲ را گرفت، نه ۱۰۱ را. تقسیم کار انجام شد: هر پیام فقط به یکی از
        اعضای گروه رسید.
      </>
    ),
  },
  {
    stage: 2,
    command: 'XPENDING orders processing',
    result: '2 pending · 101 → worker-1 · 102 → worker-2',
    resultMark: 'warn',
    highlight: [],
    workers: {
      'worker-1': { delivered: [101], pending: [101], last: 101 },
      'worker-2': { delivered: [102], pending: [102], last: 102 },
    },
    caption: (
      <>
        <Ltr>XPENDING</Ltr> نشان می‌دهد دو پیام هنوز تأییدنشده‌اند: سفارش ۱۰۱
        نزد <Ltr>worker-1</Ltr> و سفارش ۱۰۲ نزد <Ltr>worker-2</Ltr>. هر دو پیام
        همچنان در <Ltr>Stream</Ltr> اصلی باقی‌اند.
      </>
    ),
  },
  {
    stage: 2,
    command: 'XACK orders processing 1710000000000-0',
    result: '(integer) 1',
    resultMark: 'ok',
    highlight: [101],
    workers: {
      'worker-1': { delivered: [101], pending: [], last: 101 },
      'worker-2': { delivered: [102], pending: [102], last: 102 },
    },
    flow: { direction: 'ack', orderId: 101, worker: 'worker-1' },
    caption: (
      <>
        <Ltr>worker-1</Ltr> پردازش سفارش ۱۰۱ را تأیید کرد. <Ltr>XACK</Ltr> آن
        را از فهرست <Ltr>Pending</Ltr> خارج کرد، اما سفارش ۱۰۱ هنوز در{' '}
        <Ltr>Stream</Ltr> <Ltr>orders</Ltr> هست؛ حذف نشده است.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'XREADGROUP GROUP processing worker-1 COUNT 1 STREAMS orders >',
    result: 'order_id 103 · amount 300',
    resultMark: 'ok',
    highlight: [103],
    workers: {
      'worker-1': { delivered: [101, 103], pending: [103], last: 103 },
      'worker-2': { delivered: [102], pending: [102], last: 102 },
    },
    flow: { direction: 'read', orderId: 103, worker: 'worker-1' },
    caption: (
      <>
        <Ltr>worker-1</Ltr> دوباره با <Ltr>&gt;</Ltr> پیام تازه خواست و سفارش
        ۱۰۳ را گرفت؛ پیام‌های ۱۰۱ و ۱۰۲ دوباره تحویل داده نشدند. حالا{' '}
        <Ltr>worker-2</Ltr> هنوز ۱۰۲ را تأیید نکرده و <Ltr>worker-1</Ltr> یک
        پیام <Ltr>Pending</Ltr> دارد. قاعده کلی همین است:{' '}
        <Ltr>XREAD</Ltr> برای هر خواننده مستقل است، اما <Ltr>Consumer Group</Ltr>{' '}
        هر پیام را یک بار به یک عضو می‌دهد و تا <Ltr>XACK</Ltr> آن را در{' '}
        <Ltr>Pending</Ltr> نگه می‌دارد.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 2)

const STREAM_X = 56
const STREAM_Y = 98
const STREAM_W = 648
const STREAM_H = 88
const SLOT_W = 198
const SLOT_H = 68
const SLOT_Y = 108
const SLOT_X = [70, 280, 490]

const READER_A_X = 72
const READER_B_X = 394
const READER_W = 294
const READER_Y = 256
const CARD_H = 124

const WORKER_CARD_Y = 252
const STAGE_ONE_FOOTER_Y = 408
const STAGE_TWO_FOOTER_Y = 408

function readerMark(snapshot: Snapshot, reader: ReaderId): Mark {
  if (snapshot.activeReader === reader) return 'active'
  return snapshot.readers?.[reader]?.got ? 'ok' : 'idle'
}

function workerMark(snapshot: Snapshot, worker: WorkerId): Mark {
  if (snapshot.flow?.worker === worker) return 'active'
  const state = snapshot.workers?.[worker]
  if (!state) return 'idle'
  if (state.pending.length > 0) return 'warn'
  return state.delivered.length > 0 ? 'ok' : 'idle'
}

function entryMark(snapshot: Snapshot, orderId: number): Mark {
  if (snapshot.highlight.includes(orderId)) return 'active'
  if (snapshot.stage === 2 && snapshot.workers) {
    const workers = Object.values(snapshot.workers)
    const isPending = workers.some((worker) =>
      worker.pending.includes(orderId),
    )
    if (isPending) return 'warn'
    const isAcked = workers.some(
      (worker) =>
        worker.delivered.includes(orderId) &&
        !worker.pending.includes(orderId),
    )
    if (isAcked) return 'ok'
  }
  return 'idle'
}

function pendingTotal(snapshot: Snapshot): number {
  if (!snapshot.workers) return 0
  return Object.values(snapshot.workers).reduce(
    (total, worker) => total + worker.pending.length,
    0,
  )
}

function FlowArrow({
  fromX,
  fromY,
  toX,
  toY,
  direction,
}: {
  fromX: number
  fromY: number
  toX: number
  toY: number
  direction: 'down' | 'up'
}) {
  const points =
    direction === 'down'
      ? `${toX},${toY} ${toX - 6},${toY - 12} ${toX + 6},${toY - 12}`
      : `${toX},${toY} ${toX - 6},${toY + 12} ${toX + 6},${toY + 12}`

  return (
    <>
      <path
        d={`M ${fromX} ${fromY} V 208 H ${toX} V ${
          direction === 'down' ? toY - 12 : toY + 12
        }`}
        fill="none"
        strokeDasharray="5 4"
        strokeWidth={2.6}
        className="stroke-primary-500 dark:stroke-primary-400"
      />
      <polygon
        points={points}
        className="fill-primary-500 dark:fill-primary-400"
      />
    </>
  )
}

export function RedisStreamsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const context =
    snapshot.stage === 1
      ? 'stream: orders · entries: 3 · readers: A, B · pattern: XREAD (independent)'
      : 'stream: orders · group: processing · consumers: worker-1, worker-2 · pattern: XREADGROUP >'

  const pending = pendingTotal(snapshot)

  return (
    <ExplainerFrame
      title="خواندن مستقل با XREAD چه فرقی با تقسیم کار در Consumer Group دارد؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={<span>{context}</span>}
      stages={[
        {
          label: '۱ · خواننده‌های مستقل',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · گروه مصرف‌کننده',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام تفاوت خواندن مستقل با XREAD و تقسیم پیام‌ها در Consumer Group با XREADGROUP، XPENDING و XACK در Redis Streams"
      viewBox="0 0 760 424"
      minWidth={680}
      footnote="برای خوانایی فقط سه سفارش و دو مصرف‌کننده نمایش داده شده است؛ ترتیب شناسه‌ها، تحویل پیام‌ها، فهرست Pending و خروجی دستورها همان رفتار واقعی Redis Streams است."
    >
      <text
        x={380}
        y={25}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      <rect
        x={160}
        y={37}
        width={440}
        height={27}
        rx={13}
        strokeWidth={1.4}
        className={boxClass(snapshot.resultMark)}
      />
      <text
        x={380}
        y={55}
        textAnchor="middle"
        className="fill-slate-800 font-mono text-[11px] font-bold dark:fill-slate-100"
      >
        {snapshot.result}
      </text>

      <text
        x={64}
        y={90}
        className="fill-slate-600 font-mono text-[11px] font-bold dark:fill-slate-300"
      >
        STREAM orders
      </text>
      <text
        x={696}
        y={90}
        textAnchor="end"
        className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
      >
        XLEN 3
      </text>

      <rect
        x={STREAM_X}
        y={STREAM_Y}
        width={STREAM_W}
        height={STREAM_H}
        rx={14}
        strokeWidth={1.4}
        strokeDasharray="5 4"
        className="fill-slate-50 stroke-slate-200 dark:fill-slate-950/40 dark:stroke-slate-800"
      />

      {ORDERS.map((order, index) => {
        const x = SLOT_X[index]
        const mark = entryMark(snapshot, order.orderId)
        return (
          <g key={order.orderId}>
            <rect
              x={x}
              y={SLOT_Y}
              width={SLOT_W}
              height={SLOT_H}
              rx={10}
              strokeWidth={2}
              className={boxClass(mark)}
            />
            <text
              x={x + SLOT_W / 2}
              y={131}
              textAnchor="middle"
              className="fill-slate-800 font-mono text-[10px] font-bold dark:fill-slate-100"
            >
              {order.id}
            </text>
            <text
              x={x + SLOT_W / 2}
              y={153}
              textAnchor="middle"
              className="fill-slate-600 font-mono text-[10px] dark:fill-slate-300"
            >
              {`order_id ${order.orderId} · amount ${order.amount}`}
            </text>
          </g>
        )
      })}

      {snapshot.stage === 1 && snapshot.readers ? (
        <>
          {snapshot.flow?.reader
            ? (() => {
                const reader = snapshot.flow.reader
                const orderIndex = ORDERS.findIndex(
                  (order) => order.orderId === snapshot.flow?.orderId,
                )
                const fromX = SLOT_X[orderIndex] + SLOT_W / 2
                const toX =
                  reader === 'A'
                    ? READER_A_X + READER_W / 2
                    : READER_B_X + READER_W / 2
                return (
                  <FlowArrow
                    fromX={fromX}
                    fromY={STREAM_Y + STREAM_H - 10}
                    toX={toX}
                    toY={READER_Y - 8}
                    direction="down"
                  />
                )
              })()
            : null}

          {(['A', 'B'] as ReaderId[]).map((reader) => {
            const x = reader === 'A' ? READER_A_X : READER_B_X
            const state = snapshot.readers?.[reader]
            const mark = readerMark(snapshot, reader)
            const gotOrder =
              state?.got !== undefined ? orderById(state.got) : undefined

            return (
              <g key={reader}>
                <rect
                  x={x}
                  y={READER_Y}
                  width={READER_W}
                  height={CARD_H}
                  rx={12}
                  strokeWidth={2}
                  className={boxClass(mark)}
                />
                <text
                  x={x + 16}
                  y={READER_Y + 26}
                  className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
                >
                  {`reader ${reader}`}
                </text>
                <text
                  x={x + 16}
                  y={READER_Y + 52}
                  className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                >
                  {`last-id: ${state?.lastId ?? '0-0'}`}
                </text>
                <text
                  x={x + 16}
                  y={READER_Y + 78}
                  className={`font-mono text-[10px] font-bold ${
                    gotOrder
                      ? 'fill-emerald-700 dark:fill-emerald-300'
                      : 'fill-slate-400 dark:fill-slate-600'
                  }`}
                >
                  {gotOrder
                    ? `got: order_id ${gotOrder.orderId} · amount ${gotOrder.amount}`
                    : 'got: —'}
                </text>
                <text
                  x={x + 16}
                  y={READER_Y + 102}
                  className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
                >
                  own cursor · XREAD does not delete
                </text>
              </g>
            )
          })}

          <text
            x={380}
            y={STAGE_ONE_FOOTER_Y}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
          >
            two independent readers · each keeps its own last-id
          </text>
        </>
      ) : null}

      {snapshot.stage === 2 && snapshot.workers ? (
        <>
          <rect
            x={STREAM_X}
            y={206}
            width={STREAM_W}
            height={180}
            rx={14}
            strokeWidth={1.4}
            strokeDasharray="5 4"
            className="fill-slate-50/60 stroke-slate-300 dark:fill-slate-950/30 dark:stroke-slate-700"
          />
          <text
            x={380}
            y={225}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[11px] font-bold dark:fill-slate-300"
          >
            CONSUMER GROUP processing
          </text>
          <text
            x={380}
            y={241}
            textAnchor="middle"
            className={`font-mono text-[10px] ${
              pending > 0
                ? 'fill-amber-700 dark:fill-amber-300'
                : 'fill-slate-400 dark:fill-slate-500'
            }`}
          >
            {`PEL: ${pending} pending`}
          </text>

          {snapshot.flow
            ? (() => {
                const flow = snapshot.flow
                const orderIndex = ORDERS.findIndex(
                  (order) => order.orderId === flow.orderId,
                )
                const streamX = SLOT_X[orderIndex] + SLOT_W / 2
                const workerX =
                  flow.worker === 'worker-1'
                    ? READER_A_X + READER_W / 2
                    : READER_B_X + READER_W / 2

                if (flow.direction === 'ack') {
                  return (
                    <>
                      <FlowArrow
                        fromX={workerX}
                        fromY={WORKER_CARD_Y + 4}
                        toX={streamX}
                        toY={STREAM_Y + STREAM_H - 4}
                        direction="up"
                      />
                      <text
                        x={(workerX + streamX) / 2}
                        y={200}
                        textAnchor="middle"
                        className="fill-primary-700 font-mono text-[9px] font-bold dark:fill-primary-300"
                      >
                        XACK
                      </text>
                    </>
                  )
                }

                return (
                  <>
                    <FlowArrow
                      fromX={streamX}
                      fromY={STREAM_Y + STREAM_H - 4}
                      toX={workerX}
                      toY={WORKER_CARD_Y - 8}
                      direction="down"
                    />
                    <text
                      x={(workerX + streamX) / 2}
                      y={200}
                      textAnchor="middle"
                      className="fill-primary-700 font-mono text-[9px] font-bold dark:fill-primary-300"
                    >
                      XREADGROUP
                    </text>
                  </>
                )
              })()
            : null}

          {(['worker-1', 'worker-2'] as WorkerId[]).map((worker, index) => {
            const x = index === 0 ? READER_A_X : READER_B_X
            const state = snapshot.workers?.[worker]
            const mark = workerMark(snapshot, worker)
            const lastOrder =
              state?.last !== undefined ? orderById(state.last) : undefined
            const hasPending = (state?.pending.length ?? 0) > 0

            return (
              <g key={worker}>
                <rect
                  x={x}
                  y={WORKER_CARD_Y}
                  width={READER_W}
                  height={CARD_H}
                  rx={12}
                  strokeWidth={2}
                  className={boxClass(mark)}
                />
                <text
                  x={x + 16}
                  y={WORKER_CARD_Y + 26}
                  className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
                >
                  {worker}
                </text>
                <text
                  x={x + 16}
                  y={WORKER_CARD_Y + 52}
                  className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                >
                  {lastOrder
                    ? `last: order_id ${lastOrder.orderId} · amount ${lastOrder.amount}`
                    : 'last: —'}
                </text>
                <text
                  x={x + 16}
                  y={WORKER_CARD_Y + 78}
                  className={`font-mono text-[10px] font-bold ${
                    hasPending
                      ? 'fill-amber-700 dark:fill-amber-300'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {`pending: ${
                    state && state.pending.length > 0
                      ? state.pending.join(', ')
                      : '—'
                  }`}
                </text>
                <text
                  x={x + 16}
                  y={WORKER_CARD_Y + 102}
                  className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
                >
                  member of processing · XACK when done
                </text>
              </g>
            )
          })}

          <text
            x={380}
            y={STAGE_TWO_FOOTER_Y}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
          >
            one delivery per group · pending until XACK
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
