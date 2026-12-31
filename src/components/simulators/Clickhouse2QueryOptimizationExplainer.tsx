import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'scan' | 'metric' | 'partition'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  query: string
  columnsRead: boolean[]
  partsRead: number
  totalParts: number
  rowsRead: string
  bytesRead: string
  note: string
  detailsOnlyForMatches?: boolean
  partitionNote?: string
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در سناریوی آموزشی این فصل، گزارش «تراکنش‌های یک مشتری در ۳۰ روز گذشته» روی
        جدول پایه با <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> اجرا می‌شود.
        مشتری با <Ltr>customer_id</Ltr> پایدار مشخص است و شرط{' '}
        <Ltr>customer_id</Ltr> پیشوند کلید مرتب‌سازی نیست؛ در این مثال ۱۲۰ بخش و
        ۷۲۰ میلیون ردیف فرض شده است.
      </>
    ),
    mode: 'scan',
    query: "SELECT tx_time, amount, status FROM tx WHERE customer_id = 10042 AND tx_day >= today() - 30",
    columnsRead: [true, true, true, true, true],
    partsRead: 120,
    totalParts: 120,
    rowsRead: '720M',
    bytesRead: '12.4 GB',
    note: 'فیلتر خارج از کلید مرتب‌سازی: هیچ بخشی حذف نمی‌شود (عدد نمایشی).',
  },
  {
    caption: (
      <>
        اگر گزارش روی شعبه و بازه‌ی تاریخ باشد، همان جدول پایه از ایندکس اصلی بهره
        می‌برد: چون <Ltr>branch</Ltr> و <Ltr>tx_day</Ltr> پیشوند <Ltr>ORDER BY</Ltr>{' '}
        هستند، در این مثال نمایشی فقط ۱۲ بخش از ۱۲۰ بخش خوانده می‌شود. پس مشکل در
        کوئری نیست، در تطابق کلید مرتب‌سازی با نوع گزارش است.
      </>
    ),
    mode: 'scan',
    query: "SELECT branch, sum(amount) FROM tx WHERE branch = 'central' AND tx_day >= today() - 7 GROUP BY branch",
    columnsRead: [false, true, false, false],
    partsRead: 12,
    totalParts: 120,
    rowsRead: '72M',
    bytesRead: '1.8 GB',
    note: 'فیلتر روی پیشوند ORDER BY: فقط ۱۲ بخش خوانده می‌شود.',
  },
  {
    caption: (
      <>
        برای گزارش مشتری، جدول دوم <Ltr>tx_by_customer</Ltr> با{' '}
        <Ltr>ORDER BY (customer_id, tx_day, tx_time)</Ltr> ساخته می‌شود و{' '}
        <Ltr>Materialized View</Ltr> داده را از جدول پایه به آن می‌ریزد (گزینهٔ
        دیگر <Ltr>Projection</Ltr> است). در این مثال نمایشی همان کوئری فقط ۱ بخش از
        ۱۲۰ بخش را می‌خواند؛ ۴۰ هزار ردیف به‌جای ۷۲۰ میلیون ردیف.
      </>
    ),
    mode: 'scan',
    query: "SELECT tx_time, amount, status FROM tx_by_customer WHERE customer_id = 10042 AND tx_day >= today() - 30",
    columnsRead: [true, true, true, true, true],
    partsRead: 1,
    totalParts: 120,
    rowsRead: '40K',
    bytesRead: '1.2 MB',
    note: 'جدول دوم با ORDER BY (customer_id, tx_day, tx_time): در مثال نمایشی بیشتر بخش‌ها حذف می‌شوند.',
  },
  {
    caption: (
      <>
        در جدول لاگ، شرط روی <Ltr>error_code = 503</Ltr> گزینشی است اما ستون{' '}
        <Ltr>details</Ltr> سنگین است. اگر موتور اول <Ltr>details</Ltr> را برای هر ۸۰
        بخش بخواند و بعد شرط را اعمال کند، در این مثال نمایشی ۱۸ گیگابایت از دیسک
        خوانده می‌شود.
      </>
    ),
    mode: 'scan',
    query: "SELECT event_time, error_code, details FROM app_logs WHERE error_code = 503 AND event_time >= now() - INTERVAL 1 DAY",
    columnsRead: [true, true, true, true, true],
    partsRead: 80,
    totalParts: 80,
    rowsRead: '480M',
    bytesRead: '18.0 GB',
    note: 'بدون PREWHERE: ستون سنگین details برای همهٔ بخش‌ها خوانده می‌شود.',
  },
  {
    caption: (
      <>
        اگر موتور از <Ltr>WHERE</Ltr> به <Ltr>PREWHERE</Ltr> منتقل نکرده باشد، با{' '}
        <Ltr>PREWHERE error_code = 503</Ltr> اول ستون سبک <Ltr>error_code</Ltr>
        روی ۸۰ بخش خوانده و فیلتر می‌شود. در این مثال نمایشی فقط ۲ بخش ردیف مطابق
        دارند، پس <Ltr>details</Ltr> فقط برای همان ۲ بخش خوانده می‌شود و حجم از
        ۱۸ گیگابایت به حدود ۰٫۴ گیگابایت می‌رسد.
      </>
    ),
    mode: 'scan',
    query: "SELECT event_time, error_code, details FROM app_logs PREWHERE error_code = 503 WHERE event_time >= now() - INTERVAL 1 DAY",
    columnsRead: [true, true, true, true, true],
    partsRead: 80,
    totalParts: 80,
    rowsRead: '480M → 200',
    bytesRead: '0.4 GB',
    note: 'PREWHERE: details فقط برای ۲ بخش دارای error_code = 503 خوانده می‌شود.',
    detailsOnlyForMatches: true,
  },
  {
    caption: (
      <>
        جدول پارتیشن ماهانه بر <Ltr>tx_day</Ltr> دارد و گزارش ده روز آخر می‌خواهد.
        نوشتن شرط تاریخ روی ستون پارتیشن <Ltr>tx_day</Ltr> باعث می‌شود در این مثال
        فقط یک پارتیشن از شش پارتیشن باز شود؛ ۲۰ بخش از ۱۲۰ بخش. این ارزان‌ترین
        بهینه‌سازی مسیر کوئری است، به شرط اینکه شرط روی خود ستون نوشته شود نه
        تابعی از آن.
      </>
    ),
    mode: 'partition',
    query: 'SELECT branch, sum(amount) FROM tx WHERE tx_day >= today() - 10 GROUP BY branch',
    columnsRead: [false, true, true, false],
    partsRead: 20,
    totalParts: 120,
    rowsRead: '120M',
    bytesRead: '2.4 GB',
    note: 'PARTITION BY toYYYYMM(tx_day): فقط پارتیشن ماه جاری باز می‌شود (نمایشی).',
    partitionNote: '1 / 6 partitions باز شد',
  },
  {
    caption: (
      <>
        برای گزارش نودروزهٔ گردش، جدول متریک روزانه از پیش ساخته شده است (از مبنای
        وضعیت معتبر و با بازسازی کنترل‌شده در صورت اصلاح). در این مثال نمایشی، همان
        گزارش از جدول متریک فقط ۲٫۷ هزار ردیف می‌خواند، در حالی که از جدول پایه
        باید میلیون‌ها ردیف جمع می‌زد. جدول پایه برای جزئیات و بازه‌های کوچک می‌ماند
        و جدول متریک برای گزارش‌های پرتکرار.
      </>
    ),
    mode: 'metric',
    query: 'SELECT day, branch, sum(amount_sum) FROM tx_daily_metric WHERE day >= today() - 90 GROUP BY day, branch',
    columnsRead: [true, true, true, true],
    partsRead: 2,
    totalParts: 2,
    rowsRead: '2.7K',
    bytesRead: '0.1 MB',
    note: 'تجمیع مرحله‌ای: گزارش بازهٔ بزرگ از جدول متریک، نه از جدول خام.',
  },
]

