import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Layout = 'assumptions' | 'bar30' | 'compare' | 'copies' | 'machines4' | 'machines8'

interface Snapshot {
  caption: ReactNode
  days: number
  fullCopyTB: number
  pipelineMarks: [Mark, Mark, Mark, Mark]
  layout: Layout
  perHostTB: number | null
  minDiskTB: number | null
  totalStoredTB: number | null
  stripMark: Mark
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        فرض‌ها: ۱۰٬۰۰۰ رخداد در ثانیه و ۲۵۰ بایت فشرده برای هر رخداد. در یک روز{' '}
        <Ltr className="font-mono">10,000 × 250 × 86,400</Ltr> بایت تولید می‌شود
        که برابر <Ltr className="font-mono">216 GB</Ltr> در روز است.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['active', 'active', 'idle', 'idle'],
    layout: 'assumptions',
    perHostTB: null,
    minDiskTB: null,
    totalStoredTB: null,
    stripMark: 'idle',
  },
  {
    caption: (
      <>
        با نگهداری ۳۰ روزه، یک کپی کامل برابر{' '}
        <Ltr className="font-mono">216 GB × 30 = 6.48 TB</Ltr> می‌شود. این هنوز
        حجم یک نسخه از داده است، نه کل فضای خام دیسک‌ها.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'active', 'active'],
    layout: 'bar30',
    perHostTB: null,
    minDiskTB: null,
    totalStoredTB: null,
    stripMark: 'idle',
  },
  {
    caption: (
      <>
        اگر سیاست محصول نگهداری را از ۳۰ روز به ۷ روز تغییر دهد، یک کپی کامل به{' '}
        <Ltr className="font-mono">216 GB × 7 = 1.512 TB</Ltr> می‌رسد. تصمیم
        محصولی درباره مدت نگهداری، مستقیماً هزینه سخت‌افزار را عوض می‌کند.
      </>
    ),
    days: 7,
    fullCopyTB: 1.512,
    pipelineMarks: ['idle', 'idle', 'active', 'active'],
    layout: 'compare',
    perHostTB: null,
    minDiskTB: null,
    totalStoredTB: null,
    stripMark: 'idle',
  },
  {
    caption: (
      <>
        برگردیم به سناریوی ۳۰ روزه با <Ltr className="font-mono">2 replicas</Ltr>:
        هر نسخه <Ltr className="font-mono">6.48 TB</Ltr> است، پس کل ذخیره‌سازی
        برابر <Ltr className="font-mono">6.48 × 2 = 12.96 TB</Ltr> می‌شود. این
        حجم هنوز بین شاردها تقسیم نشده است.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'idle', 'active'],
    layout: 'copies',
    perHostTB: null,
    minDiskTB: null,
    totalStoredTB: 12.96,
    stripMark: 'idle',
  },
  {
    caption: (
      <>
        با <Ltr className="font-mono">2 shards × 2 replicas</Ltr> چهار ماشین
        داریم و هر ماشین یک نسخه از یک شارد را نگه می‌دارد:{' '}
        <Ltr className="font-mono">6.48 / 2 = 3.24 TB</Ltr> داده روی هر میزبان
        می‌نشیند. توجه کنید که تقسیم بر تعداد شاردهاست، نه تعداد کل ماشین‌ها.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'idle', 'idle'],
    layout: 'machines4',
    perHostTB: 3.24,
    minDiskTB: null,
    totalStoredTB: 12.96,
    stripMark: 'idle',
  },
  {
    caption: (
      <>
        با فرض ۳۰٪ فضای خالی، حداقل دیسک هر میزبان{' '}
        <Ltr className="font-mono">3.24 / 0.7 ≈ 4.63 TB</Ltr> است؛ یعنی حجم مورد
        انتظار را بر ۰٫۷ تقسیم می‌کنیم، نه اینکه ۳۰٪ به آن اضافه کنیم. ماشین ۸
        ترابایتی با سقف ۷۰٪ فقط <Ltr className="font-mono">5.6 TB</Ltr> فضای
        قابل استفاده دارد، پس <Ltr className="font-mono">4.63 ≤ 5.6</Ltr> و این
        ماشین جای می‌شود.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'idle', 'idle'],
    layout: 'machines4',
    perHostTB: 3.24,
    minDiskTB: 4.63,
    totalStoredTB: 12.96,
    stripMark: 'ok',
  },
  {
    caption: (
      <>
        با <Ltr className="font-mono">4 shards × 2 replicas</Ltr> هشت ماشین
        داریم: سهم هر میزبان <Ltr className="font-mono">6.48 / 4 = 1.62 TB</Ltr>{' '}
        و با همان حاشیه ۳۰٪ حداقل دیسک{' '}
        <Ltr className="font-mono">1.62 / 0.7 ≈ 2.31 TB</Ltr> می‌شود. شارد بیشتر
        سهم هر میزبان را کم می‌کند، ولی تعداد ماشین‌ها را بالا می‌برد.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'idle', 'idle'],
    layout: 'machines8',
    perHostTB: 1.62,
    minDiskTB: 2.31,
    totalStoredTB: 12.96,
    stripMark: 'ok',
  },
  {
    caption: (
      <>
        قاعده: ظرفیت خوشه را پُرترین میزبان تعیین می‌کند، نه میانگین خوش‌بینانه.
        فضای موقت <Ltr className="font-mono">Merge</Ltr>، رشد داده، کش، صف ورودی
        و تأخیر پاک‌سازی را جدا اندازه بگیرید؛ حاشیه ۳۰٪ فقط یک فرض آموزشی است.
      </>
    ),
    days: 30,
    fullCopyTB: 6.48,
    pipelineMarks: ['idle', 'idle', 'idle', 'idle'],
    layout: 'machines8',
    perHostTB: 1.62,
    minDiskTB: 2.31,
    totalStoredTB: 12.96,
    stripMark: 'ok',
  },
]

