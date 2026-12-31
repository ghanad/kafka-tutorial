import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'scan' | 'join' | 'denormalized'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  query: string
  columnsRead: [boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean]
  partsRead: number
  rowsRead: string
  bytesRead: string
  note: string
}

const COLUMNS = ['tx_id', 'tx_day', 'branch', 'channel', 'tx_type', 'status', 'amount', 'details']

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در سناریوی آموزشی این فصل فرض می‌کنیم <Ltr>analytics.tx</Ltr> ۱۲۰ بخش فعال،
        هر بخش حدود ۶ میلیون ردیف و در مجموع ۷۲۰ میلیون ردیف دارد. کلید مرتب‌سازی{' '}
        <Ltr>(branch, tx_day, tx_time)</Ltr> است. کوئری گزارش گردش شعبه‌ی مرکزی در
        هفت روز آخر فقط به سه ستون نیاز دارد.
      </>
    ),
    mode: 'scan',
    query: "SELECT branch, sum(amount) FROM tx WHERE branch = 'central' AND tx_day >= today() - 7 GROUP BY branch",
    columnsRead: [false, true, true, false, false, false, true, false],
    partsRead: 12,
    rowsRead: '72M',
    bytesRead: '1.8 GB',
    note: 'فیلتر روی پیشوند ORDER BY: فقط ۱۲ بخش از ۱۲۰ بخش خوانده می‌شود.',
  },
  {
    caption: (
      <>
        چون ذخیره‌سازی ستونی است، موتور فقط ستون‌های <Ltr>tx_day</Ltr>،{' '}
        <Ltr>branch</Ltr> و <Ltr>amount</Ltr> را از دیسک می‌خواند. پنج ستون دیگر
        اصلاً باز نمی‌شوند؛ حتی اگر در جدول میلیاردها مقدار داشته باشند. این همان
        مزیت اصلی ستون‌محوری است.
      </>
    ),
    mode: 'scan',
    query: "SELECT branch, sum(amount) FROM tx WHERE branch = 'central' AND tx_day >= today() - 7 GROUP BY branch",
    columnsRead: [false, true, true, false, false, false, true, false],
    partsRead: 12,
    rowsRead: '72M',
    bytesRead: '1.8 GB',
    note: 'ستون‌محوری: فقط ۳ ستون از ۸ ستون خوانده می‌شود.',
  },
  {
    caption: (
      <>
        حالا همان گزارش را با <Ltr>SELECT *</Ltr> بنویسید و انتخاب ستون‌ها را به
        لایه‌ی برنامه بسپارید. تعداد بخش‌ها همان ۱۲ است، اما هر هشت ستون از جمله
        ستون سنگین <Ltr>details</Ltr> از دیسک خوانده می‌شوند و حجم خواندن به ۴٫۶
        گیگابایت می‌رسد. قانون بانک آرین: <Ltr>SELECT *</Ltr> در کد تولیدی ممنوع.
      </>
    ),
    mode: 'scan',
    query: 'SELECT * FROM tx WHERE branch = \'central\' AND tx_day >= today() - 7',
    columnsRead: [true, true, true, true, true, true, true, true],
    partsRead: 12,
    rowsRead: '72M',
    bytesRead: '4.6 GB',
    note: 'SELECT * مزیت ستون‌محوری را هدر می‌دهد: ۸ ستون به‌جای ۳ ستون.',
  },
  {
    caption: (
      <>
        اگر شرط روی ستون <Ltr>status</Ltr> باشد که در <Ltr>ORDER BY</Ltr> نیست،
        موتور هیچ بخشی را نمی‌تواند حذف کند: هر ۱۲۰ بخش و همه‌ی ۷۲۰ میلیون ردیف
        خوانده می‌شوند تا چند ده هزار ردیف <Ltr>failed</Ltr> پیدا شود. اینجاست که
        باید به <Ltr>ORDER BY</Ltr> یا جدول دوم فکر کرد.
      </>
    ),
    mode: 'scan',
    query: "SELECT branch, sum(amount) FROM tx WHERE status = 'failed' GROUP BY branch",
    columnsRead: [false, false, true, false, false, true, true, false],
    partsRead: 120,
    rowsRead: '720M',
    bytesRead: '12.4 GB',
    note: 'فیلتر روی ستون خارج از ORDER BY: هیچ بخشی حذف نمی‌شود.',
  },
  {
    caption: (
      <>
        فیلتر روی <Ltr>WHERE</Ltr> قبل از تجمیع و روی بخش‌های ممکن اعمال می‌شود؛ همین
        کوئری اگر شرط شعبه را در <Ltr>HAVING</Ltr> بگذارد، اول همه‌ی ۱۲۰ بخش را
        تجمیع می‌کند و بعد نتیجه‌ی شعبه‌های دیگر را دور می‌ریزد. کار روی
        داده‌ی بیشتر انجام شده و بعد دور ریخته می‌شود.
      </>
    ),
    mode: 'scan',
    query: "SELECT branch, sum(amount) FROM tx GROUP BY branch HAVING branch = 'central'",
    columnsRead: [false, false, true, false, false, false, true, false],
    partsRead: 120,
    rowsRead: '720M',
    bytesRead: '9.1 GB',
    note: 'HAVING بعد از تجمیع: شرط شعبه باید در WHERE باشد.',
  },
  {
    caption: (
      <>
        کوئری گزارش معمولاً نام شعبه را از جدول مرجع{' '}
        <Ltr>analytics.branches</Ltr> با <Ltr>JOIN</Ltr> می‌گیرد. الگوریتم متداول{' '}
        <Ltr>JOIN</Ltr> جدول سمت راست را حافظه‌نشین می‌کند و برای هر گزارش تکرار
        می‌شود؛ روی ابعاد بزرگ یا پرتغییر این هزینه جدی است. برای ابعاد کوچک و
        کم‌تغییر مثل شعبه، ذخیره‌ی نام کنار رویداد یک گزینه‌ی ساده است.
      </>
    ),
    mode: 'join',
    query: "SELECT t.branch, b.branch_name, sum(t.amount) FROM tx t JOIN branches b ON b.branch = t.branch WHERE t.branch = 'central' AND t.tx_day >= today() - 7 GROUP BY t.branch, b.branch_name",
    columnsRead: [false, false, true, false, false, false, true, false],
    partsRead: 12,
    rowsRead: '72M + join',
    bytesRead: '2.1 GB',
    note: 'JOIN روی جدول مرجع: جدول سمت راست در حافظه و تکرار در هر گزارش.',
  },
  {
    caption: (
      <>
        با نرمال‌سازی‌زدایی، ستون <Ltr>branch_name</Ltr> در جدول واقعی پهن ذخیره
        می‌شود و هر گزارش دیگر <Ltr>JOIN</Ltr> ندارد. چون تعداد شعبه‌ها کم است،{' '}
        <Ltr>LowCardinality</Ltr> این تکرار را فشرده نگه می‌دارد. در دنیای تحلیلی
        این کار گناه نیست، قاعده است.
      </>
    ),
    mode: 'denormalized',
    query: "SELECT branch, branch_name, sum(amount) FROM tx WHERE branch = 'central' AND tx_day >= today() - 7 GROUP BY branch, branch_name",
    columnsRead: [false, false, true, false, false, false, true, false],
    partsRead: 12,
    rowsRead: '72M',
    bytesRead: '1.9 GB',
    note: 'نام شعبه کنار رویداد ذخیره شده: حذف JOIN از مسیر گزارش.',
  },
]

