import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'

interface QueueSnapshot {
  caption: ReactNode
  outageMin: number
  drainMin: number
  backlog: number
  prodRate: number
  consRate: number
  stalled: boolean
  highlight: 'producer' | 'queue' | 'consumer' | 'drain' | 'stalled' | 'rule'
}

const SNAPSHOTS: QueueSnapshot[] = [
  {
    caption: (
      <>
        قطعی شروع می‌شود: مصرف‌کننده‌ها متوقف‌اند (0/s) ولی تولیدکننده‌ها با
        ۱۰۰۰ رخداد در ثانیه به کار ادامه می‌دهند. پس صف هر دقیقه ۶۰٬۰۰۰ رخداد
        بزرگ‌تر می‌شود (<Ltr>1000 × 60</Ltr>).
      </>
    ),
    outageMin: 0,
    drainMin: 0,
    backlog: 0,
    prodRate: 1000,
    consRate: 0,
    stalled: false,
    highlight: 'producer',
  },
  {
    caption: (
      <>
        بعد از ۱۰ دقیقه قطعی، ۶۰۰٬۰۰۰ رخداد در صف مانده است (
        <Ltr>1000 × 60 × 10</Ltr>). هنوز مصرف‌کننده‌ای نیست و رشد صف ادامه دارد.
      </>
    ),
    outageMin: 10,
    drainMin: 0,
    backlog: 600000,
    prodRate: 1000,
    consRate: 0,
    stalled: false,
    highlight: 'queue',
  },
  {
    caption: (
      <>
        در دقیقه ۲۰ اتصال برقرار می‌شود و صف به اوج ۱٬۲۰۰٬۰۰۰ رخداد می‌رسد (
        <Ltr>1000 × 60 × 20</Ltr>). از این لحظه مصرف با ۱۵۰۰ رخداد در ثانیه
        شروع می‌شود؛ ورودی هنوز ۱۰۰۰ در ثانیه است، پس خالص تخلیه{' '}
        <Ltr>1500 − 1000 = 500 events/s</Ltr> است.
      </>
    ),
    outageMin: 20,
    drainMin: 0,
    backlog: 1200000,
    prodRate: 1000,
    consRate: 1500,
    stalled: false,
    highlight: 'consumer',
  },
  {
    caption: (
      <>
        ده دقیقه پس از اتصال: ۵۰۰ رخداد در ثانیه × ۶۰۰ ثانیه = ۳۰٬۰۰۰ رخداد
        تخلیه شده (<Ltr>500 × 60 = 30,000 /min</Ltr>) و ۹۰۰٬۰۰۰ رخداد در صف
        مانده است.
      </>
    ),
    outageMin: 20,
    drainMin: 10,
    backlog: 900000,
    prodRate: 1000,
    consRate: 1500,
    stalled: false,
    highlight: 'drain',
  },
  {
    caption: (
      <>
        بیست دقیقه پس از اتصال (دقیقه ۴۰ کل ماجرا): ۶۰۰٬۰۰۰ رخداد مانده است؛
        یعنی نرخ خالص ۳۰٬۰۰۰ رخداد در دقیقه، صف را با همین آهنگ پایین می‌آورد.
      </>
    ),
    outageMin: 20,
    drainMin: 20,
    backlog: 600000,
    prodRate: 1000,
    consRate: 1500,
    stalled: false,
    highlight: 'drain',
  },
  {
    caption: (
      <>
        چهل دقیقه پس از اتصال، صف به صفر می‌رسد:{' '}
        <Ltr>1,200,000 ÷ 500 = 2400 s = 40 min</Ltr>. پس کل پنجره از شروع
        قطعی تا تخلیه کامل ۶۰ دقیقه است.
      </>
    ),
    outageMin: 20,
    drainMin: 40,
    backlog: 0,
    prodRate: 1000,
    consRate: 1500,
    stalled: false,
    highlight: 'drain',
  },
  {
    caption: (
      <>
        اگر مصرف بعد از اتصال فقط ۱۰۰۰ رخداد در ثانیه باشد (برابر تولید)، نرخ
        خالص صفر است و عقب‌ماندگی هرگز کم نمی‌شود؛ ۱٬۲۰۰٬۰۰۰ رخداد برای همیشه
        می‌ماند. باید مصرف بیشتر از تولید باشد و ظرفیت نگهداری صف کل قطعی
        به‌علاوه مدت تخلیه را پوشش دهد؛ ضمناً اگر تأیید یک دسته گم شود، بازپخش
        می‌تواند داده تکراری بسازد.
      </>
    ),
    outageMin: 20,
    drainMin: 40,
    backlog: 1200000,
    prodRate: 1000,
    consRate: 1000,
    stalled: true,
    highlight: 'stalled',
  },
  {
    caption: (
      <>
        قاعده کلی: صف مسئولیت را از زمان‌بندی فرستنده به ظرفیت صف منتقل می‌کند،
        نه اینکه حذفش کند: باید مصرف بیشتر از تولید و نگهداری به‌اندازه قطعی
        به‌علاوه تخلیه باشد. رفتار تکراری‌شدن در بازپخش را هم با آزمایش اندازه
        بگیرید.
      </>
    ),
    outageMin: 20,
    drainMin: 40,
    backlog: 0,
    prodRate: 1000,
    consRate: 1500,
    stalled: false,
    highlight: 'rule',
  },
]