function QueryBar({ query }: { query: string }) {
  return (
    <>
      <rect x={28} y={16} width={624} height={38} rx={8} strokeWidth={1.3} className={boxClass('active')} />
      <text x={42} y={40} fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        {query}
      </text>
    </>
  )
}

function Stat({ label, value, x }: { label: string; value: string; x: number }) {
  return (
    <>
      <text x={x} y={354} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        {label}
      </text>
      <text x={x} y={370} fontSize={11} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
        {value}
      </text>
    </>
  )
}

function ScanView({ snapshot }: { snapshot: Snapshot }) {
  const isLogs = snapshot.totalParts === 80
  const isBranchQuery = snapshot.query.includes("WHERE branch = 'central'")
  const columns = isLogs
    ? ['event_time', 'error_code', 'details']
    : isBranchQuery
      ? ['branch', 'tx_day', 'amount']
      : ['customer_id', 'tx_day', 'tx_time', 'amount', 'status']
  const readCount = isLogs || isBranchQuery ? columns.length : snapshot.columnsRead.filter(Boolean).length
  return (
    <>
      <QueryBar query={snapshot.query} />
      <text x={32} y={86} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        {isLogs ? 'ستون‌های جدول لاگ' : 'ستون‌های خوانده‌شده از جدول'}
      </text>
      {columns.map((column, index) => {
        const width = 624 / columns.length - 8
        const x = 28 + index * (width + 8)
        const heavy = isLogs && column === 'details'
        const read = isLogs || isBranchQuery
          ? column !== 'details' || !snapshot.detailsOnlyForMatches
          : snapshot.columnsRead[index]
        const mark: Mark = heavy && snapshot.detailsOnlyForMatches ? 'warn' : read ? 'active' : 'muted'
        return (
          <g key={column}>
            <rect x={x} y={96} width={width} height={30} rx={5} strokeWidth={1} className={boxClass(mark)} />
            <text
              x={x + width / 2}
              y={115}
              textAnchor="middle"
              fontSize={7.8}
              className={`font-mono ${read ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-400 dark:fill-slate-500'}`}
            >
              {column}
            </text>
          </g>
        )
      })}

      <text x={32} y={154} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        {isLogs ? 'بخش‌های جدول لاگ (۸۰ بخش)' : 'بخش‌های جدول (۱۲۰ بخش)'}
      </text>
      <text x={632} y={154} textAnchor="end" fontSize={8.5} fontWeight={700} className="fill-primary-700 font-mono dark:fill-primary-300">
        {snapshot.partsRead} / {snapshot.totalParts} parts
      </text>
      {Array.from({ length: snapshot.totalParts }).map((_, index) => {
        const cols = 20
        const col = index % cols
        const row = Math.floor(index / cols)
        const x = 28 + col * 30.6
        const y = 164 + row * 22
        const read =
          isLogs && snapshot.detailsOnlyForMatches
            ? index === 0 || index === 1
            : index < snapshot.partsRead
        const mark: Mark = read ? 'active' : 'muted'
        return <rect key={index} x={x} y={y} width={26} height={17} rx={3} strokeWidth={0.9} className={boxClass(mark)} />
      })}
      {isLogs && snapshot.detailsOnlyForMatches ? (
        <text x={32} y={276} fontSize={8} className="fill-amber-700 dark:fill-amber-300">
          ستون details فقط برای ۲ بخش فعال (رنگ نارنجی) خوانده شد؛ ۷۸ بخش دیگر فقط error_code و event_time.
        </text>
      ) : (
        <text x={32} y={276} fontSize={8} className="fill-slate-500 dark:fill-slate-400">
          {isLogs ? 'ستون details برای همهٔ بخش‌های فعال خوانده می‌شود.' : `${readCount} ستون از ${columns.length} ستون جدول انتخاب شده است.`}
        </text>
      )}

      <rect x={28} y={306} width={624} height={26} rx={6} strokeWidth={1} className={boxClass('idle')} />
      <text x={42} y={323} fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
        {snapshot.note}
      </text>

      <Stat label="ردیف‌های خوانده‌شده" value={snapshot.rowsRead} x={40} />
      <Stat label="حجم خوانده‌شده" value={snapshot.bytesRead} x={280} />
      <Stat label="بخش‌های خوانده‌شده" value={`${snapshot.partsRead} / ${snapshot.totalParts}`} x={520} />
    </>
  )
}

