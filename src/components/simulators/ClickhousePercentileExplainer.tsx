import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface Snapshot {
  caption: ReactNode
  slowCount: number
  mean: number
  p99: number
  focusRank: boolean
  highlightThreshold: boolean
}

const GRID_X = 30
const GRID_Y = 64
const CELL = 22
const STRIDE = 26
const MAX_MS = 5000
const BAR_W = 260

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ۱۰۰ پرداخت داریم: ۹۸ پرداخت ۱۰۰ میلی‌ثانیه‌ای و ۲ پرداخت ۵۰۰۰ میلی‌ثانیه‌ای.
        میانگین <Ltr>(98 × 100 + 2 × 5000) / 100 = 198 ms</Ltr> است؛ عددی آرام که دو
        مشتری عصبانی را پنهان می‌کند.
      </>
    ),
    slowCount: 2,
    mean: 198,
    p99: 5000,
    focusRank: false,
    highlightThreshold: false,
  },
  {
    caption: (
      <>
        اگر مدت‌ها را از کوچک به بزرگ بچینیم، بر اساس تعریف{' '}
        <Ltr>nearest-rank</Ltr> صدک ۹۹ همان رتبه ۹۹ است. چون دو خانه آخر کندند،
        رتبه ۹۹ برابر <Ltr>5000 ms</Ltr> می‌شود و دُم توزیع دیده می‌شود.
      </>
    ),
    slowCount: 2,
    mean: 198,
    p99: 5000,
    focusRank: true,
    highlightThreshold: false,
  },
  {
    caption: (
      <>
        حالا فقط یک پرداخت کند داریم: <Ltr>99 × 100 + 1 × 5000</Ltr>. میانگین به{' '}
        <Ltr>149 ms</Ltr> می‌رسد، اما رتبه ۹۹ حالا <Ltr>100 ms</Ltr> است؛ آن یک
        مشتری کند پشت <Ltr>P99</Ltr> پنهان شد و فقط در رتبه ۱۰۰ مانده است.
      </>
    ),
    slowCount: 1,
    mean: 149,
    p99: 100,
    focusRank: false,
    highlightThreshold: false,
  },
  {
    caption: (
      <>
        اگر هیچ پرداخت کندی نباشد، هر ۱۰۰ پرداخت ۱۰۰ میلی‌ثانیه‌اند: میانگین و{' '}
        <Ltr>P99</Ltr> هر دو <Ltr>100 ms</Ltr> می‌شوند. در این حالت هر دو نماگر یک
        چیز را می‌گویند.
      </>
    ),
    slowCount: 0,
    mean: 100,
    p99: 100,
    focusRank: false,
    highlightThreshold: false,
  },
  {
    caption: (
      <>
        این بار کنار صدک، شمارش بالای آستانه را هم بخوانیم: در حالت یک پرداخت کند،
        تعداد درخواست‌های بیش از <Ltr>1000 ms</Ltr> برابر ۱ از ۱۰۰ یعنی ۱٪ است.{' '}
        <Ltr>P99</Ltr> همچنان <Ltr>100 ms</Ltr> نشان می‌دهد، اما همین شمارش مشتری
        کند را لو می‌دهد.
      </>
    ),
    slowCount: 1,
    mean: 149,
    p99: 100,
    focusRank: false,
    highlightThreshold: true,
  },
  {
    caption: (
      <>
        قاعده کلی: <Ltr>P99</Ltr> را تنها گزارش نکنید؛ کنارش تعداد کل درخواست‌ها و
        سهم درخواست‌های بالای آستانه را بیاورید. توابع صدک روی نمونه‌های کوچک ممکن
        است رتبه را متفاوت انتخاب کنند یا تقریب بزنند، پس تعریف را هم مشخص کنید.
      </>
    ),
    slowCount: 1,
    mean: 149,
    p99: 100,
    focusRank: false,
    highlightThreshold: true,
  },
]

function cellMark(rank: number, slowCount: number, focusRank: boolean): Mark {
  if (rank > 100 - slowCount) return 'warn'
  return focusRank ? 'muted' : 'ok'
}

function cellTextClass(mark: Mark): string {
  if (mark === 'warn') return 'fill-amber-800 font-mono dark:fill-amber-200'
  if (mark === 'muted') return 'fill-slate-500 font-mono dark:fill-slate-400'
  return 'fill-emerald-800 font-mono dark:fill-emerald-200'
}