const CHART = { left: 76, right: 646, top: 118, bottom: 292 }
const CHART_W = CHART.right - CHART.left
const CHART_H = CHART.bottom - CHART.top
const MAX_BACKLOG = 1_200_000
const TOTAL_MIN = 60

const fmt = (value: number) => value.toLocaleString('en-US')
const xMin = (minute: number) => CHART.left + (Math.min(minute, TOTAL_MIN) / TOTAL_MIN) * CHART_W
const yVal = (value: number) => CHART.bottom - (Math.min(value, MAX_BACKLOG) / MAX_BACKLOG) * CHART_H

const MINUTE_TICKS = [0, 10, 20, 30, 40, 50, 60]

const backlogAt = (minute: number, stalled: boolean): number => {
  if (minute <= 0) return 0
  if (minute <= 20) return 60_000 * minute
  if (stalled) return MAX_BACKLOG
  return Math.max(0, MAX_BACKLOG - 30_000 * (minute - 20))
}

const pointsString = (points: Array<[number, number]>) =>
  points.map(([minute, value]) => `${xMin(minute)},${yVal(value)}`).join(' ')

export function ClickhouseQueueExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const totalMin = snapshot.outageMin + snapshot.drainMin
  const consuming = snapshot.consRate > 0
  const netRate = snapshot.consRate === 0 ? snapshot.prodRate : snapshot.prodRate - snapshot.consRate

  const currentPoints: Array<[number, number]> = [[0, 0]]
  if (totalMin > 0 && totalMin <= 20) {
    currentPoints.push([totalMin, backlogAt(totalMin, snapshot.stalled)])
  } else if (totalMin > 20) {
    currentPoints.push([20, MAX_BACKLOG], [totalMin, backlogAt(totalMin, snapshot.stalled)])
  }

  const futurePoints: Array<[number, number]> = []
  if (totalMin < 20) {
    futurePoints.push(
      [totalMin, backlogAt(totalMin, snapshot.stalled)],
      [20, MAX_BACKLOG],
      [TOTAL_MIN, snapshot.stalled ? MAX_BACKLOG : 0],
    )
  } else if (totalMin < TOTAL_MIN) {
    futurePoints.push(
      [totalMin, backlogAt(totalMin, snapshot.stalled)],
      [TOTAL_MIN, snapshot.stalled ? MAX_BACKLOG : 0],
    )
  }

  const areaPath = [
    `M ${xMin(0)} ${CHART.bottom}`,
    ...currentPoints.map(([minute, value]) => `L ${xMin(minute)} ${yVal(value)}`),
    `L ${xMin(totalMin)} ${CHART.bottom}`,
    'Z',
  ].join(' ')

  const backlogNumber = fmt(snapshot.backlog)
  const netLabel =
    netRate > 0 ? `+${fmt(netRate)}/s` : netRate < 0 ? `−${fmt(Math.abs(netRate))}/s` : '0/s'
  const netClass =
    netRate < 0
      ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
      : netRate === 0
        ? 'fill-amber-700 font-mono dark:fill-amber-300'
        : 'fill-primary-700 font-mono dark:fill-primary-300'

  const consumerText = snapshot.consRate === 0 ? 'stopped' : `${fmt(snapshot.consRate)} events/s`
  const consumerLabel = snapshot.consRate === 0 ? 'stopped' : `${fmt(snapshot.consRate)}/s`
  const consumerBoxMark = !consuming
    ? 'bad'
    : snapshot.consRate > snapshot.prodRate
      ? 'active'
      : 'warn'
  const consumerLabelClass = !consuming
    ? 'fill-rose-600 font-mono dark:fill-rose-400'
    : snapshot.consRate > snapshot.prodRate
      ? 'fill-primary-600 font-mono dark:fill-primary-300'
      : 'fill-amber-600 font-mono dark:fill-amber-400'

  return (
    <ExplainerFrame
      title="صف چطور قطعی ۲۰ دقیقه‌ای را پوشش می‌دهد و چقدر طول می‌کشد تخلیه شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="نمودار جریان تولیدکننده به صف و مصرف‌کننده و نمودار عقب‌ماندگی صف بر حسب دقیقه"
      viewBox="0 0 680 404"
      minWidth={600}
      context={
        <span>
          outage: 20 min · production: 1000 events/s · reconnect consumption: 1500
          events/s · queue capacity: unlimited (assumed)
        </span>
      }
      footnote="ظرفیت صف بی‌نهایت فرض شده است؛ در عمل باید ظرفیت و مدت نگهداری صف دست‌کم کل قطعی به‌علاوه مدت تخلیه را پوشش دهد."
    >
      <rect
        x={20}
        y={18}
        width={158}
        height={56}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(snapshot.highlight === 'producer' ? 'active' : 'idle')}
      />
      <text x={99} y={40} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
        Producers
      </text>
      <text x={99} y={59} textAnchor="middle" fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
        1000 events/s
      </text>

      <line
        x1={178}
        y1={46}
        x2={266}
        y2={46}
        strokeWidth={2.4}
        strokeDasharray="5 4"
        className={edgeClass(true)}
      />
      <polygon points="262,40 274,46 262,52" className="fill-primary-500 dark:fill-primary-400" />
      <text x={224} y={37} textAnchor="middle" fontSize={9} className="fill-slate-500 font-mono dark:fill-slate-400">
        1000/s
      </text>

      <rect
        x={278}
        y={18}
        width={120}
        height={56}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(
          snapshot.highlight === 'stalled'
            ? 'warn'
            : snapshot.highlight === 'queue'
              ? 'active'
              : 'idle',
        )}
      />
      <text x={338} y={38} textAnchor="middle" fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
        Queue
      </text>
      <text x={338} y={57} textAnchor="middle" fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
        {backlogNumber}
      </text>

      <line
        x1={398}
        y1={46}
        x2={490}
        y2={46}
        strokeWidth={consuming ? 2.4 : 1.4}
        strokeDasharray="5 4"
        className={edgeClass(consuming)}
      />
      <polygon
        points="486,40 498,46 486,52"
        className={
          consuming
            ? 'fill-primary-500 dark:fill-primary-400'
            : 'fill-slate-400 dark:fill-slate-500'
        }
      />
      <text x={446} y={37} textAnchor="middle" fontSize={9} className={consumerLabelClass}>
        {consumerLabel}
      </text>

      <rect
        x={502}
        y={18}
        width={158}
        height={56}
        rx={10}
        strokeWidth={1.5}
        className={boxClass(consumerBoxMark)}
      />
      <text x={581} y={40} textAnchor="middle" fontSize={12} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
        Consumers
      </text>
      <text x={581} y={59} textAnchor="middle" fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
        {consumerText}
      </text>

      {[0, 600_000, 1_200_000].map((value) => (
        <g key={value}>
          <line
            x1={CHART.left}
            y1={yVal(value)}
            x2={CHART.right}
            y2={yVal(value)}
            strokeWidth={1}
            strokeDasharray={value === 0 ? undefined : '3 4'}
            className="stroke-slate-200 dark:stroke-slate-800"
          />
          <text
            x={CHART.left - 8}
            y={yVal(value) + 3}
            textAnchor="end"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {value === 0 ? '0' : value === 600_000 ? '600k' : '1.2M'}
          </text>
        </g>
      ))}

      {MINUTE_TICKS.map((minute) => (
        <g key={minute}>
          <line
            x1={xMin(minute)}
            y1={CHART.bottom}
            x2={xMin(minute)}
            y2={CHART.bottom + 5}
            strokeWidth={1}
            className="stroke-slate-300 dark:stroke-slate-700"
          />
          <text
            x={xMin(minute)}
            y={CHART.bottom + 17}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {minute}
          </text>
        </g>
      ))}
      <text x={CHART.right + 8} y={CHART.bottom + 17} fontSize={9} className="fill-slate-400 dark:fill-slate-500">
        min
      </text>

      <line
        x1={xMin(20)}
        y1={CHART.top - 4}
        x2={xMin(20)}
        y2={CHART.bottom}
        strokeWidth={1.2}
        strokeDasharray="4 4"
        className="stroke-slate-300 dark:stroke-slate-700"
      />
      <text x={xMin(20)} y={CHART.top - 8} textAnchor="middle" fontSize={9} className="fill-slate-500 font-mono dark:fill-slate-400">
        reconnect
      </text>

      {currentPoints.length > 1 ? (
        <path
          d={areaPath}
          className={
            snapshot.stalled
              ? 'fill-amber-100/70 dark:fill-amber-950/40'
              : 'fill-primary-100/70 dark:fill-primary-950/40'
          }
        />
      ) : null}

      {currentPoints.length > 1 ? (
        <polyline
          points={pointsString(currentPoints)}
          fill="none"
          strokeWidth={2.8}
          strokeLinejoin="round"
          className={
            snapshot.stalled
              ? 'stroke-amber-500 transition-all duration-500 motion-reduce:transition-none dark:stroke-amber-400'
              : 'stroke-primary-500 transition-all duration-500 motion-reduce:transition-none dark:stroke-primary-400'
          }
        />
      ) : null}

      {futurePoints.length > 0 ? (
        <polyline
          points={pointsString(futurePoints)}
          fill="none"
          strokeWidth={1.4}
          strokeDasharray="4 4"
          className={
            snapshot.stalled
              ? 'stroke-amber-300 dark:stroke-amber-700'
              : 'stroke-slate-300 dark:stroke-slate-700'
          }
        />
      ) : null}

      <circle
        cx={xMin(totalMin)}
        cy={yVal(snapshot.backlog)}
        r={5}
        className={
          snapshot.stalled
            ? 'fill-amber-500 dark:fill-amber-400'
            : 'fill-primary-500 dark:fill-primary-400'
        }
      />

      <rect x={20} y={330} width={206} height={58} rx={10} strokeWidth={1.3} className={boxClass('active')} />
      <text x={34} y={348} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        queued events
      </text>
      <text x={34} y={372} fontSize={15} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        {backlogNumber}
      </text>

      <rect
        x={237}
        y={330}
        width={206}
        height={58}
        rx={10}
        strokeWidth={1.3}
        className={boxClass(netRate < 0 ? 'ok' : netRate === 0 ? 'warn' : 'active')}
      />
      <text x={251} y={348} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        net queue rate
      </text>
      <text x={251} y={372} fontSize={15} fontWeight={700} className={netClass}>
        {netLabel}
      </text>

      <rect x={454} y={330} width={206} height={58} rx={10} strokeWidth={1.3} className={boxClass('idle')} />
      <text x={468} y={348} fontSize={9} className="fill-slate-500 dark:fill-slate-400">
        clock
      </text>
      <text x={468} y={372} fontSize={13} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        {snapshot.consRate === 0
          ? `outage ${snapshot.outageMin} min`
          : `reconnect +${snapshot.drainMin} min`}
      </text>
    </ExplainerFrame>
  )
}