function PartitionView({ snapshot }: { snapshot: Snapshot }) {
  return (
    <>
      <QueryBar query={snapshot.query} />
      <text x={32} y={86} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        پارتیشن‌های ماهانهٔ جدول
      </text>
      {['202607', '202608', '202609', '202610', '202611', '202612'].map((month, index) => {
        const active = index === 5
        return (
          <g key={month}>
            <rect
              x={28 + index * 104}
              y={102}
              width={94}
              height={72}
              rx={7}
              strokeWidth={1.2}
              className={boxClass(active ? 'active' : 'muted')}
            />
            <text
              x={75 + index * 104}
              y={130}
              textAnchor="middle"
              fontSize={8.5}
              className={`font-mono ${active ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-400 dark:fill-slate-500'}`}
            >
              {month}
            </text>
            <text
              x={75 + index * 104}
              y={152}
              textAnchor="middle"
              fontSize={7.6}
              className={active ? 'fill-primary-700 dark:fill-primary-300' : 'fill-slate-400 dark:fill-slate-500'}
            >
              {active ? '۲۰ بخش' : 'باز نمی‌شود'}
            </text>
          </g>
        )
      })}

      <rect x={28} y={206} width={624} height={64} rx={8} strokeWidth={1.2} className={boxClass('ok')} />
      <text x={46} y={234} fontSize={9.3} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        شرط تاریخ روی ستون پارتیشن: {snapshot.partitionNote}
      </text>
      <text x={46} y={256} fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        WHERE tx_day &gt;= today() - 10 → فقط پارتیشن ماه جاری خوانده می‌شود
      </text>

      <rect x={28} y={292} width={624} height={30} rx={6} strokeWidth={1} className={boxClass('idle')} />
      <text x={42} y={311} fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
        {snapshot.note}
      </text>

      <Stat label="ردیف‌های خوانده‌شده" value={snapshot.rowsRead} x={40} />
      <Stat label="حجم خوانده‌شده" value={snapshot.bytesRead} x={280} />
      <Stat label="بخش‌های خوانده‌شده" value={`${snapshot.partsRead} / ${snapshot.totalParts}`} x={520} />
    </>
  )
}

