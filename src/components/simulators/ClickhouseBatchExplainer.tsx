import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass } from './ExplainerFrame'

interface BatchSnapshot {
  caption: ReactNode
  rate: number
  time: number
  timerLeft: number
  buffered: number
  barRows: number
  byteRatio: number
  sent: boolean
  flushReason: 'none' | 'timeout' | 'row-cap'
  batchesPerMin: number | null
}

const SNAPSHOTS: BatchSnapshot[] = [
  {
    caption: (
      <>
        اولین لاگ می‌رسد (نرخ ۲۰۰۰ رخداد در ثانیه). بافر از همین لحظه باز
        می‌شود و مهلت <Ltr>2 s</Ltr> هم از ورود اولین سطر شروع به شمارش
        می‌کند؛ هنوز چیزی برای فرستادن نیست.
      </>
    ),
    rate: 2000,
    time: 0,
    timerLeft: 2,
    buffered: 1,
    barRows: 1,
    byteRatio: 0.02,
    sent: false,
    flushReason: 'none',
    batchesPerMin: null,
  },
  {
    caption: (
      <>
        یک ثانیه گذشته است: ۲۰۰۰ سطر در بافر جمع شده و ۱ ثانیه از مهلت مانده.
        سقف <Ltr>10000</Ltr> سطری هنوز دور است (۲۰۰۰ &lt; 10000)، پس دسته
        ارسال نمی‌شود.
      </>
    ),
    rate: 2000,
    time: 1,
    timerLeft: 1,
    buffered: 2000,
    barRows: 2000,
    byteRatio: 0.08,
    sent: false,
    flushReason: 'none',
    batchesPerMin: null,
  },
  {
    caption: (
      <>
        در ثانیه ۲ مهلت تمام می‌شود و بافر ۴۰۰۰ سطر دارد (
        <Ltr>2000 × 2</Ltr>) که کمتر از سقف ۱۰۰۰۰ است؛ پس <Ltr>timeout</Ltr>{' '}
        برنده می‌شود و دسته ۴۰۰۰ سطری می‌فرستد. با تکرار هر ۲ ثانیه، ۳۰ دسته
        در دقیقه (<Ltr>60 ÷ 2</Ltr>) داریم.
      </>
    ),
    rate: 2000,
    time: 2,
    timerLeft: 0,
    buffered: 0,
    barRows: 4000,
    byteRatio: 0.16,
    sent: true,
    flushReason: 'timeout',
    batchesPerMin: 30,
  },
  {
    caption: (
      <>
        نرخ را به ۶۰۰۰ رخداد در ثانیه می‌بریم: سقف ۱۰۰۰۰ سطری در{' '}
        <Ltr>10000 ÷ 6000 ≈ 1.67 s</Ltr> پر می‌شود، پیش از پایان مهلت ۲
        ثانیه‌ای. این بار سقف سطر زودتر می‌رسد و دسته ۱۰۰۰۰ سطری می‌فرستد؛ یعنی
        ۳۶ دسته در دقیقه.
      </>
    ),
    rate: 6000,
    time: 10000 / 6000,
    timerLeft: 2 - 10000 / 6000,
    buffered: 0,
    barRows: 10000,
    byteRatio: 0.4,
    sent: true,
    flushReason: 'row-cap',
    batchesPerMin: 36,
  },
  {
    caption: (
      <>
        در نرخ پایین ۵۰۰ رخداد در ثانیه، مهلت همچنان ۲ ثانیه است و زودتر از سقف
        می‌رسد؛ پس هر دسته فقط ۱۰۰۰ سطر دارد (<Ltr>500 × 2</Ltr>) و ۳۰ دسته در
        دقیقه می‌فرستیم. انتظار اولین لاگ هرگز از ۲ ثانیه بیشتر نمی‌شود، ولی
        دسته‌ها کوچک‌اند.
      </>
    ),
    rate: 500,
    time: 2,
    timerLeft: 0,
    buffered: 0,
    barRows: 1000,
    byteRatio: 0.04,
    sent: true,
    flushReason: 'timeout',
    batchesPerMin: 30,
  },
  {
    caption: (
      <>
        سقف سطر همه‌چیز را کنترل نمی‌کند: ۱۰۰۰۰ پیام خطای مفصل ممکن است از
        حافظه یا اندازه مجاز یک <Ltr>INSERT</Ltr> بیشتر شود، پس سقف بایتی هم
        لازم است. اگر گم شدن داده هنگام خاموشی مهم است، دوام بافر روی دیسک را
        با کشتن ناگهانی پردازه آزمایش کنید.
      </>
    ),
    rate: 2000,
    time: 1.5,
    timerLeft: 0.5,
    buffered: 3000,
    barRows: 3000,
    byteRatio: 0.92,
    sent: false,
    flushReason: 'none',
    batchesPerMin: null,
  },
  {
    caption: (
      <>
        قاعده کلی: هر کدام از سقف سطر (و سقف بایت) یا مهلت زمانی زودتر برسد،
        همان دسته را می‌فرستد. سقف، اندازه دسته را کنترل می‌کند و مهلت، حداکثر
        انتظار اولین لاگ را محدود می‌کند.
      </>
    ),
    rate: 2000,
    time: 2,
    timerLeft: 0,
    buffered: 0,
    barRows: 4000,
    byteRatio: 0.16,
    sent: true,
    flushReason: 'timeout',
    batchesPerMin: 30,
  },
]

