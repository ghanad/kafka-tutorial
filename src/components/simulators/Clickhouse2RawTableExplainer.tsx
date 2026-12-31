import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'schema' | 'access' | 'partition' | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  focus: number
}

const COLUMNS = [
  ['tx_id', 'UInt64'],
  ['revision', 'UInt64'],
  ['tx_time', "DateTime('Asia/Tehran')"],
  ['branch', 'LowCardinality'],
  ['channel', 'LowCardinality'],
  ['tx_type', 'LowCardinality'],
  ['amount', 'Decimal(18,2)'],
  ['customer_id', 'UInt64'],
  ['status', 'LowCardinality'],
  ['source', 'LowCardinality'],
]

const ACCESS = [
  { label: 'شعبه + روز + زمان', detail: 'گزارش‌های ۱ تا ۳' },
  { label: 'tx_id', detail: 'جست‌وجو: هستهٔ تراکنش · حسابرسی: تاریخچه' },
  { label: 'customer_id + زمان', detail: 'جست‌وجوی تحلیلی مشتری' },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ستون‌های تاریخچهٔ <Ltr>tx_events</Ltr> از قرارداد گزارش می‌آیند: هویت رویداد
        جدا از <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> است؛ زمان با{' '}
        <Ltr>DateTime('Asia/Tehran')</Ltr> و مبلغ با <Ltr>Decimal(18, 2)</Ltr>{' '}
        ذخیره می‌شود. شناسهٔ داخلی <Ltr>customer_id</Ltr> جای کد ملی را می‌گیرد و
        کد ملی در تحلیل تکثیر نمی‌شود.
      </>
    ),
    mode: 'schema',
    focus: -1,
  },
  {
    caption: (
      <>
        جدول تاریخچه <Ltr>tx_events</Ltr> افزودنی است و همهٔ نسخه‌های یک تراکنش را
        نگه می‌دارد، چون جای تاریخچهٔ حسابرسی را جدول وضعیت نمی‌گیرد. کلید آن{' '}
        <Ltr>ORDER BY (tx_id, revision)</Ltr> است تا نسخه‌های یک شناسه کنار هم باشند
        و پارتیشن‌بندی روی زمان ورود تغییرناپذیر <Ltr>ingested_at</Ltr> انجام شود،
        نه روی روز کاری که ممکن است با اصلاح عوض شود.
      </>
    ),
    mode: 'access',
    focus: 1,
  },
  {
    caption: (
      <>
        برای گزارش‌های شعبه و روز، جدول وضعیت <Ltr>tx_state</Ltr> با{' '}
        <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> ساخته می‌شود و پارتیشن ماهانه
        روی <Ltr>tx_day</Ltr> دارد. این جدول با بازسازی کنترلی از آخرین وضعیت معتبر
        تاریخچه پر می‌شود؛ نه با درج مستقیم و نه با ویوی افزایشی که گذشته را اصلاح
        نمی‌کند.
      </>
    ),
    mode: 'access',
    focus: 0,
  },
  {
    caption: (
      <>
        جست‌وجوی نقطه‌ای با <Ltr>tx_id</Ltr> را هستهٔ تراکنش <Ltr>PostgreSQL</Ltr>{' '}
        پاسخ می‌دهد که مرجع و ایندکس‌شده است. در تحلیل، تاریخچه به‌خاطر پیشوند{' '}
        <Ltr>tx_id</Ltr> برای حسابرسی و بازبینی نسخه‌ها مناسب است، اما جای جدول
        وضعیت گزارش را نمی‌گیرد. اگر روزی نیاز تحلیلی جدا و اندازه‌گیری‌شده به جدول
        نازک <Ltr>tx_by_id</Ltr> رسید، آن را جدا تصمیم می‌گیریم.
      </>
    ),
    mode: 'access',
    focus: 1,
  },
  {
    caption: (
      <>
        برای دسترسی تحلیلی مشتری، جدول نازک <Ltr>tx_by_customer</Ltr> با{' '}
        <Ltr>ORDER BY (customer_id, tx_time)</Ltr> از جدول وضعیت بازسازی می‌شود.
        کد ملی در سامانهٔ هویت به <Ltr>customer_id</Ltr> ترجمه می‌شود و در تحلیل
        ذخیره نمی‌شود؛ «نازک» یعنی فقط ستون‌های لازم، نه کپی کامل تاریخچه.
      </>
    ),
    mode: 'access',
    focus: 2,
  },
  {
    caption: (
      <>
        دو سطح <Ltr>partition</Ltr> و <Ltr>part</Ltr> را قاطی نکنید: پارتیشن پوشهٔ
        مدیریتی روی دیسک است و بخش‌ها واحدهای واقعی خواندن، ایندکس و ادغام‌اند.
        پارتیشن ابزار مدیریت داده و جایگزینی محدوده است، نه جایگزین{' '}
        <Ltr>ORDER BY</Ltr>. اگر اصلاحی روز یا شعبه را عوض کند، هم محدودهٔ قدیم و هم
        محدودهٔ جدید باید بازسازی شود.
      </>
    ),
    mode: 'partition',
    focus: 0,
  },
  {
    caption: (
      <>
        جمع‌بندی تصمیم: تاریخچهٔ افزودنی با کلید <Ltr>(tx_id, revision)</Ltr> و
        پارتیشن زمان ورود؛ جدول وضعیت قابل بازسازی برای گزارش‌های شعبه و زمان؛ جدول
        نازک مشتری با <Ltr>customer_id</Ltr>؛ و جست‌وجوی <Ltr>tx_id</Ltr> در هستهٔ
        تراکنش. درستی از تاریخچه و بازسازی کنترل‌شده می‌آید، نه از زمان‌بندی merge.
      </>
    ),
    mode: 'rule',
    focus: -1,
  },
]