function MetricView({ snapshot }: { snapshot: Snapshot }) {
  return (
    <>
      <QueryBar query={snapshot.query} />
      <rect x={28} y={86} width={286} height={124} rx={8} strokeWidth={1.3} className={boxClass('bad')} />
      <text x={171} y={112} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        گزارش از جدول خام
      </text>
      <text x={46} y={142} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        جمع‌زدن روی ۷۲۰ میلیون ردیف در بازهٔ نودروزه
      </text>
      <text x={46} y={164} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        هر بار تجمیع کامل روی دادهٔ خام
      </text>
      <text x={46} y={188} fontSize={8.5} className="fill-rose-700 dark:fill-rose-300">
        در این سناریوی نمایشی: چند ثانیه
      </text>

      <path d="M 322 148 L 360 148" strokeWidth={1.6} strokeDasharray="5 4" className={edgeClass(true)} />

      <rect x={368} y={86} width={284} height={124} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
      <text x={510} y={112} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        گزارش از جدول متریک
      </text>
      <text x={386} y={142} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        فقط ۲٫۷ هزار ردیف آماده در جدول
      </text>
      <text x={386} y={164} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        جمع‌زدن دوباره روی ردیف‌های کوچک
      </text>
      <text x={386} y={188} fontSize={8.5} className="fill-emerald-700 dark:fill-emerald-300">
        در این سناریوی نمایشی: کمتر
      </text>

      <rect x={28} y={232} width={624} height={48} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      <text x={46} y={252} fontSize={8.8} className="fill-slate-700 dark:fill-slate-200">
        جدول خام برای جزئیات و بازه‌های کوچک · جدول متریک برای گزارش‌های پرتکرار و بازه‌های بزرگ
      </text>
      <text x={46} y={270} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        این تفکیک می‌تواند گزارش را سبک‌تر کند؛ بهبود را اندازه بگیرید و مبنای معتبر و بازسازی اصلاحات را فراموش نکنید.
      </text>

      <Stat label="ردیف‌های خوانده‌شده" value={snapshot.rowsRead} x={40} />
      <Stat label="حجم خوانده‌شده" value={snapshot.bytesRead} x={280} />
      <Stat label="بخش‌های خوانده‌شده" value={`${snapshot.partsRead} / ${snapshot.totalParts}`} x={520} />
    </>
  )
}

export function Clickhouse2QueryOptimizationExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چطور هر بهینه‌سازی، خواندن از دیسک را کم می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسهٔ خواندن بخش‌ها و ستون‌ها در گزارش مشتری، PREWHERE روی جدول لاگ، حذف پارتیشن با شرط تاریخ و گزارش بازهٔ بزرگ از جدول متریک"
      viewBox="0 0 680 380"
      minWidth={630}
      context={
        <span>
          tx (ORDER BY branch, tx_day, tx_time) · tx_by_customer · app_logs ·
          PARTITION BY toYYYYMM(tx_day)
        </span>
      }
      footnote="اعداد و حجم‌ها نمایشی برای مقایسهٔ نسبی‌اند، نه بنچمارک؛ هدف دیدن جهت تغییرات است."
    >
      {snapshot.mode === 'scan' ? <ScanView snapshot={snapshot} /> : null}
      {snapshot.mode === 'partition' ? <PartitionView snapshot={snapshot} /> : null}
      {snapshot.mode === 'metric' ? <MetricView snapshot={snapshot} /> : null}
    </ExplainerFrame>
  )
}