export function ClickhousePercentileExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const p99Heavy = snapshot.p99 >= 1000
  const slowShare = snapshot.slowCount

  return (
    <ExplainerFrame
      title="میانگین خوب است؛ پس چرا تلفن زنگ می‌خورد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="شبکه ۱۰×۱۰ از ۱۰۰ پرداخت با میانگین، صدک ۹۹ و شمار درخواست‌های بالای آستانه"
      viewBox="0 0 680 360"
      minWidth={620}
      context={
        <span>
          100 payments · 98 × 100 ms · 2 × 5000 ms · P99 = nearest-rank (99th value)
        </span>
      }
      footnote="هر خانه یک پرداخت است؛ خانه‌های نارنجی پرداخت‌های کند و کادر دور خانه ۹۹ جایگاه P99 را نشان می‌دهد."
    >
      <text
        x={30}
        y={42}
        fontSize={11}
        className="fill-slate-500 dark:fill-slate-400"
      >
        ۱۰۰ پرداخت، مرتب‌شده از سریع به کند
      </text>

      {Array.from({ length: 100 }, (_, index) => {
        const rank = index + 1
        const row = Math.floor(index / 10)
        const col = index % 10
        const x = GRID_X + col * STRIDE
        const y = GRID_Y + row * STRIDE
        const mark = cellMark(rank, snapshot.slowCount, snapshot.focusRank)
        return (
          <g key={rank}>
            <rect
              x={x}
              y={y}
              width={CELL}
              height={CELL}
              rx={4}
              strokeWidth={1}
              className={boxClass(mark)}
            />
            <text
              x={x + CELL / 2}
              y={y + 14}
              textAnchor="middle"
              fontSize={8}
              className={cellTextClass(mark)}
            >
              {rank}
            </text>
            {rank === 99 ? (
              <rect
                x={x - 2}
                y={y - 2}
                width={CELL + 4}
                height={CELL + 4}
                rx={5}
                fill="none"
                strokeWidth={2.5}
                className="stroke-primary-500 dark:stroke-primary-400"
              />
            ) : null}
          </g>
        )
      })}

      <text
        x={30}
        y={340}
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        P99 = 99th value (nearest-rank)
      </text>

      <text
        x={330}
        y={76}
        fontSize={11}
        className="fill-slate-700 dark:fill-slate-200"
      >
        میانگین
      </text>
      <text
        x={650}
        y={76}
        textAnchor="end"
        fontSize={12}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {snapshot.mean} ms
      </text>
      <rect
        x={330}
        y={84}
        width={BAR_W}
        height={16}
        rx={8}
        className="fill-slate-200 dark:fill-slate-800"
      />
      <rect
        x={330}
        y={84}
        width={(BAR_W * snapshot.mean) / MAX_MS}
        height={16}
        rx={8}
        className="fill-primary-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-primary-400"
      />

      <text
        x={330}
        y={130}
        fontSize={11}
        className="fill-slate-700 dark:fill-slate-200"
      >
        صدک ۹۹
      </text>
      <text
        x={380}
        y={130}
        fontSize={10}
        fontWeight={700}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        P99
      </text>
      <text
        x={650}
        y={130}
        textAnchor="end"
        fontSize={12}
        fontWeight={700}
        className={
          p99Heavy
            ? 'fill-amber-600 font-mono dark:fill-amber-400'
            : 'fill-emerald-600 font-mono dark:fill-emerald-400'
        }
      >
        {snapshot.p99} ms
      </text>
      <rect
        x={330}
        y={138}
        width={BAR_W}
        height={16}
        rx={8}
        className="fill-slate-200 dark:fill-slate-800"
      />
      <rect
        x={330}
        y={138}
        width={(BAR_W * snapshot.p99) / MAX_MS}
        height={16}
        rx={8}
        className={
          p99Heavy
            ? 'fill-amber-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-amber-400'
            : 'fill-emerald-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-emerald-400'
        }
      />

      <rect
        x={330}
        y={186}
        width={320}
        height={110}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(snapshot.highlightThreshold ? 'active' : 'idle')}
      />
      <text
        x={344}
        y={212}
        fontSize={10.5}
        className="fill-slate-600 dark:fill-slate-300"
      >
        درخواست‌های بیش از ۱۰۰۰ میلی‌ثانیه
      </text>
      <text
        x={344}
        y={246}
        fontSize={20}
        fontWeight={800}
        className={
          slowShare > 0
            ? 'fill-amber-600 font-mono dark:fill-amber-400'
            : 'fill-emerald-600 font-mono dark:fill-emerald-400'
        }
      >
        {snapshot.slowCount} / 100
      </text>
      <text
        x={634}
        y={246}
        textAnchor="end"
        fontSize={16}
        fontWeight={700}
        className={
          slowShare > 0
            ? 'fill-amber-600 font-mono dark:fill-amber-400'
            : 'fill-emerald-600 font-mono dark:fill-emerald-400'
        }
      >
        {slowShare}%
      </text>
      <text
        x={344}
        y={276}
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        تعداد و سهم درخواست‌های بالای آستانه از کل ۱۰۰ درخواست
      </text>

      <text
        x={330}
        y={318}
        fontSize={9.5}
        className="fill-slate-400 dark:fill-slate-500"
      >
        مقیاس هر دو نوار: ۰ تا ۵۰۰۰ میلی‌ثانیه
      </text>
    </ExplainerFrame>
  )
}
