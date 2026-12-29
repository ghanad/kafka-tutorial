import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Layout = 'service' | 'ts'
type Query = 'none' | 'pay-minute' | 'all-minute'

interface Snapshot {
  caption: ReactNode
  context: string
  layout: Layout
  query: Query
  hitCount: number
  candidateRows: number
}

const SERVICES = ['P', 'A', 'B', 'C']

function granuleLabel(layout: Layout, index: number): string {
  if (layout === 'service') {
    const service = SERVICES[Math.floor(index / 2)]
    const start = (index % 2) * 4
    return `${service}:${start}–${start + 3}`
  }
  return `PABC:${index}`
}

function granuleCells(layout: Layout, index: number): string[] {
  if (layout === 'service') {
    const start = (index % 2) * 4
    return [0, 1, 2, 3].map((offset) => String(start + offset))
  }
  return SERVICES
}

function isHit(layout: Layout, index: number, query: Query): boolean {
  if (query === 'none') return false
  if (layout === 'service') {
    const service = SERVICES[Math.floor(index / 2)]
    const start = (index % 2) * 4
    if (query === 'pay-minute') return service === 'P' && start <= 2 && 2 <= start + 3
    return start <= 2 && 2 <= start + 3
  }
  return query === 'pay-minute' ? index === 2 : index === 2
}

