import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type TileStatus = 'idle' | 'warn' | 'ok' | 'muted'

interface Tile {
  id: string
  status: TileStatus
}

interface Snapshot {
  caption: ReactNode
  tiles: Tile[]
  activeCount: number
  formula: string
  note: string
}

function oldPart(number: number, status: TileStatus = 'idle'): Tile {
  return { id: String(number).padStart(2, '0'), status }
}

function oldRange(from: number, to: number, status: TileStatus = 'idle'): Tile[] {
  return Array.from({ length: to - from + 1 }, (_, index) => oldPart(from + index, status))
}

function newRange(count: number, status: TileStatus = 'warn'): Tile[] {
  return Array.from({ length: count }, (_, index) => ({ id: `N${index + 1}`, status }))
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ابتدای شیفت، یک پارتیشن ۲۰ قطعه فعال (<Ltr>Part</Ltr>) دارد. همه قطعه‌ها در
        همان پارتیشن‌اند و <Ltr>MergeTree</Ltr> در پس‌زمینه آن‌ها را ادغام می‌کند.
      </>
    ),
    tiles: oldRange(1, 20),
    activeCount: 20,
    formula: 'start of shift: 20 active parts',
    note: 'one partition',
  },
  {
    caption: (
      <>
        چهار قطعه (<Ltr className="font-mono">01</Ltr> تا{' '}
        <Ltr className="font-mono">04</Ltr>) برای یک ادغام{' '}
        <Ltr className="font-mono">4→1</Ltr> انتخاب می‌شوند. خواننده‌هایی که از قبل
        شروع کرده‌اند هنوز همان چهار ورودی قدیمی را می‌خوانند؛ پس تا پایان کارشان
        نمی‌توان آن‌ها را حذف کرد.
      </>
    ),
    tiles: [...oldRange(1, 4, 'warn'), ...oldRange(5, 20)],
    activeCount: 20,
    formula: '4 parts selected for merge',
    note: 'readers still read 01–04',
  },
  {
    caption: (
      <>
        خروجی <Ltr className="font-mono">M1</Ltr> آماده می‌شود: چهار ورودی قدیمی به یک
        قطعه ادغام شدند. تعداد فعال برابر{' '}
        <Ltr className="font-mono">20 - 4 + 1 = 17</Ltr> شد؛ یعنی ۳ تا کم شد، نه ۴ تا.
        قطعات <Ltr className="font-mono">01</Ltr> تا <Ltr className="font-mono">04</Ltr>{' '}
        هنوز روی دیسک‌اند، چون خواننده‌های در جریان ممکن است به آن‌ها نیاز داشته باشند.
      </>
    ),
    tiles: [
      ...oldRange(1, 4, 'muted'),
      ...oldRange(5, 20),
      { id: 'M1', status: 'ok' },
    ],
    activeCount: 17,
    formula: '20 - 4 + 1 = 17',
    note: 'old inputs kept for in-flight readers',
  },
  {
    caption: (
      <>
        پس از پایان خواننده‌های قدیمی، ورودی‌های <Ltr className="font-mono">01</Ltr> تا{' '}
        <Ltr className="font-mono">04</Ltr> کنار می‌روند و از نمای فعال حذف می‌شوند.
        تعداد فعال همان ۱۷ می‌ماند؛ ادغام قبلی فقط جای چهار ورودی را با{' '}
        <Ltr className="font-mono">M1</Ltr> عوض کرد.
      </>
    ),
    tiles: [...oldRange(5, 20), { id: 'M1', status: 'ok' }],
    activeCount: 17,
    formula: '17 active after cleanup',
    note: 'old inputs removed · count unchanged',
  },
  {
    caption: (
      <>
        در ادامه شیفت پنج قطعه تازه (<Ltr className="font-mono">N1</Ltr> تا{' '}
        <Ltr className="font-mono">N5</Ltr>) درج می‌شود. تعداد فعال برابر{' '}
        <Ltr className="font-mono">17 + 5 = 22</Ltr> می‌شود؛ ورودی‌های تازه کار صف ادغام
        را بیشتر می‌کنند.
      </>
    ),
    tiles: [...oldRange(5, 20), { id: 'M1', status: 'ok' }, ...newRange(5)],
    activeCount: 22,
    formula: '17 + 5 = 22',
    note: '5 new inserts during shift',
  },
  {
    caption: (
      <>
        چهار قطعه دیگر (<Ltr className="font-mono">05</Ltr> تا{' '}
        <Ltr className="font-mono">08</Ltr>) در یک ادغام <Ltr className="font-mono">4→1</Ltr>{' '}
        دیگر به <Ltr className="font-mono">M2</Ltr> تبدیل می‌شوند:{' '}
        <Ltr className="font-mono">22 - 4 + 1 = 19</Ltr> قطعه فعال. از ابتدای شیفت
        20→19 شد؛ یک کمتر، چون پنج ورودی تازه هم اضافه شده بود.
      </>
    ),
    tiles: [
      ...oldRange(5, 8, 'muted'),
      ...oldRange(9, 20),
      { id: 'M1', status: 'ok' },
      ...newRange(5),
      { id: 'M2', status: 'ok' },
    ],
    activeCount: 19,
    formula: '22 - 4 + 1 = 19',
    note: 'net shift change: 20 → 19',
  },
  {
    caption: (
      <>
        قاعده: هر ادغام <Ltr className="font-mono">k→1</Ltr> تعداد قطعات فعال را{' '}
        <Ltr className="font-mono">k-1</Ltr> تا کم می‌کند، نه{' '}
        <Ltr className="font-mono">k</Ltr> تا. انتخاب واقعی قطعه‌ها به اندازه و سیاست{' '}
        <Ltr>Merge</Ltr> بستگی دارد؛ پس انتظار نداریم پایان شب فقط یک{' '}
        <Ltr>Part</Ltr> باقی بماند.
      </>
    ),
    tiles: [
      ...oldRange(9, 20),
      { id: 'M1', status: 'ok' },
      ...newRange(5),
      { id: 'M2', status: 'ok' },
    ],
    activeCount: 19,
    formula: 'k → 1 reduces active parts by k - 1',
    note: '20 → 19: five inserts, two 4→1 merges',
  },
]

