import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2 | 3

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
        است؛ برای صف <Ltr>FIFO</Ltr> از <Ltr>LPUSH</Ltr> برای ورود و
        <Ltr>RPOP</Ltr> برای خروج استفاده می‌کنیم.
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
        <Ltr>LPUSH orders order:1001</Ltr> عضو را به سر (سمت چپ) اضافه کرد.
        حالا <Ltr>order:1001</Ltr> تنها عضو لیست است و در
        <Ltr>index 0</Ltr> نشسته.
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
        <Ltr>LPUSH orders order:1002</Ltr> سفارش تازه‌تر را به سر اضافه کرد. پس
        <Ltr>order:1002</Ltr> در <Ltr>index 0</Ltr> نشست و
        <Ltr>order:1001</Ltr> به سمت ته رفت.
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
        <Ltr>LPUSH orders order:1003</Ltr> هم به سر اضافه شد. ترتیب لیست از سر
        به ته برابر <Ltr>order:1003</Ltr>، <Ltr>order:1002</Ltr> و
        <Ltr>order:1001</Ltr> است؛ یعنی قدیمی‌ترین سفارش در ته لیست مانده.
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
        <Ltr>RPOP orders</Ltr> از ته لیست برداشت و <Ltr>"order:1001"</Ltr> را
        برگرداند. قدیمی‌ترین سفارش اول خارج شد؛ ترکیب <Ltr>LPUSH</Ltr> و
        <Ltr>RPOP</Ltr> یک صف <Ltr>FIFO</Ltr> است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'RPOP orders',
    result: '"order:1002"',
    resultMark: 'ok',
    items: ['order:1003'],
    flow: { type: 'RPOP' },
    caption: (
      <>
        <Ltr>RPOP orders</Ltr> این بار <Ltr>"order:1002"</Ltr> را برگرداند؛
        سفارش‌ها به همان ترتیب ثبت از صف خارج می‌شوند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'RPOP orders',
    result: '"order:1003"',
    resultMark: 'ok',
    items: [],
    flow: { type: 'RPOP' },
    caption: (
      <>
        آخرین سفارش صف هم با <Ltr>RPOP orders</Ltr> خارج شد و لیست دوباره خالی
        است. اگر همین حالا دوباره <Ltr>RPOP</Ltr> بزنیم، چون لیستی نیست، پاسخ
        فوری <Ltr>nil</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LRANGE stack 0 -1',
    result: '(empty list)',
    resultMark: 'muted',
    items: [],
    caption: (
      <>
        لیست <Ltr>stack</Ltr> خالی است. برای پشته <Ltr>LIFO</Ltr> هر دو عمل درج
        و برداشت از یک سر انجام می‌شوند: <Ltr>LPUSH</Ltr> برای ورود و
        <Ltr>LPOP</Ltr> برای خروج، هر دو از سمت چپ.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPUSH stack undo:1',
    result: '(integer) 1',
    resultMark: 'ok',
    items: ['undo:1'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH stack undo:1</Ltr> اولین اقدام را ذخیره کرد. حالا
        <Ltr>undo:1</Ltr> تنها عضو لیست است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPUSH stack undo:2',
    result: '(integer) 2',
    resultMark: 'ok',
    items: ['undo:2', 'undo:1'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH stack undo:2</Ltr> عضو تازه را به سر اضافه کرد؛ چون سر همان
        سمت برداشت است، <Ltr>undo:2</Ltr> زودتر از <Ltr>undo:1</Ltr> بیرون
        خواهد آمد.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPUSH stack undo:3',
    result: '(integer) 3',
    resultMark: 'ok',
    items: ['undo:3', 'undo:2', 'undo:1'],
    highlightIndex: 0,
    flow: { type: 'LPUSH' },
    caption: (
      <>
        <Ltr>LPUSH stack undo:3</Ltr> هم به سر آمد. ترتیب لیست از سر به ته
        <Ltr>undo:3</Ltr>، <Ltr>undo:2</Ltr> و <Ltr>undo:1</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPOP stack',
    result: '"undo:3"',
    resultMark: 'ok',
    items: ['undo:2', 'undo:1'],
    flow: { type: 'LPOP' },
    caption: (
      <>
        <Ltr>LPOP stack</Ltr> از سر برداشت و <Ltr>"undo:3"</Ltr> را برگرداند؛
        آخرین عضوی که وارد شده بود، اولین عضو خارج شد. این همان رفتار پشته
        <Ltr>LIFO</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPOP stack',
    result: '"undo:2"',
    resultMark: 'ok',
    items: ['undo:1'],
    flow: { type: 'LPOP' },
    caption: (
      <>
        <Ltr>LPOP stack</Ltr> حالا <Ltr>"undo:2"</Ltr> را برگرداند. در پشته،
        برگرداندن آخرین اقدام برای <Ltr>Undo</Ltr> طبیعی است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'LPOP stack',
    result: '"undo:1"',
    resultMark: 'ok',
    items: [],
    flow: { type: 'LPOP' },
    caption: (
      <>
        آخرین عضو هم با <Ltr>LPOP stack</Ltr> خارج شد و لیست خالی شد. تفاوت صف
        و پشته فقط در سمت برداشت بود: اینجا <Ltr>LPOP</Ltr> از همان سمت
        <Ltr>LPUSH</Ltr> خارج کرد.
      </>
    ),
  },
  {
    stage: 3,
    command: 'LRANGE orders 0 -1',
    result: '(empty list)',
    resultMark: 'muted',
    items: [],
    workers: [
      { id: 'A', status: 'idle' },
      { id: 'B', status: 'idle' },
    ],
    caption: (
      <>
        لیست <Ltr>orders</Ltr> خالی است و هنوز هیچ کارگری منتظر نیست. کارگرها
        می‌توانستند مرتب با <Ltr>LPOP</Ltr> تلاش کنند و <Ltr>nil</Ltr> بگیرند؛
        به‌جای آن از <Ltr>BLPOP</Ltr> استفاده می‌کنیم.
      </>
    ),
  },
  {
    stage: 3,
    command: 'BLPOP orders 0    # worker A',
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
        کارگر <Ltr>A</Ltr> دستور <Ltr>BLPOP orders 0</Ltr> را اجرا کرد. چون
        لیست خالی است، اتصال <Ltr>A</Ltr> مسدود شد و در انتظار نشست؛ مقدار
        <Ltr>0</Ltr> یعنی مهلت نامحدود. سرور <Ltr>Redis</Ltr> مسدود نشده و به
        بقیه کلاینت‌ها سرویس می‌دهد.
      </>
    ),
  },
  {
    stage: 3,
    command: 'BLPOP orders 0    # worker B',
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
        کارگر <Ltr>B</Ltr> هم <Ltr>BLPOP orders 0</Ltr> زد و در صف انتظار بعد
        از <Ltr>A</Ltr> قرار گرفت. <Ltr>Redis</Ltr> منتظران یک کلید را به ترتیب
        رسیدن نگه می‌دارد؛ پس اگر سفارشی برسد، اول به <Ltr>A</Ltr> می‌رسد.
      </>
    ),
  },
  {
    stage: 3,
    command: 'RPUSH orders order:1001',
    result: '["orders", "order:1001"] → A',
    resultMark: 'ok',
    items: [],
    flow: { type: 'serve', worker: 'A', item: 'order:1001' },
    workers: [
      { id: 'A', status: 'served', result: '["orders", "order:1001"]' },
      { id: 'B', status: 'blocked' },
    ],
    caption: (
      <>
        <Ltr>RPUSH orders order:1001</Ltr> سفارش را به ته لیست اضافه کرد. چون
        کارگر <Ltr>A</Ltr> از قبل منتظر بود، <Ltr>Redis</Ltr> همان عضو را به او
        تحویل داد و <Ltr>BLPOP</Ltr> مقدار
        <Ltr>["orders", "order:1001"]</Ltr> را برگرداند. لیست دوباره خالی است و
        <Ltr>A</Ltr> حالا مشغول پردازش است.
      </>
    ),
  },
  {
    stage: 3,
    command: 'RPUSH orders order:1002',
    result: '["orders", "order:1002"] → B',
    resultMark: 'ok',
    items: [],
    flow: { type: 'serve', worker: 'B', item: 'order:1002' },
    workers: [
      { id: 'A', status: 'served', result: '["orders", "order:1001"]' },
      { id: 'B', status: 'served', result: '["orders", "order:1002"]' },
    ],
    caption: (
      <>
        با <Ltr>RPUSH orders order:1002</Ltr> نوبت به کارگر <Ltr>B</Ltr> رسید و
        او <Ltr>["orders", "order:1002"]</Ltr> را گرفت. اگر هیچ کارگری منتظر
        نبود، عضو در لیست می‌ماند تا بعداً برداشته شود؛ <Ltr>BLPOP</Ltr> فقط
        منتظران همان کلید را بیدار می‌کند.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 2)
const STAGE_THREE_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.stage === 3,
)

const SLOT_X = [114, 236, 358, 480]
const SLOT_W = 106
const SLOT_H = 64
const SLOT_Y = 126

const QUEUE_SLOTS = [64, 170, 276]
const QUEUE_SLOT_W = 92
const QUEUE_SLOT_H = 58
const QUEUE_SLOT_Y = 124

const WORKER_A_Y = 118
const WORKER_B_Y = 212
const WORKER_H = 70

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
      ? 'key: orders · pattern: LPUSH head + RPOP tail · indexes: 0 (head) .. -1 (tail)'
      : snapshot.stage === 2
        ? 'key: stack · pattern: LPUSH head + LPOP head · indexes: 0 (head) .. -1 (tail)'
        : 'key: orders · BLPOP orders 0 · workers: A, B · timeout: 0 (indefinite)'

  return (
    <ExplainerFrame
      title="چطور سمت برداشت، List را صف یا پشته می‌کند و BLPOP چه زمانی Worker را بیدار می‌کند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={<span>{context}</span>}
      stages={[
        {
          label: '۱ · صف (FIFO)',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · پشته (LIFO)',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
        {
          label: '۳ · انتظار Worker',
          active: snapshot.stage === 3,
          onSelect: () => goTo(STAGE_THREE_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام تغییرات یک List در Redis برای صف، پشته و انتظار کارگرها با BLPOP"
      viewBox="0 0 720 320"
      minWidth={640}
      footnote="برای خوانایی، لیست با حداکثر سه عضو و دو کارگر نمایش داده شده است. در صف و پشته فرض شده درج همیشه با LPUSH انجام می‌شود؛ ترتیب اعضا و خروجی دستورها همان رفتار واقعی Redis است."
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

      {snapshot.stage === 1 || snapshot.stage === 2 ? (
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
            {`LLEN ${snapshot.stage === 1 ? 'orders' : 'stack'} = ${
              snapshot.items.length
            }`}
          </text>
          <text
            x={360}
            y={262}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
          >
            {snapshot.stage === 1
              ? 'FIFO · LPUSH at head + RPOP at tail'
              : 'LIFO · LPUSH at head + LPOP at head'}
          </text>
        </>
      ) : (
        <>
          <text
            x={QUEUE_SLOTS[0]}
            y={108}
            className="fill-slate-600 font-mono text-xs font-bold dark:fill-slate-300"
          >
            LIST orders · LLEN 0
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
            CLIENTS · BLPOP orders 0
          </text>

          {snapshot.workers?.map((worker) => {
            const isA = worker.id === 'A'
            const cardY = isA ? WORKER_A_Y : WORKER_B_Y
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
                  height={WORKER_H}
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
                  : 'M 368 153 H 420 V 247 H 472'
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
                          : '472,247 460,241 460,253'
                      }
                      className="fill-primary-500 dark:fill-primary-400"
                    />
                    <text
                      x={isA ? 420 : 446}
                      y={isA ? 143 : 237}
                      textAnchor="middle"
                      className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
                    >
                      {snapshot.flow?.type === 'serve' ? snapshot.flow.item : ''}
                    </text>
                  </g>
                )
              }

              const active = isBlockingCall
              const path = isA
                ? 'M 472 153 H 368'
                : 'M 472 247 H 420 V 153 H 368'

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
                      x={isA ? 420 : 446}
                      y={isA ? 143 : 237}
                      textAnchor="middle"
                      className="fill-primary-700 font-mono text-[11px] font-bold dark:fill-primary-300"
                    >
                      BLPOP
                    </text>
                  ) : null}
                </g>
              )
            })}

          <text
            x={360}
            y={306}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
          >
            RPUSH appends at tail · BLPOP takes from head · LLEN orders = 0
          </text>
        </>
      )}
    </ExplainerFrame>
  )
}