function matchedCellIndices(layout: Layout, index: number, query: Query): number[] {
  if (query === 'none' || !isHit(layout, index, query)) return []
  if (layout === 'service') {
    const start = (index % 2) * 4
    return start <= 2 && 2 <= start + 3 ? [2 - start] : []
  }
  if (query === 'pay-minute') {
    return index === 2 ? [0] : []
  }
  return index === 2 ? [0, 1, 2, 3] : []
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ۳۲ ردیف داریم: ۴ سرویس P (پرداخت)، A، B و C در ۸ دقیقه (0 تا 7). چون هر{' '}
        <Ltr>Granule</Ltr> چهار ردیف است، در چیدمان{' '}
        <Ltr className="font-mono">{'ORDER BY (service, ts)'}</Ltr> هشت{' '}
        <Ltr>Granule</Ltr> داریم؛ هر <Ltr>Granule</Ltr> چهار دقیقه از یک سرویس را
        نگه می‌دارد، مثل <Ltr className="font-mono">P:0–3</Ltr>.
      </>
    ),
    context: 'ORDER BY (service, ts) · 32 rows = 4 services × 8 min · granule = 4 rows',
    layout: 'service',
    query: 'none',
    hitCount: 0,
    candidateRows: 0,
  },
  {
    caption: (
      <>
        پرس‌وجوی اول: <Ltr className="font-mono">service = pay</Ltr> و{' '}
        <Ltr className="font-mono">minute = 2</Ltr>. چون <Ltr>Granule</Ltr>ها اول بر
        اساس سرویس و بعد زمان مرتب‌اند، جواب در همان <Ltr>Granule</Ltr> اول{' '}
        <Ltr className="font-mono">P:0–3</Ltr> جمع می‌شود: ۱ <Ltr>Granule</Ltr> از ۸
        تا و ۴ ردیف کاندیدا.
      </>
    ),
    context: "ORDER BY (service, ts) · WHERE service = 'pay' AND minute = 2",
    layout: 'service',
    query: 'pay-minute',
    hitCount: 1,
    candidateRows: 4,
  },
  {
    caption: (
      <>
        پرس‌وجوی دوم: همه سرویس‌ها در <Ltr className="font-mono">minute = 2</Ltr>. در
        چیدمان سرویس‌محور، دقیقه ۲ در چهار <Ltr>Granule</Ltr> جدا تکرار شده است:{' '}
        <Ltr className="font-mono">P:0–3</Ltr>، <Ltr className="font-mono">A:0–3</Ltr>،{' '}
        <Ltr className="font-mono">B:0–3</Ltr> و <Ltr className="font-mono">C:0–3</Ltr>.
        پس ۴ <Ltr>Granule</Ltr> و ۱۶ ردیف کاندیدا لمس می‌شود.
      </>
    ),
    context: 'ORDER BY (service, ts) · WHERE minute = 2 (all services)',
    layout: 'service',
    query: 'all-minute',
    hitCount: 4,
    candidateRows: 16,
  },
  {
    caption: (
      <>
        حالا چیدمان <Ltr className="font-mono">{'ORDER BY (ts, service)'}</Ltr> را در
        نظر بگیرید: هر <Ltr>Granule</Ltr> یک دقیقه از هر چهار سرویس است، مثل{' '}
        <Ltr className="font-mono">PABC:2</Ltr>. پرس‌وجوی اول (
        <Ltr className="font-mono">service = pay</Ltr> و{' '}
        <Ltr className="font-mono">minute = 2</Ltr>) همچنان ۱ <Ltr>Granule</Ltr> یعنی{' '}
        <Ltr className="font-mono">PABC:2</Ltr> و ۴ ردیف کاندیدا دارد.
      </>
    ),
    context: "ORDER BY (ts, service) · WHERE service = 'pay' AND minute = 2",
    layout: 'ts',
    query: 'pay-minute',
    hitCount: 1,
    candidateRows: 4,
  },
  {
    caption: (
      <>
        همان پرس‌وجوی دوم (همه سرویس‌ها، <Ltr className="font-mono">minute = 2</Ltr>) در
        این چیدمان فقط یک <Ltr>Granule</Ltr> را لمس می‌کند:{' '}
        <Ltr className="font-mono">PABC:2</Ltr> با ۴ ردیف کاندیدا، به‌جای ۴{' '}
        <Ltr>Granule</Ltr> و ۱۶ ردیف در چیدمان سرویس‌محور.
      </>
    ),
    context: 'ORDER BY (ts, service) · WHERE minute = 2 (all services)',
    layout: 'ts',
    query: 'all-minute',
    hitCount: 1,
    candidateRows: 4,
  },
  {
    caption: (
      <>
        اگر الگوی پرتکرار شیفت «یک دقیقه، همه سرویس‌ها» است،{' '}
        <Ltr className="font-mono">{'ORDER BY (ts, service)'}</Ltr> با آن جور است. اگر
        «یک سرویس در یک بازه زمانی» بیشتر پرسیده می‌شود،{' '}
        <Ltr className="font-mono">{'ORDER BY (service, ts)'}</Ltr> بهتر است؛ یک ترتیب
        ثابت نمی‌تواند برای هر دو الگو هم‌زمان بهینه باشد.
      </>
    ),
    context: 'frequent shift query: one minute, all services → ORDER BY (ts, service)',
    layout: 'ts',
    query: 'all-minute',
    hitCount: 1,
    candidateRows: 4,
  },
  {
    caption: (
      <>
        قاعده: <Ltr>PRIMARY KEY</Ltr> در <Ltr>MergeTree</Ltr> یکتایی را تضمین نمی‌کند؛
        اگر جدا تعریف نشود، همان کلید مرتب‌سازی نقش کلید اولیه و مبنای ایندکس را دارد.
        می‌توان پیشوند کوتاه‌تری را برای ایندکس انتخاب کرد. این مدل بهترین حالت حذف{' '}
        <Ltr>Granule</Ltr>ها را نشان می‌دهد؛ ایندکس واقعی ممکن است بیشتر بخواند.
      </>
    ),
    context: 'PRIMARY KEY = sort key (unless defined separately) → sparse granule index',
    layout: 'ts',
    query: 'all-minute',
    hitCount: 1,
    candidateRows: 4,
  },
]

function statusMark(layout: Layout, index: number, query: Query): Mark {
  if (query === 'none') return 'idle'
  return isHit(layout, index, query) ? 'ok' : 'muted'
}