const X0 = 84
const W = 540
const ROW_MAX = 12000
const ROW_CAP = 10000
const CAP_X = X0 + (ROW_CAP / ROW_MAX) * W
const TOTAL_DOTS = 24

const fmt = (value: number) => value.toLocaleString('en-US')
const timeX = (time: number) => X0 + (Math.min(time, 2) / 2) * W

const TICKS = [
  { t: 0, label: '0' },
  { t: 0.5, label: '0.5 s' },
  { t: 1, label: '1 s' },
  { t: 1.5, label: '1.5 s' },
  { t: 2, label: '2 s' },
]

const REASON_LABEL: Record<BatchSnapshot['flushReason'], string> = {
  none: '—',
  timeout: 'timeout (2 s)',
  'row-cap': 'row cap (10,000)',
}

export function ClickhouseBatchExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const dotsVisible = Math.max(1, Math.ceil((snapshot.time / 2) * TOTAL_DOTS))
  const byteNearLimit = snapshot.byteRatio >= 0.75

  return (
    <ExplainerFrame
      title="چه چیزی دسته را می‌فرستد؛ سقف سطر یا مهلت زمانی؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="خط زمانی بافر دسته‌بندی؛ ورود رخدادها، مهلت ۲ ثانیه‌ای، سقف ۱۰۰۰۰ سطر و دسته فرستاده‌شده"
      viewBox="0 0 680 306"
      minWidth={600}
      context={
        <span>
          row_cap: 10000 rows · flush_timeout: 2 s (from first buffered row) · baseline:
          2000 events/s
        </span>
      }
      footnote="نمودار برای نرخ ۲۰۰۰ رخداد در ثانیه است؛ در گام‌های ۴ و ۵ نرخ ورودی عوض می‌شود تا معلوم شود کدام شرط زودتر می‌رسد."
    >
      <text x={24} y={46} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
        arrivals
      </text>
      <text x={24} y={60} fontSize={9} className="fill-slate-400 font-mono dark:fill-slate-500">
        {fmt(snapshot.rate)}/s
      </text>

      <line
        x1={X0}
        y1={56}
        x2={X0 + W}
        y2={56}
        strokeWidth={1.2}
        className="stroke-slate-300 dark:stroke-slate-700"
      />
      {TICKS.map((tick) => (
        <g key={tick.label}>
          <line
            x1={timeX(tick.t)}
            y1={52}
            x2={timeX(tick.t)}
            y2={62}
            strokeWidth={1.2}
            className="stroke-slate-300 dark:stroke-slate-700"
          />
          <text
            x={timeX(tick.t)}
            y={76}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {tick.label}
          </text>
        </g>
      ))}
      {Array.from({ length: dotsVisible }, (_, index) => {
        const x = X0 + ((index + 0.5) / TOTAL_DOTS) * W
        return (
          <rect
            key={index}
            x={x - 2}
            y={40}
            width={4}
            height={9}
            rx={1}
            className="fill-primary-400 dark:fill-primary-500"
          />
        )
      })}
      <line
        x1={timeX(snapshot.time)}
        y1={30}
        x2={timeX(snapshot.time)}
        y2={84}
        strokeWidth={2}
        className="stroke-primary-500 dark:stroke-primary-400"
      />

      <text x={24} y={114} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
        timeout
      </text>
      <text
        x={X0 + W}
        y={102}
        textAnchor="end"
        fontSize={9}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        {snapshot.timerLeft.toFixed(2)} s left
      </text>
      <rect
        x={X0}
        y={108}
        width={W}
        height={14}
        rx={7}
        className="fill-slate-100 dark:fill-slate-800"
      />
      <rect
        x={X0}
        y={108}
        width={(snapshot.timerLeft / 2) * W}
        height={14}
        rx={7}
        className="fill-amber-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-amber-500"
      />

      <text x={24} y={164} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
        rows
      </text>
      <text
        x={X0}
        y={142}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        batch: {fmt(snapshot.barRows)} rows
      </text>
      <text
        x={CAP_X}
        y={142}
        textAnchor="middle"
        fontSize={9}
        className="fill-amber-600 font-mono dark:fill-amber-400"
      >
        cap 10,000
      </text>
      <rect
        x={X0}
        y={148}
        width={W}
        height={22}
        rx={6}
        className="fill-slate-100 dark:fill-slate-800"
      />
      <rect
        x={X0}
        y={148}
        width={(Math.min(snapshot.barRows, ROW_CAP) / ROW_MAX) * W}
        height={22}
        rx={6}
        className={
          snapshot.sent
            ? 'fill-emerald-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-emerald-500'
            : 'fill-primary-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-primary-500'
        }
      />
      <line
        x1={CAP_X}
        y1={136}
        x2={CAP_X}
        y2={182}
        strokeWidth={1.5}
        strokeDasharray="4 3"
        className="stroke-amber-500 dark:stroke-amber-400"
      />
      {snapshot.sent ? (
        <g>
          <rect x={250} y={122} width={190} height={18} rx={5} strokeWidth={1} className={boxClass('ok')} />
          <text
            x={345}
            y={134.5}
            textAnchor="middle"
            fontSize={9}
            className="fill-emerald-700 font-mono dark:fill-emerald-300"
          >
            INSERT {fmt(snapshot.barRows)} rows → ClickHouse
          </text>
        </g>
      ) : null}

      <text x={24} y={210} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
        bytes
      </text>
      <text
        x={X0 + W}
        y={194}
        textAnchor="end"
        fontSize={9}
        className={
          byteNearLimit
            ? 'fill-amber-600 font-mono dark:fill-amber-400'
            : 'fill-slate-500 font-mono dark:fill-slate-400'
        }
      >
        byte cap: {Math.round(snapshot.byteRatio * 100)}%
      </text>
      <rect
        x={X0}
        y={200}
        width={W}
        height={12}
        rx={6}
        className="fill-slate-100 dark:fill-slate-800"
      />
      <rect
        x={X0}
        y={200}
        width={snapshot.byteRatio * W}
        height={12}
        rx={6}
        className={
          byteNearLimit
            ? 'fill-amber-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-amber-500'
            : 'fill-slate-400 transition-[width] duration-500 motion-reduce:transition-none dark:fill-slate-500'
        }
      />

      <rect x={24} y={232} width={200} height={62} rx={10} strokeWidth={1.3} className={boxClass('active')} />
      <text x={38} y={251} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        rows in batch
      </text>
      <text x={38} y={275} fontSize={15} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        {fmt(snapshot.barRows)}
      </text>

      <rect
        x={240}
        y={232}
        width={200}
        height={62}
        rx={10}
        strokeWidth={1.3}
        className={boxClass(snapshot.batchesPerMin !== null ? 'ok' : 'idle')}
      />
      <text x={254} y={251} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        batches / min
      </text>
      <text
        x={254}
        y={275}
        fontSize={15}
        fontWeight={700}
        className={
          snapshot.batchesPerMin !== null
            ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
            : 'fill-slate-400 font-mono dark:fill-slate-500'
        }
      >
        {snapshot.batchesPerMin !== null ? snapshot.batchesPerMin : '—'}
      </text>

      <rect
        x={456}
        y={232}
        width={200}
        height={62}
        rx={10}
        strokeWidth={1.3}
        className={boxClass(snapshot.sent ? 'ok' : 'idle')}
      />
      <text x={470} y={251} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        last flush
      </text>
      <text
        x={470}
        y={275}
        fontSize={11}
        fontWeight={700}
        className={
          snapshot.sent
            ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
            : 'fill-slate-400 font-mono dark:fill-slate-500'
        }
      >
        {REASON_LABEL[snapshot.flushReason]}
      </text>
    </ExplainerFrame>
  )
}