const PIPE_X = [26, 185, 344, 503]
const PIPE_W = 147
const PIPE_Y = 22
const PIPE_H = 88

const PIPE_LABELS = ['نرخ ورودی', 'یک روز', 'نگهداری', 'یک کپی کامل']
const PIPE_SUBS = ['× 250 B compressed', '× 86,400 s', 'retention', 'full copy']

function MachineBox({
  x,
  y,
  width,
  height,
  label,
  value,
  mark = 'idle',
}: {
  x: number
  y: number
  width: number
  height: number
  label: string
  value: string
  mark?: Mark
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={6} strokeWidth={1.2} className={boxClass(mark)} />
      <text
        x={x + width / 2}
        y={y + 16}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        {label}
      </text>
      <text
        x={x + width / 2}
        y={y + 36}
        textAnchor="middle"
        fontSize={width > 100 ? 12 : 9.5}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {value}
      </text>
    </g>
  )
}

export function ClickhouseCapacityExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  const pipeValues = [
    '10,000 ev/s',
    '216 GB',
    `${snapshot.days} days`,
    `${snapshot.fullCopyTB} TB`,
  ]

  const trackX = 360
  const trackY = 204
  const trackW = 280
  const trackH = 24
  const tbToPx = trackW / 8
  const usableX = trackX + 5.6 * tbToPx
  const dataWidth = snapshot.perHostTB !== null ? snapshot.perHostTB * tbToPx : 0
  const minWidth = snapshot.minDiskTB !== null ? snapshot.minDiskTB * tbToPx : 0

  return (
    <ExplainerFrame
      title="از نرخ لاگ به تعداد و اندازه دیسک‌ها چطور می‌رسیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="زنجیره محاسبه حجم روزانه و نگهداری و نسخه‌ها و نمودار دیسک هر میزبان با سقف ۵٫۶ ترابایت"
      viewBox="0 0 680 408"
      minWidth={620}
      context={
        <span>
          10,000 events/s · 250 B compressed · 30 days → 6.48 TB · 2 shards × 2 replicas · host 8 TB
        </span>
      }
      footnote="همه اعداد ده‌دهی هستند (1 TB = 1000 GB). مدل فقط داده جدول و حاشیه خالی را می‌شمارد."
    >
      {PIPE_X.map((x, index) => (
        <g key={index}>
          <rect
            x={x}
            y={PIPE_Y}
            width={PIPE_W}
            height={PIPE_H}
            rx={8}
            strokeWidth={1.4}
            className={boxClass(snapshot.pipelineMarks[index])}
          />
          <text
            x={x + PIPE_W / 2}
            y={PIPE_Y + 22}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            {PIPE_LABELS[index]}
          </text>
          <text
            x={x + PIPE_W / 2}
            y={PIPE_Y + 48}
            textAnchor="middle"
            fontSize={14}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            {pipeValues[index]}
          </text>
          <text
            x={x + PIPE_W / 2}
            y={PIPE_Y + 68}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {PIPE_SUBS[index]}
          </text>
        </g>
      ))}
      {[0, 1, 2].map((index) => {
        const active =
          snapshot.pipelineMarks[index] === 'active' ||
          snapshot.pipelineMarks[index + 1] === 'active'
        return (
          <path
            key={index}
            d={`M${PIPE_X[index] + PIPE_W} ${PIPE_Y + 46} L${PIPE_X[index + 1]} ${PIPE_Y + 46}`}
            fill="none"
            strokeDasharray="4 3"
            strokeWidth={active ? 2 : 1.2}
            className={edgeClass(active)}
          />
        )
      })}

      <rect
        x={24}
        y={136}
        width={306}
        height={150}
        rx={8}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />

      {snapshot.layout === 'assumptions' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            فرض‌های مدل
          </text>
          <text x={40} y={190} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            rate: 10,000 events/s
          </text>
          <text x={40} y={216} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            size: 250 B compressed
          </text>
          <text x={40} y={242} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            seconds/day: 86,400
          </text>
          <text x={40} y={270} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
            بایت فشرده روی دیسک، نه اندازه خام پیام
          </text>
        </>
      ) : null}

      {snapshot.layout === 'bar30' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            نگهداری ۳۰ روزه
          </text>
          <rect x={40} y={182} width={274} height={26} rx={6} className="fill-slate-200 dark:fill-slate-800" />
          <rect x={40} y={182} width={274} height={26} rx={6} className="fill-primary-500 dark:fill-primary-400" />
          <text x={177} y={199} textAnchor="middle" fontSize={10} className="fill-white font-mono dark:fill-slate-900">
            30 days
          </text>
          <text x={40} y={238} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            216 GB × 30 = 6.48 TB
          </text>
          <text x={40} y={264} fontSize={10} className="fill-slate-500 dark:fill-slate-400">
            حجم یک کپی کامل از داده
          </text>
        </>
      ) : null}

      {snapshot.layout === 'compare' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            تغییر سیاست نگهداری
          </text>
          <text x={40} y={190} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            30 days
          </text>
          <rect x={100} y={180} width={170} height={16} rx={4} className="fill-slate-200 dark:fill-slate-800" />
          <rect x={100} y={180} width={170} height={16} rx={4} className="fill-slate-400 dark:fill-slate-500" />
          <text x={278} y={192} fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
            6.48 TB
          </text>
          <text x={40} y={224} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            7 days
          </text>
          <rect x={100} y={214} width={170} height={16} rx={4} className="fill-slate-200 dark:fill-slate-800" />
          <rect x={100} y={214} width={40} height={16} rx={4} className="fill-primary-500 dark:fill-primary-400" />
          <text x={278} y={226} fontSize={10} className="fill-primary-700 font-mono dark:fill-primary-300">
            1.512 TB
          </text>
          <text x={40} y={262} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            کمتر از یک‌چهارم فضای قبلی، با همان نرخ ورودی
          </text>
        </>
      ) : null}

      {snapshot.layout === 'copies' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            ۲ نسخه از هر شارد
          </text>
          <rect x={40} y={172} width={274} height={38} rx={6} strokeWidth={1.2} className={boxClass('idle')} />
          <text x={52} y={196} fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
            copy 1
          </text>
          <text x={302} y={196} textAnchor="end" fontSize={11} className="fill-slate-900 font-mono dark:fill-slate-100">
            6.48 TB
          </text>
          <rect x={40} y={218} width={274} height={38} rx={6} strokeWidth={1.2} className={boxClass('idle')} />
          <text x={52} y={242} fontSize={10} className="fill-slate-600 font-mono dark:fill-slate-300">
            copy 2
          </text>
          <text x={302} y={242} textAnchor="end" fontSize={11} className="fill-slate-900 font-mono dark:fill-slate-100">
            6.48 TB
          </text>
          <text x={40} y={276} fontSize={10} fontWeight={700} className="fill-primary-700 font-mono dark:fill-primary-300">
            total: 12.96 TB
          </text>
        </>
      ) : null}

      {snapshot.layout === 'machines4' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            ۲ شارد × ۲ نسخه = ۴ ماشین
          </text>
          {[
            { label: 'shard 1 · rep 1', x: 40, y: 172 },
            { label: 'shard 1 · rep 2', x: 181, y: 172 },
            { label: 'shard 2 · rep 1', x: 40, y: 228 },
            { label: 'shard 2 · rep 2', x: 181, y: 228 },
          ].map((machine) => (
            <MachineBox
              key={machine.label}
              x={machine.x}
              y={machine.y}
              width={133}
              height={48}
              label={machine.label}
              value="3.24 TB"
              mark={snapshot.minDiskTB ? 'ok' : 'idle'}
            />
          ))}
        </>
      ) : null}

      {snapshot.layout === 'machines8' ? (
        <>
          <text x={40} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
            ۴ شارد × ۲ نسخه = ۸ ماشین
          </text>
          {[0, 1, 2, 3].map((shard) =>
            [0, 1].map((replica) => (
              <MachineBox
                key={`${shard}-${replica}`}
                x={40 + shard * 70}
                y={172 + replica * 56}
                width={64}
                height={48}
                label={`s${shard + 1} r${replica + 1}`}
                value="1.62 TB"
                mark={snapshot.minDiskTB ? 'ok' : 'idle'}
              />
            )),
          )}
        </>
      ) : null}

      <rect
        x={344}
        y={136}
        width={312}
        height={150}
        rx={8}
        strokeWidth={1.3}
        className={boxClass(snapshot.minDiskTB !== null ? 'ok' : 'idle')}
      />
      <text x={360} y={158} fontSize={11} fontWeight={700} className="fill-slate-900 dark:fill-slate-100">
        دیسک هر میزبان
      </text>
      <text x={640} y={158} textAnchor="end" fontSize={10} className="fill-slate-500 font-mono dark:fill-slate-400">
        8 TB
      </text>
      <text x={usableX} y={180} textAnchor="middle" fontSize={8.5} className="fill-amber-700 font-mono dark:fill-amber-300">
        5.6 TB usable (70%)
      </text>
      <rect x={trackX} y={trackY} width={trackW} height={trackH} rx={6} className="fill-slate-200 dark:fill-slate-800" />
      {snapshot.perHostTB !== null && snapshot.minDiskTB !== null ? (
        <rect
          x={trackX + dataWidth}
          y={trackY}
          width={minWidth - dataWidth}
          height={trackH}
          className="fill-amber-300 dark:fill-amber-700"
        />
      ) : null}
      {snapshot.perHostTB !== null ? (
        <rect
          x={trackX}
          y={trackY}
          width={dataWidth}
          height={trackH}
          rx={6}
          className="fill-primary-500 dark:fill-primary-400"
        />
      ) : null}
      <path
        d={`M${usableX} 188 L${usableX} 238`}
        fill="none"
        strokeDasharray="4 3"
        strokeWidth={1.5}
        className="stroke-amber-600 dark:stroke-amber-400"
      />
      {snapshot.minDiskTB !== null ? (
        <path
          d={`M${trackX + minWidth} 200 L${trackX + minWidth} 234`}
          fill="none"
          strokeWidth={1.5}
          className="stroke-amber-700 dark:stroke-amber-300"
        />
      ) : null}

      {snapshot.perHostTB === null ? (
        <>
          <text x={360} y={254} fontSize={9.5} className="fill-slate-600 dark:fill-slate-300">
            بعد از تعیین شارد و نسخه،
          </text>
          <text x={360} y={272} fontSize={9.5} className="fill-slate-600 dark:fill-slate-300">
            سهم هر میزبان اینجا نشان داده می‌شود.
          </text>
        </>
      ) : (
        <>
          <text x={360} y={254} fontSize={10} className="fill-slate-800 font-mono dark:fill-slate-100">
            data: {snapshot.perHostTB} TB
          </text>
          <text x={640} y={254} textAnchor="end" fontSize={9} className="fill-slate-500 font-mono dark:fill-slate-400">
            {snapshot.minDiskTB !== null
              ? `min: ${snapshot.perHostTB} / 0.7 ≈ ${snapshot.minDiskTB} TB`
              : 'headroom not applied'}
          </text>
          {snapshot.minDiskTB !== null ? (
            <text x={640} y={274} textAnchor="end" fontSize={10} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
              جای می‌شود
            </text>
          ) : null}
        </>
      )}

      <rect
        x={24}
        y={300}
        width={632}
        height={100}
        rx={8}
        strokeWidth={1.2}
        className={boxClass(snapshot.stripMark)}
      />

      {step === 0 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            10,000 × 250 B × 86,400 s = 216,000,000,000 B
          </text>
          <text x={40} y={352} fontSize={11} className="fill-primary-700 font-mono dark:fill-primary-300">
            = 216 GB/day
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            ۲۵۰ بایت فشرده روی دیسک، نه اندازه خام پیام.
          </text>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            216 GB/day × 30 days = 6,480 GB
          </text>
          <text x={40} y={352} fontSize={11} className="fill-primary-700 font-mono dark:fill-primary-300">
            = 6.48 TB per full copy
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            یک کپی کامل از داده ۳۰ روزه.
          </text>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            30 days: 6.48 TB
          </text>
          <text x={40} y={352} fontSize={11} className="fill-primary-700 font-mono dark:fill-primary-300">
            7 days: 1.512 TB
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            سیاست نگهداری محصول مستقیماً هزینه سخت‌افزار را تغییر می‌دهد.
          </text>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            6.48 TB × 2 replicas = 12.96 TB total stored
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            دو نسخه یعنی دو برابر فضای ذخیره‌سازی، پیش از تقسیم بین شاردها.
          </text>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            6.48 TB / 2 shards = 3.24 TB per host
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            ۴ ماشین = ۲ شارد × ۲ نسخه؛ هر ماشین یک نسخه از یک شارد را نگه می‌دارد.
          </text>
        </>
      ) : null}

      {step === 5 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-primary-700 font-mono dark:fill-primary-300">
            3.24 / 0.7 ≈ 4.63 TB
          </text>
          <text x={40} y={352} fontSize={10.5} className="fill-rose-600 font-mono dark:fill-rose-400">
            3.24 × 1.3 = 4.21 TB (wrong)
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            حجم مورد انتظار را بر ۰٫۷ تقسیم کنید؛ ۳۰٪ به آن اضافه نکنید.
          </text>
        </>
      ) : null}

      {step === 6 ? (
        <>
          <text x={40} y={330} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
            6.48 TB / 4 shards = 1.62 TB per host
          </text>
          <text x={40} y={352} fontSize={10.5} className="fill-primary-700 font-mono dark:fill-primary-300">
            1.62 / 0.7 ≈ 2.31 TB min disk · usable 5.6 TB
          </text>
          <text x={40} y={378} fontSize={10.5} className="fill-slate-600 dark:fill-slate-300">
            شارد بیشتر، سهم کوچک‌تر هر میزبان؛ ۸ ماشین با فضای راحت‌تر.
          </text>
        </>
      ) : null}

      {step === 7 ? (
        <>
          <text x={40} y={328} fontSize={11} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
            ظرفیت را با پُرترین میزبان کنترل کنید، نه با میانگین.
          </text>
          <text x={40} y={352} fontSize={10.5} className="fill-slate-700 dark:fill-slate-200">
            فضای موقت ادغام، رشد، کش، صف و تأخیر پاک‌سازی را جدا اندازه بگیرید.
          </text>
          <text x={40} y={376} fontSize={10.5} className="fill-slate-500 dark:fill-slate-400">
            حاشیه ۳۰٪ فقط یک فرض آموزشی است؛ عدد واقعی را از تیم عملیات بگیرید.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