function readoutClass(snapshot: Snapshot): string {
  if (snapshot.query === 'none') return 'fill-slate-500 dark:fill-slate-400'
  return snapshot.layout === 'service' && snapshot.query === 'all-minute'
    ? 'fill-amber-600 dark:fill-amber-400'
    : 'fill-emerald-600 dark:fill-emerald-400'
}

export function ClickhouseSortingExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="اول سرویس یا اول زمان؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      context={<span>{snapshot.context}</span>}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="هشت Granule چهارردیفی در دو چیدمان سرویس‌محور و زمان‌محور و شمارش Granuleها و ردیف‌های کاندیدا برای دو پرس‌وجو"
      viewBox="0 0 680 266"
      minWidth={620}
      footnote="هر خانه یک Granule چهارردیفی است. سبز یعنی Granule حاوی جواب و خاکستری یعنی کنار گذاشته‌شده؛ مدل بهترین حالت را نشان می‌دهد."
    >
      <text
        x={26}
        y={24}
        fontSize={12}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {snapshot.layout === 'service' ? 'ORDER BY (service, ts)' : 'ORDER BY (ts, service)'}
      </text>
      <text
        x={26}
        y={42}
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        32 rows = 4 services × 8 min · granule = 4 rows
      </text>
      {snapshot.query === 'none' ? (
        <text
          x={654}
          y={24}
          textAnchor="end"
          fontSize={11}
          fontWeight={700}
          className="fill-slate-600 font-mono dark:fill-slate-300"
        >
          8 granules
        </text>
      ) : (
        <>
          <text
            x={654}
            y={24}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            className={`${readoutClass(snapshot)} font-mono`}
          >
            hit granules: {snapshot.hitCount} / 8
          </text>
          <text
            x={654}
            y={42}
            textAnchor="end"
            fontSize={11}
            fontWeight={700}
            className={`${readoutClass(snapshot)} font-mono`}
          >
            candidate rows: {snapshot.candidateRows}
          </text>
        </>
      )}

      {Array.from({ length: 8 }, (_, index) => {
        const col = index % 4
        const row = Math.floor(index / 4)
        const x = 28 + col * 158
        const y = 64 + row * 98
        const mark = statusMark(snapshot.layout, index, snapshot.query)
        const cells = granuleCells(snapshot.layout, index)
        const matched = matchedCellIndices(snapshot.layout, index, snapshot.query)
        const skipped = mark === 'muted'
        const label = granuleLabel(snapshot.layout, index)

        return (
          <g key={`${snapshot.layout}-${index}`}>
            <rect
              x={x}
              y={y}
              width={150}
              height={84}
              rx={10}
              strokeWidth={1.5}
              className={`${boxClass(mark)} transition-colors duration-300 motion-reduce:transition-none`}
            />
            <text
              x={x + 75}
              y={y + 22}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              className={
                skipped
                  ? 'fill-slate-400 font-mono dark:fill-slate-500'
                  : 'fill-slate-900 font-mono dark:fill-slate-100'
              }
            >
              {label}
            </text>
            {cells.map((cell, cellIndex) => {
              const activeCell = matched.includes(cellIndex)
              return (
                <g key={`${label}-${cellIndex}`}>
                  <rect
                    x={x + 9 + cellIndex * 34}
                    y={y + 36}
                    width={30}
                    height={34}
                    rx={6}
                    strokeWidth={1}
                    className={
                      activeCell
                        ? 'fill-primary-500 stroke-primary-500 transition-colors duration-300 motion-reduce:transition-none dark:fill-primary-400 dark:stroke-primary-400'
                        : skipped
                          ? 'fill-slate-100 stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-700'
                          : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
                    }
                  />
                  <text
                    x={x + 24 + cellIndex * 34}
                    y={y + 58}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={700}
                    className={
                      activeCell
                        ? 'fill-white font-mono dark:fill-slate-950'
                        : skipped
                          ? 'fill-slate-400 font-mono dark:fill-slate-500'
                          : 'fill-slate-700 font-mono dark:fill-slate-200'
                    }
                  >
                    {cell}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </ExplainerFrame>
  )
}