function markFor(status: TileStatus): Mark {
  return status
}

export function ClickhouseMergesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="شیفت دوم دیسک از راه می‌رسد؛ تعداد قطعه‌های فعال چطور عوض می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      context={<span>one partition · 4→1 merge = 4 old inputs + 1 new output · k → 1 removes k - 1 active parts</span>}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="قطعه‌های یک پارتیشن در طول یک شیفت: ورودی‌های قدیمی، چهار قطعه انتخاب‌شده برای ادغام، خروجی‌های M1 و M2 و پنج ورودی تازه"
      viewBox="0 0 680 250"
      minWidth={620}
      footnote="هر خانه یک قطعه است؛ شمارش «فعال» قطعه‌هایی را می‌شمارد که از نمای فعال حذف نشده‌اند، حتی اگر ورودی‌های قدیمی موقتاً برای خواننده‌های در جریان روی دیسک مانده باشند."
    >
      <text
        x={26}
        y={28}
        fontSize={11}
        className="fill-slate-500 dark:fill-slate-400"
      >
        active parts
      </text>
      <text
        x={26}
        y={64}
        fontSize={30}
        fontWeight={800}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {snapshot.activeCount}
      </text>
      <text
        x={96}
        y={64}
        fontSize={10}
        className="fill-slate-400 dark:fill-slate-500"
      >
        in one partition
      </text>

      <text
        x={654}
        y={34}
        textAnchor="end"
        fontSize={12}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {snapshot.formula}
      </text>
      <text
        x={654}
        y={54}
        textAnchor="end"
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {snapshot.note}
      </text>

      {snapshot.tiles.map((tile, index) => {
        const col = index % 10
        const row = Math.floor(index / 10)
        const x = 23 + col * 64
        const y = 104 + row * 42
        const muted = tile.status === 'muted'

        return (
          <g key={tile.id}>
            <rect
              x={x}
              y={y}
              width={58}
              height={34}
              rx={7}
              strokeWidth={1.4}
              className={`${boxClass(markFor(tile.status))} transition-colors duration-300 motion-reduce:transition-none`}
            />
            <text
              x={x + 29}
              y={y + 22}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              textDecoration={muted ? 'line-through' : undefined}
              className={
                muted
                  ? 'fill-slate-400 font-mono dark:fill-slate-500'
                  : tile.status === 'ok'
                    ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                    : tile.status === 'warn'
                      ? 'fill-amber-700 font-mono dark:fill-amber-300'
                      : 'fill-slate-700 font-mono dark:fill-slate-200'
              }
            >
              {tile.id}
            </text>
          </g>
        )
      })}
    </ExplainerFrame>
  )
}