function QueryBar({ query }: { query: string }) {
  return (
    <>
      <rect x={28} y={16} width={624} height={38} rx={8} strokeWidth={1.3} className={boxClass('active')} />
      <text x={42} y={40} fontSize={8.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        {query}
      </text>
    </>
  )
}

function Stat({
  label,
  value,
  x,
}: {
  label: string
  value: string
  x: number
}) {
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
  return (
    <>
      <QueryBar query={snapshot.query} />

      <text x={32} y={88} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        ستون‌های خوانده‌شده
      </text>
      {COLUMNS.map((column, index) => {
        const x = 28 + index * 78
        const read = snapshot.columnsRead[index]
        const mark: Mark = read ? 'active' : 'muted'
        return (
          <g key={column}>
            <rect x={x} y={98} width={70} height={30} rx={5} strokeWidth={1} className={boxClass(mark)} />
            <text
              x={x + 35}
              y={117}
              textAnchor="middle"
              fontSize={7.4}
              className={`font-mono ${read ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-400 dark:fill-slate-500'}`}
            >
              {column}
            </text>
          </g>
        )
      })}

      <text x={32} y={156} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        بخش‌های جدول (۱۲۰ بخش)
      </text>
      <text x={632} y={156} textAnchor="end" fontSize={8.5} fontWeight={700} className="fill-primary-700 font-mono dark:fill-primary-300">
        {snapshot.partsRead} / 120 parts
      </text>
      {Array.from({ length: 120 }).map((_, index) => {
        const col = index % 20
        const row = Math.floor(index / 20)
        const x = 28 + col * 30
        const y = 166 + row * 22
        const read = index < snapshot.partsRead
        return (
          <rect
            key={index}
            x={x}
            y={y}
            width={26}
            height={17}
            rx={3}
            strokeWidth={0.9}
            className={boxClass(read ? 'active' : 'muted')}
          />
        )
      })}

      <rect x={28} y={314} width={624} height={24} rx={6} strokeWidth={1} className={boxClass('idle')} />
      <text x={42} y={330} fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
        {snapshot.note}
      </text>

      <Stat label="ردیف‌های خوانده‌شده" value={snapshot.rowsRead} x={40} />
      <Stat label="حجم خوانده‌شده" value={snapshot.bytesRead} x={280} />
      <Stat label="بخش‌های خوانده‌شده" value={`${snapshot.partsRead} / 120`} x={520} />
    </>
  )
}

function JoinView({ snapshot, denormalized }: { snapshot: Snapshot; denormalized: boolean }) {
  return (
    <>
      <QueryBar query={snapshot.query} />

      {denormalized ? (
        <>
          <rect x={48} y={92} width={584} height={120} rx={9} strokeWidth={1.4} className={boxClass('ok')} />
          <text x={68} y={120} fontSize={10} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
            analytics.tx (wide fact)
          </text>
          {['branch', 'branch_name', 'tx_time', 'amount', 'status'].map((column, index) => (
            <g key={column}>
              <rect
                x={68 + index * 108}
                y={136}
                width={98}
                height={30}
                rx={4}
                strokeWidth={1}
                className={boxClass(column === 'branch_name' ? 'active' : 'idle')}
              />
              <text
                x={117 + index * 108}
                y={155}
                textAnchor="middle"
                fontSize={7.5}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {column}
              </text>
            </g>
          ))}
          <text x={68} y={194} fontSize={9} className="fill-emerald-700 dark:fill-emerald-300">
            نام شعبه کنار رویداد ذخیره شده؛ گزارش هیچ JOINی ندارد.
          </text>

          <rect x={90} y={240} width={500} height={62} rx={9} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={340} y={264} textAnchor="middle" fontSize={9.5} className="fill-slate-700 dark:fill-slate-200">
            LowCardinality تکرار نام شعبه را فشرده نگه می‌دارد
          </text>
          <text x={340} y={286} textAnchor="middle" fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
            هزینه‌ی ذخیره‌سازی ناچیز، سود: حذف JOIN از مسیر همهٔ گزارش‌ها
          </text>
        </>
      ) : (
        <>
          <rect x={40} y={96} width={270} height={112} rx={9} strokeWidth={1.4} className={boxClass('active')} />
          <text x={175} y={122} textAnchor="middle" fontSize={10} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
            analytics.tx
          </text>
          <text x={175} y={148} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
            جدول واقعی · ۱۲۰ بخش
          </text>
          <text x={175} y={170} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
            branch, amount, tx_day
          </text>
          <text x={175} y={192} textAnchor="middle" fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
            هر گزارش چند میلیون ردیف
          </text>

          <path d="M 310 152 L 370 152" strokeWidth={1.6} strokeDasharray="5 4" className={edgeClass(true)} />
          <text x={340} y={142} textAnchor="middle" fontSize={8} className="fill-primary-700 font-mono dark:fill-primary-300">
            JOIN
          </text>

          <rect x={380} y={96} width={260} height={112} rx={9} strokeWidth={1.4} className={boxClass('warn')} />
          <text x={510} y={122} textAnchor="middle" fontSize={10} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
            analytics.branches
          </text>
          <text x={510} y={148} textAnchor="middle" fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
            جدول مرجع ۱۰ شعبه
          </text>
          <text x={510} y={170} textAnchor="middle" fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
            در حافظه بار می‌شود
          </text>
          <text x={510} y={192} textAnchor="middle" fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
            در هر گزارش تکرار می‌شود
          </text>

          <rect x={96} y={244} width={488} height={62} rx={9} strokeWidth={1.3} className={boxClass('warn')} />
          <text x={340} y={270} textAnchor="middle" fontSize={9.5} className="fill-amber-800 dark:fill-amber-200">
            JOIN روی جدول‌های بزرگ را از مسیر گزارش‌ها کم کنید
          </text>
          <text x={340} y={292} textAnchor="middle" fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
            ابعاد کوچک و کم‌تغییر را در زمان درج کنار رویداد تخت کنید
          </text>
        </>
      )}

      <Stat label="ردیف‌های خوانده‌شده" value={snapshot.rowsRead} x={40} />
      <Stat label="حجم خوانده‌شده" value={snapshot.bytesRead} x={280} />
      <Stat label="بخش‌های خوانده‌شده" value={`${snapshot.partsRead} / 120`} x={520} />
    </>
  )
}

export function Clickhouse2QueryReadingExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا یک کوئری در ClickHouse کند می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جدول تراکنش‌ها با ۱۲۰ بخش و ۸ ستون؛ مقایسهٔ خواندن ستون‌ها و بخش‌ها در حالت‌های مختلف و حذف JOIN با نرمال‌سازی‌زدایی"
      viewBox="0 0 680 380"
      minWidth={630}
      context={
        <span>
          analytics.tx · 120 parts · 720M rows · ORDER BY (branch, tx_day, tx_time) ·
          branch_name flattened
        </span>
      }
      footnote="تعداد بخش‌ها و حجم‌ها اعداد نمایشی سناریوی آموزشی‌اند، نه بنچمارک؛ نکتهٔ اصلی نسبت ستون‌ها و بخش‌های خوانده‌شده است."
    >
      {snapshot.mode === 'scan' ? <ScanView snapshot={snapshot} /> : null}
      {snapshot.mode === 'join' ? <JoinView snapshot={snapshot} denormalized={false} /> : null}
      {snapshot.mode === 'denormalized' ? <JoinView snapshot={snapshot} denormalized /> : null}
    </ExplainerFrame>
  )
}