export function Clickhouse2RawTableExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  const historyMark: Mark =
    snapshot.mode === 'schema' ? 'idle' : snapshot.mode === 'access' && (snapshot.focus === 1 || snapshot.focus === 0) ? 'active' : snapshot.mode === 'rule' ? 'ok' : 'muted'
  const stateMark: Mark =
    snapshot.mode === 'access' && snapshot.focus === 0 ? 'ok' : snapshot.mode === 'rule' ? 'ok' : snapshot.mode === 'schema' ? 'idle' : 'muted'
  const customerMark: Mark =
    snapshot.mode === 'access' && snapshot.focus === 2 ? 'ok' : snapshot.mode === 'rule' ? 'ok' : snapshot.mode === 'schema' ? 'idle' : 'muted'

  return (
    <ExplainerFrame
      title="چرا داده‌های پروژه سه لایه دارند و هر لایه چه کلیدی می‌خواهد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ستون‌های تاریخچهٔ tx_events، جدول وضعیت tx_state، جدول نازک مشتری و پارتیشن‌بندی"
      viewBox="0 0 680 458"
      minWidth={640}
      context={
        <span>
          tx_events (ORDER BY tx_id, revision) · tx_state (ORDER BY branch, tx_day, tx_time) · tx_by_customer (ORDER BY customer_id, tx_time)
        </span>
      }
      footnote="نام‌ها و ستون‌ها برای آموزش ساده شده‌اند؛ نوع زمان و پارتیشن‌ها باید با نسخهٔ هدف و قرارداد داده تأیید شوند."
    >
      <text x={20} y={18} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        تاریخچهٔ tx_events — ستون‌ها از قرارداد گزارش
      </text>
      {COLUMNS.map(([name, type], index) => {
        const row = Math.floor(index / 5)
        const col = index % 5
        const x = 20 + col * 128
        const y = 26 + row * 30
        const active = snapshot.mode === 'schema' || snapshot.mode === 'rule'
        return (
          <g key={name}>
            <rect x={x} y={y} width={118} height={24} rx={5} strokeWidth={0.9} className={boxClass(active ? 'active' : 'muted')} />
            <text x={x + 6} y={y + 10} fontSize={6.7} className={`font-mono ${active ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-500 dark:fill-slate-400'}`}>
              {name}
            </text>
            <text x={x + 6} y={y + 20} fontSize={5.9} className={active ? 'fill-primary-700 dark:fill-primary-300' : 'fill-slate-400 dark:fill-slate-500'}>
              {type}
            </text>
          </g>
        )
      })}

      <text x={20} y={106} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        سه الگوی دسترسی
      </text>
      {ACCESS.map((item, index) => {
        const focused = snapshot.mode === 'access' && snapshot.focus === index
        const mark: Mark = snapshot.mode === 'schema' ? 'muted' : focused ? 'ok' : 'muted'
        const x = 20 + index * 216
        return (
          <g key={item.label}>
            <rect x={x} y={114} width={204} height={40} rx={7} strokeWidth={focused ? 1.5 : 1} className={boxClass(mark)} />
            <text x={x + 10} y={130} fontSize={7.8} fontWeight={700} className={focused ? 'fill-slate-900 dark:fill-slate-50' : 'fill-slate-500 dark:fill-slate-400'}>
              {item.label}
            </text>
            <text x={x + 10} y={145} fontSize={6.5} className={focused ? 'fill-slate-700 dark:fill-slate-200' : 'fill-slate-400 dark:fill-slate-500'}>
              {item.detail}
            </text>
          </g>
        )
      })}

      <path d="M 122 154 L 122 170" strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(snapshot.mode === 'access' && snapshot.focus === 1)} />
      <path d="M 122 170 L 326 170" strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(false)} />
      <path d="M 330 154 L 330 170" strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(snapshot.mode === 'access' && snapshot.focus === 0)} />
      <path d="M 440 170 L 546 170" strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(false)} />
      <path d="M 546 154 L 546 170" strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(snapshot.mode === 'access' && snapshot.focus === 2)} />

      <rect x={20} y={174} width={206} height={88} rx={8} strokeWidth={historyMark === 'active' || historyMark === 'ok' ? 1.5 : 1} className={boxClass(historyMark)} />
      <text x={32} y={193} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        تاریخچه · tx_events
      </text>
      <text x={32} y={210} fontSize={6.7} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (tx_id, revision)
      </text>
      <text x={32} y={226} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        افزودنی · همهٔ نسخه‌ها برای حسابرسی
      </text>
      <text x={32} y={242} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        پارتیشن: toYYYYMM(ingested_at)
      </text>
      <text x={32} y={256} fontSize={6.6} className="fill-slate-500 dark:fill-slate-400">
        منبع بازسازی جدول‌های مشتق
      </text>

      <rect x={234} y={174} width={212} height={88} rx={8} strokeWidth={stateMark === 'ok' ? 1.5 : 1} className={boxClass(stateMark)} />
      <text x={246} y={193} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        وضعیت · tx_state
      </text>
      <text x={246} y={210} fontSize={6.7} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (branch, tx_day, tx_time)
      </text>
      <text x={246} y={226} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        آخرین وضعیت معتبر هر tx_id
      </text>
      <text x={246} y={242} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        بازسازی کنترل‌شده · پارتیشن ماه tx_day
      </text>
      <text x={246} y={256} fontSize={6.6} className="fill-slate-500 dark:fill-slate-400">
        گزارش‌ها و جزئیات استثنایی
      </text>

      <rect x={454} y={174} width={206} height={88} rx={8} strokeWidth={customerMark === 'ok' ? 1.5 : 1} className={boxClass(customerMark)} />
      <text x={466} y={193} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        نازک مشتری · tx_by_customer
      </text>
      <text x={466} y={210} fontSize={6.7} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (customer_id, tx_time)
      </text>
      <text x={466} y={226} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        فقط ستون‌های لازم · بدون national_id
      </text>
      <text x={466} y={242} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        کد ملی در سامانهٔ هویت ترجمه می‌شود
      </text>
      <text x={466} y={256} fontSize={6.6} className="fill-slate-500 dark:fill-slate-400">
        در صورت نیاز اندازه‌گیری‌شده
      </text>

      <rect
        x={20}
        y={270}
        width={640}
        height={48}
        rx={8}
        strokeWidth={snapshot.mode === 'partition' ? 1.5 : 1}
        className={boxClass(snapshot.mode === 'partition' ? 'warn' : snapshot.mode === 'rule' ? 'idle' : 'muted')}
      >
      </rect>
      <text x={34} y={289} fontSize={8.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        partition ≠ part · روز کاری تغییرپذیر است
      </text>
      <text x={34} y={307} fontSize={7.1} className="fill-slate-600 dark:fill-slate-300">
        تاریخچه روی زمان ورود پارتیشن می‌شود؛ جدول وضعیت و تجمیعی روی ماه tx_day. اصلاحِ جابه‌جاکنندهٔ روز یا شعبه، هر دو محدودهٔ قدیم و جدید را بازسازی می‌کند.
      </text>

      <rect x={20} y={326} width={640} height={50} rx={8} strokeWidth={1} className={boxClass(snapshot.mode === 'schema' ? 'idle' : 'muted')} />
      <text x={34} y={345} fontSize={8} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {snapshot.mode === 'schema'
          ? 'Decimal برای مبلغ، LowCardinality برای ابعاد کم‌تنوع، customer_id به‌جای کد ملی، بدون Nullable بی‌مورد.'
          : snapshot.mode === 'access' && snapshot.focus === 0
            ? 'پیشوند ORDER BY جدول وضعیت با فیلتر شعبه و روز هم‌راستاست.'
            : snapshot.mode === 'access' && snapshot.focus === 1
              ? 'جست‌وجوی tx_id در هستهٔ تراکنش؛ تاریخچه با پیشوند tx_id برای حسابرسی و بازبینی نسخه‌ها.'
              : snapshot.mode === 'access' && snapshot.focus === 2
                ? 'جدول نازک مشتری با customer_id؛ کد ملی فقط در سامانهٔ هویت می‌ماند.'
                : snapshot.mode === 'partition'
                  ? 'پارتیشن مرز مدیریتی و جایگزینی محدوده است؛ ترتیب خواندن و ادغام را ORDER BY و بخش‌ها تعیین می‌کنند.'
                  : 'جمع‌بندی: تاریخچهٔ افزودنی برای حقیقت و بازپخش، جدول وضعیت قابل بازسازی برای گزارش، جدول نازک برای مشتری.'}
      </text>
      <text x={34} y={364} fontSize={6.9} className="fill-slate-500 dark:fill-slate-400">
        درستی گزارش‌ها شرط زمان‌بندی merge نیست؛ از تاریخچه و بازسازی کنترل‌شده می‌آید.
      </text>

      <rect x={20} y={384} width={640} height={58} rx={8} strokeWidth={snapshot.mode === 'rule' ? 1.5 : 1} className={boxClass(snapshot.mode === 'rule' ? 'ok' : 'idle')} />
      <text x={34} y={403} fontSize={8} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {snapshot.mode === 'rule'
          ? 'تصمیم نهایی: نه زنجیرهٔ ReplacingMergeTree/FINAL، نه جست‌وجوی tx_id روی کلید گزارش‌ها.'
          : 'یادآوری: ReplacingMergeTree هویت را از کل ORDER BY می‌گیرد و merge بین پارتیشن‌ها انجام نمی‌شود.'}
      </text>
      <text x={34} y={422} fontSize={7} className="fill-slate-500 dark:fill-slate-400">
        تاریخچه جای حسابرسی را نگه می‌دارد؛ جدول وضعیت جایگزین آخرین نسخه است، نه جایگزین تاریخچه.
      </text>
    </ExplainerFrame>
  )
}
