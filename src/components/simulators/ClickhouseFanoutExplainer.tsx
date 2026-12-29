import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Focus = 'block' | 'month' | 'customer' | 'both' | 'rule'

interface Snapshot {
  caption: ReactNode
  context: string
  activeBlocks: number
  monthsPerBlock: number
  monthlyPartsPerBlock: number
  customerPartsPerBlock: number
  focus: Focus
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        یک بلوک ورودی داریم که ردیف‌های ۱۰۰ مشتری مختلف را دارد و همه در یک ماه‌اند.
        سرنوشت این بلوک به ستون پارتیشن بستگی دارد، نه به تعداد مشتری‌ها.
      </>
    ),
    context: '1 input block · 100 customers · all rows in one month',
    activeBlocks: 1,
    monthsPerBlock: 1,
    monthlyPartsPerBlock: 1,
    customerPartsPerBlock: 100,
    focus: 'block',
  },
  {
    caption: (
      <>
        با <Ltr className="font-mono">PARTITION BY month</Ltr>، چون همه ۱۰۰ مشتری این
        بلوک در یک ماه‌اند، بلوک فقط ۱ پارتیشن را لمس می‌کند و ۱ قطعه (<Ltr>Part</Ltr>)
        می‌نویسد.
      </>
    ),
    context: 'PARTITION BY month · 1 block touches 1 partition → 1 part',
    activeBlocks: 1,
    monthsPerBlock: 1,
    monthlyPartsPerBlock: 1,
    customerPartsPerBlock: 100,
    focus: 'month',
  },
  {
    caption: (
      <>
        با <Ltr className="font-mono">PARTITION BY customer</Ltr>، یک <Ltr>Part</Ltr>{' '}
        نمی‌تواند چند پارتیشن را در خود جا دهد؛ پس همین بلوک ۱۰۰ مشتری دست‌کم ۱۰۰
        قطعه می‌سازد: ۹۹ قطعه اضافه نسبت به مرز ماه.
      </>
    ),
    context: 'PARTITION BY customer · 1 block touches 100 partitions → ≥ 100 parts (+99 extra)',
    activeBlocks: 1,
    monthsPerBlock: 1,
    monthlyPartsPerBlock: 1,
    customerPartsPerBlock: 100,
    focus: 'customer',
  },
  {
    caption: (
      <>
        ۵ بلوک ورودی داریم. با <Ltr className="font-mono">PARTITION BY month</Ltr> هر
        بلوک فقط ۱ قطعه می‌نویسد: ۵ قطعه. با{' '}
        <Ltr className="font-mono">PARTITION BY customer</Ltr> هر بلوک ۱۰۰ قطعه می‌سازد:
        ۵۰۰ قطعه، یعنی ۴۹۵ قطعه اضافه پیش از ادغام. همین‌جا ممکن است{' '}
        <Ltr className="font-mono">max_partitions_per_insert_block</Ltr> جلوی نوشتن را
        بگیرد.
      </>
    ),
    context: '5 input blocks × 100 customers · month = 5 parts · customer = 500 parts (+495 extra)',
    activeBlocks: 5,
    monthsPerBlock: 1,
    monthlyPartsPerBlock: 1,
    customerPartsPerBlock: 100,
    focus: 'both',
  },
  {
    caption: (
      <>
        در بازپخش تاریخی که سه ماه را پوشش می‌دهد، حتی{' '}
        <Ltr className="font-mono">PARTITION BY month</Ltr> هم برای هر بلوک دست‌کم ۳
        قطعه می‌سازد (یکی برای هر ماه لمس‌شده): <Ltr className="font-mono">5 × 3 = 15</Ltr>{' '}
        قطعه. مرز مشتری همچنان دست‌کم ۱۰۰ قطعه در هر بلوک می‌سازد. اگر ورودی را بر اساس
        ماه گروه‌بندی کنیم، هر بلوک دوباره فقط یک ماه را لمس می‌کند.
      </>
    ),
    context: 'backfill over 3 months · month = ≥ 3 parts/block (15 total) · customer ≥ 100 parts/block (500 total)',
    activeBlocks: 5,
    monthsPerBlock: 3,
    monthlyPartsPerBlock: 3,
    customerPartsPerBlock: 100,
    focus: 'both',
  },
  {
    caption: (
      <>
        قاعده: هزینه پنهان به تعداد پارتیشن‌هایی است که هر بلوک ورودی واقعاً لمس می‌کند،
        نه به تعداد کل پارتیشن‌های جدول. با مرز مشتری هر بلوک ۱۰۰ پارتیشن را لمس می‌کند،
        اما با مرز ماه در داده یک‌ماهه فقط ۱ پارتیشن؛ گروه‌بندی ورودی بر اساس ماه هم در
        بازپخش تاریخی تعداد پارتیشن‌های لمس‌شده در هر بلوک را کم می‌کند.
      </>
    ),
    context: 'cost per block = partitions actually touched by that block, not total partitions in table',
    activeBlocks: 5,
    monthsPerBlock: 3,
    monthlyPartsPerBlock: 3,
    customerPartsPerBlock: 100,
    focus: 'rule',
  },
]

function panelMark(side: 'month' | 'customer', focus: Focus): Mark {
  if (side === 'month') {
    if (focus === 'block') return 'muted'
    if (focus === 'customer') return 'idle'
    return 'ok'
  }
  if (focus === 'block') return 'muted'
  if (focus === 'month') return 'muted'
  return 'warn'
}

const BLOCK_X = [24, 154, 284, 414, 544]
const BLOCK_Y = 18
const BLOCK_W = 112
const BLOCK_H = 130
const PANEL_Y = 164
const PANEL_H = 200
const MONTH_PANEL_X = 22
const CUSTOMER_PANEL_X = 344
const PANEL_W = 314
const ROW_START_Y = 220
const ROW_HEIGHT = 20
const BAR_X_OFFSET = 64
const BAR_WIDTH = 172
const BAR_SCALE_MAX = 100

export function ClickhouseFanoutExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const totalMonthly = snapshot.activeBlocks * snapshot.monthlyPartsPerBlock
  const totalCustomer = snapshot.activeBlocks * snapshot.customerPartsPerBlock
  const extraCustomer = totalCustomer - totalMonthly

  return (
    <ExplainerFrame
      title="هزینه پنهان ستون پارتیشن چقدر است؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      context={<span>{snapshot.context}</span>}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="پنج بلوک ورودی با صد مشتری در هر بلوک و مقایسه تعداد قطعه‌ها در پارتیشن‌بندی بر اساس ماه و بر اساس مشتری"
      viewBox="0 0 680 384"
      minWidth={640}
      footnote="هر نقطه یک مشتری است؛ در گام بازپخش تاریخی، رنگ نقطه‌ها ماه لمس‌شده را نشان می‌دهد. نوارها نسبت به سقف ۱۰۰ قطعه در هر بلوک مقیاس شده‌اند."
    >
      {Array.from({ length: 5 }, (_, blockIndex) => {
        const bx = BLOCK_X[blockIndex]
        const active = blockIndex < snapshot.activeBlocks

        return (
          <g key={`block-${blockIndex}`}>
            <rect
              x={bx}
              y={BLOCK_Y}
              width={BLOCK_W}
              height={BLOCK_H}
              rx={10}
              strokeWidth={1.5}
              className={`${boxClass(active ? 'active' : 'muted')} transition-colors duration-300 motion-reduce:transition-none`}
            />
            <text
              x={bx + BLOCK_W / 2}
              y={BLOCK_Y + 15}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              className={
                active
                  ? 'fill-slate-900 font-mono dark:fill-slate-100'
                  : 'fill-slate-400 font-mono dark:fill-slate-500'
              }
            >
              block {blockIndex + 1}
            </text>
            <text
              x={bx + BLOCK_W / 2}
              y={BLOCK_Y + 27}
              textAnchor="middle"
              fontSize={8.5}
              className={
                active
                  ? 'fill-slate-500 dark:fill-slate-400'
                  : 'fill-slate-400 dark:fill-slate-600'
              }
            >
              100 customers · {snapshot.monthsPerBlock === 3 ? '3 months' : '1 month'}
            </text>
            {Array.from({ length: 100 }, (_, dotIndex) => {
              const col = dotIndex % 10
              const row = Math.floor(dotIndex / 10)
              const cx = bx + 15 + col * 9
              const cy = BLOCK_Y + 36 + row * 8.6
              let dotClass: string
              if (!active) {
                dotClass = 'fill-slate-300 dark:fill-slate-700'
              } else if (snapshot.monthsPerBlock === 3) {
                const band = row < 4 ? 0 : row < 7 ? 1 : 2
                dotClass =
                  band === 0
                    ? 'fill-primary-400 dark:fill-primary-400'
                    : band === 1
                      ? 'fill-amber-400 dark:fill-amber-400'
                      : 'fill-emerald-400 dark:fill-emerald-400'
              } else {
                dotClass = 'fill-primary-400 dark:fill-primary-400'
              }
              return (
                <circle
                  key={`dot-${blockIndex}-${dotIndex}`}
                  cx={cx}
                  cy={cy}
                  r={2.3}
                  className={`${dotClass} transition-colors duration-300 motion-reduce:transition-none`}
                />
              )
            })}
          </g>
        )
      })}

      {(['month', 'customer'] as const).map((side) => {
        const isMonth = side === 'month'
        const px = isMonth ? MONTH_PANEL_X : CUSTOMER_PANEL_X
        const partsPerBlock = isMonth
          ? snapshot.monthlyPartsPerBlock
          : snapshot.customerPartsPerBlock
        const total = isMonth ? totalMonthly : totalCustomer
        const mark = panelMark(side, snapshot.focus)
        const barFill = isMonth
          ? 'fill-emerald-500 dark:fill-emerald-400'
          : 'fill-rose-500 dark:fill-rose-400'

        return (
          <g key={side}>
            <rect
              x={px}
              y={PANEL_Y}
              width={PANEL_W}
              height={PANEL_H}
              rx={12}
              strokeWidth={1.5}
              className={`${boxClass(mark)} transition-colors duration-300 motion-reduce:transition-none`}
            />
            <text
              x={px + 14}
              y={PANEL_Y + 22}
              fontSize={11}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {isMonth ? 'PARTITION BY month' : 'PARTITION BY customer'}
            </text>
            <text
              x={px + PANEL_W - 14}
              y={PANEL_Y + 22}
              textAnchor="end"
              fontSize={10}
              className={
                isMonth
                  ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                  : 'fill-rose-700 font-mono dark:fill-rose-300'
              }
            >
              {partsPerBlock} / block
            </text>

            {Array.from({ length: 5 }, (_, blockIndex) => {
              const rowY = ROW_START_Y + blockIndex * ROW_HEIGHT
              const rowActive = blockIndex < snapshot.activeBlocks
              const width = rowActive
                ? Math.max(3, (partsPerBlock / BAR_SCALE_MAX) * BAR_WIDTH)
                : 0

              return (
                <g key={`${side}-row-${blockIndex}`}>
                  <text
                    x={px + 14}
                    y={rowY}
                    fontSize={10}
                    className={
                      rowActive
                        ? 'fill-slate-700 font-mono dark:fill-slate-200'
                        : 'fill-slate-300 font-mono dark:fill-slate-600'
                    }
                  >
                    block {blockIndex + 1}
                  </text>
                  <rect
                    x={px + BAR_X_OFFSET}
                    y={rowY - 9}
                    width={BAR_WIDTH}
                    height={9}
                    rx={4.5}
                    className="fill-slate-200 transition-colors duration-300 motion-reduce:transition-none dark:fill-slate-800"
                  />
                  <rect
                    x={px + BAR_X_OFFSET}
                    y={rowY - 9}
                    width={width}
                    height={9}
                    rx={4.5}
                    className={`${rowActive ? barFill : 'fill-slate-300 dark:fill-slate-700'} transition-[width] duration-500 motion-reduce:transition-none`}
                  />
                  <text
                    x={px + PANEL_W - 14}
                    y={rowY}
                    textAnchor="end"
                    fontSize={10}
                    className={
                      rowActive
                        ? 'fill-slate-700 font-mono dark:fill-slate-200'
                        : 'fill-slate-300 font-mono dark:fill-slate-600'
                    }
                  >
                    {rowActive ? `${partsPerBlock} parts` : '—'}
                  </text>
                </g>
              )
            })}

            <text
              x={px + 14}
              y={PANEL_Y + 160}
              fontSize={11}
              fontWeight={700}
              className={
                isMonth
                  ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                  : 'fill-rose-700 font-mono dark:fill-rose-300'
              }
            >
              total: {total} parts
            </text>
            <text
              x={px + PANEL_W - 14}
              y={PANEL_Y + 160}
              textAnchor="end"
              fontSize={10}
              fontWeight={700}
              className={
                isMonth
                  ? 'fill-slate-500 font-mono dark:fill-slate-400'
                  : 'fill-rose-600 font-mono dark:fill-rose-400'
              }
            >
              {isMonth ? 'extra: 0' : `extra: +${extraCustomer}`}
            </text>
            <text
              x={px + 14}
              y={PANEL_Y + 178}
              fontSize={9.5}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              {snapshot.activeBlocks} blocks × {partsPerBlock} parts/block = {total}
            </text>
          </g>
        )
      })}
    </ExplainerFrame>
  )
}
