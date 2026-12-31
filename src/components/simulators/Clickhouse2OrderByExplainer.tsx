import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'sorted' | 'index' | 'branch-date' | 'branch-only' | 'date-only' | 'second-order' | 'primary-key'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  read: [boolean, boolean, boolean]
}

interface TxRow {
  id: number
  branch: string
  date: string
  type: string
}

const ROWS: TxRow[] = [
  { id: 1, branch: 'central', date: '11-01', type: 'card' },
  { id: 2, branch: 'central', date: '11-01', type: 'net' },
  { id: 3, branch: 'central', date: '11-02', type: 'card' },
  { id: 4, branch: 'central', date: '11-02', type: 'net' },
  { id: 5, branch: 'central', date: '11-03', type: 'card' },
  { id: 6, branch: 'central', date: '11-03', type: 'net' },
  { id: 7, branch: 'central', date: '11-04', type: 'card' },
  { id: 8, branch: 'central', date: '11-04', type: 'net' },
  { id: 9, branch: 'east', date: '11-01', type: 'card' },
  { id: 10, branch: 'east', date: '11-02', type: 'net' },
  { id: 11, branch: 'west', date: '11-01', type: 'card' },
  { id: 12, branch: 'west', date: '11-03', type: 'net' },
]

const GRANULES = [
  { id: 'G1', rows: ROWS.slice(0, 4), minBranch: 'central', maxBranch: 'central', minDate: '11-01', maxDate: '11-02' },
  { id: 'G2', rows: ROWS.slice(4, 8), minBranch: 'central', maxBranch: 'central', minDate: '11-03', maxDate: '11-04' },
  { id: 'G3', rows: ROWS.slice(8, 12), minBranch: 'east', maxBranch: 'west', minDate: '11-01', maxDate: '11-03' },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در <Ltr>ClickHouse</Ltr>، <Ltr>ORDER BY</Ltr> تعیین می‌کند داده روی دیسک
        چطور مرتب شود؛ نه یک قید یکتایی. این ۱۲ ردیف بر اساس{' '}
        <Ltr>(branch, tx_date, tx_type)</Ltr> مرتب شده‌اند: اول همهٔ شعبهٔ مرکزی،
        بعد شرق، بعد غرب.
      </>
    ),
    mode: 'sorted',
    read: [false, false, false],
  },
  {
    caption: (
      <>
        داده به گرنول‌های ۴ ردیفی تقسیم شده است (در واقعیت معمولاً ۸۱۹۲ ردیف). برای
        هر گرنول فقط کمترین و بیشترین مقدار کلید نگه داشته می‌شود: این ایندکس خلوت
        است. در جدول میلیون‌ردیفی، تعداد ورودی‌های ایندکس فقط چند هزار است و در
        حافظه جا می‌شود.
      </>
    ),
    mode: 'index',
    read: [false, false, false],
  },
  {
    caption: (
      <>
        کوئری <Ltr>WHERE branch = &apos;central&apos;</Ltr>: چون <Ltr>branch</Ltr>{' '}
        اولین ستون کلید است، گرنول <Ltr>G3</Ltr> با بازهٔ شرق تا غرب حذف می‌شود و
        فقط <Ltr>G1</Ltr> و <Ltr>G2</Ltr> از دیسک خوانده می‌شوند.
      </>
    ),
    mode: 'branch-only',
    read: [true, true, false],
  },
  {
    caption: (
      <>
        با شرط{' '}
        <Ltr>WHERE branch = &apos;central&apos; AND tx_date = &apos;11-03&apos;</Ltr>{' '}
        هر دو ستون پیشوند کلید در دسترس‌اند: <Ltr>G1</Ltr> به‌خاطر بازهٔ تاریخش
        حذف می‌شود و فقط <Ltr>G2</Ltr> خوانده می‌شود. ایندکس فقط روی پیشوند کلید
        کار می‌کند.
      </>
    ),
    mode: 'branch-date',
    read: [false, true, false],
  },
  {
    caption: (
      <>
        حالا فقط <Ltr>WHERE tx_date = &apos;11-03&apos;</Ltr> بدون <Ltr>branch</Ltr>:{' '}
        <Ltr>tx_date</Ltr> دومین ستون کلید است و پیشوند نیست، پس هیچ گرنولی حذف
        نمی‌شود و هر سه گرنول خوانده می‌شوند. اندازهٔ تفاوت به حجم داده و انتخاب‌پذیری
        فیلتر بستگی دارد و باید اندازه‌گیری شود.
      </>
    ),
    mode: 'date-only',
    read: [true, true, true],
  },
  {
    caption: (
      <>
        ترتیب ستون‌ها همه‌چیز را عوض می‌کند. برای گزارش‌های سراسری تاریخ‌محور،
        می‌توان جدول دومی با <Ltr>ORDER BY (tx_date, branch)</Ltr> ساخت. تکرار داده
        در دو جدول روشی معمول است اما رایگان نیست: فضای ذخیره، نوشتن و بازسازی
        می‌خواهد؛ برای الگوی دوم باید بین جدول دوم و <Ltr>Projection</Ltr> با
        آگاهی از هزینه‌ها انتخاب کرد.
      </>
    ),
    mode: 'second-order',
    read: [false, false, false],
  },
  {
    caption: (
      <>
        یک تصور غلط رایج: <Ltr>ORDER BY</Ltr> را با <Ltr>PRIMARY KEY</Ltr> جدا
        ننویسید. اگر <Ltr>PRIMARY KEY</Ltr> ندهید، همان <Ltr>ORDER BY</Ltr> کلید
        اصلی است. اگر بدهید، باید پیشوندی از <Ltr>ORDER BY</Ltr> باشد و فقط بخش
        کوچک‌تری را در ایندکس نگه می‌دارد؛ برای بیشتر موارد{' '}
        <Ltr>ORDER BY</Ltr> کافی است.
      </>
    ),
    mode: 'primary-key',
    read: [false, false, false],
  },
]

function QueryBar({ query }: { query: string }) {
  return (
    <>
      <rect
        x={32}
        y={18}
        width={616}
        height={36}
        rx={8}
        strokeWidth={1.3}
        className={boxClass('active')}
      />
      <text
        x={48}
        y={41}
        fontSize={9.5}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {query}
      </text>
    </>
  )
}

function granuleMark(snapshot: Snapshot, index: number): Mark {
  if (snapshot.mode === 'sorted' || snapshot.mode === 'index') return 'idle'
  if (snapshot.mode === 'second-order' || snapshot.mode === 'primary-key') return 'idle'
  return snapshot.read[index] ? 'active' : 'muted'
}

function rowMark(snapshot: Snapshot, granuleIndex: number): Mark {
  if (snapshot.mode === 'sorted' || snapshot.mode === 'index') return 'idle'
  return snapshot.read[granuleIndex] ? 'idle' : 'muted'
}

export function Clickhouse2OrderByExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="ORDER BY چطور داده را روی دیسک مرتب و گرنول‌های بی‌ربط را حذف می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جدول مرتب‌شده بر اساس شعبه و تاریخ و نوع، ایندکس خلوت گرنول‌ها و حذف گرنول‌ها بر اساس پیشوند کلید مرتب‌سازی"
      viewBox="0 0 680 380"
      minWidth={630}
      context={
        <span>
          ORDER BY (branch, tx_date, tx_type) · granule = 4 rows (simplified vs 8192) ·
          sparse index
        </span>
      }
      footnote="اندازهٔ گرنول برای خوانایی ۴ ردیف گرفته شده است؛ گرنول واقعی معمولاً ۸۱۹۲ ردیف است و منطق حذف یکسان می‌ماند."
    >
      {snapshot.mode === 'second-order' ? (
        <>
          <text
            x={32}
            y={44}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            دو جدول، دو ترتیب، دو نوع گزارش
          </text>
          <rect
            x={32}
            y={64}
            width={298}
            height={190}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={181}
            y={92}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ORDER BY (branch, tx_date, tx_type)
          </text>
          <text
            x={48}
            y={122}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            گزارش‌های به تفکیک شعبه و بازهٔ زمانی
          </text>
          <text
            x={48}
            y={146}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            WHERE branch = ... AND tx_date BETWEEN ...
          </text>
          <text
            x={48}
            y={174}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            گرنول‌ها حذف می‌شوند · مسیر اصلی بانک
          </text>
          <text
            x={48}
            y={204}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            جدول اصلی تراکنش‌ها
          </text>

          <rect
            x={350}
            y={64}
            width={298}
            height={190}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={499}
            y={92}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ORDER BY (tx_date, branch)
          </text>
          <text
            x={366}
            y={122}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            گزارش‌های سراسری بر مبنای تاریخ
          </text>
          <text
            x={366}
            y={146}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            WHERE tx_date BETWEEN ... AND branch = ...
          </text>
          <text
            x={366}
            y={174}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            حالا فیلتر تاریخ هم از ایندکس بهره می‌برد
          </text>
          <text
            x={366}
            y={204}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            جدول دوم، همان داده با ترتیب دیگر
          </text>

          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تکرار داده برای ترتیب‌های مختلف عادی است، اما ذخیره و نگهداری می‌خواهد.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            یک جدول برای همهٔ دسترسی‌ها معمولاً یعنی یکی از الگوها کندتر است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'primary-key' ? (
        <>
          <text
            x={32}
            y={44}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ORDER BY و PRIMARY KEY در ClickHouse
          </text>
          <rect
            x={32}
            y={68}
            width={616}
            height={76}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={50}
            y={96}
            fontSize={10}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ORDER BY (branch, tx_date, tx_type)
          </text>
          <text
            x={50}
            y={122}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            بدون PRIMARY KEY: همین کلید، کلید اصلی است
          </text>

          <rect
            x={32}
            y={166}
            width={616}
            height={84}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={50}
            y={194}
            fontSize={10}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            PRIMARY KEY (branch, tx_date)
          </text>
          <text
            x={50}
            y={220}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            پیشوندی از ORDER BY است؛ بخش کوچک‌تری از ستون‌ها در ایندکس می‌ماند
          </text>

          <rect
            x={120}
            y={278}
            width={440}
            height={58}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={302}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-amber-800 dark:fill-amber-200"
          >
            PRIMARY KEY نباید با ORDER BY ناسازگار باشد
          </text>
          <text
            x={340}
            y={322}
            textAnchor="middle"
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            باید پیشوند ORDER BY باشد؛ وگرنه خطا یا ایندکس بی‌فایده
          </text>
        </>
      ) : null}

      {snapshot.mode === 'sorted' ||
      snapshot.mode === 'index' ||
      snapshot.mode === 'branch-only' ||
      snapshot.mode === 'branch-date' ||
      snapshot.mode === 'date-only' ? (
        <>
          <QueryBar
            query={
              snapshot.mode === 'branch-only'
                ? "SELECT * FROM tx WHERE branch = 'central'"
                : snapshot.mode === 'branch-date'
                  ? "SELECT * FROM tx WHERE branch = 'central' AND tx_date = '2024-11-03'"
                  : snapshot.mode === 'date-only'
                    ? "SELECT * FROM tx WHERE tx_date = '2024-11-03'"
                    : 'SELECT * FROM tx  -- sorted by (branch, tx_date, tx_type)'
            }
          />

          {snapshot.mode === 'sorted' ? (
            <>
              <text
                x={40}
                y={82}
                fontSize={9.5}
                fontWeight={700}
                className="fill-slate-700 dark:fill-slate-200"
              >
                id
              </text>
              <text
                x={140}
                y={82}
                fontSize={9.5}
                fontWeight={700}
                className="fill-slate-700 dark:fill-slate-200"
              >
                branch
              </text>
              <text
                x={340}
                y={82}
                fontSize={9.5}
                fontWeight={700}
                className="fill-slate-700 dark:fill-slate-200"
              >
                tx_date
              </text>
              <text
                x={510}
                y={82}
                fontSize={9.5}
                fontWeight={700}
                className="fill-slate-700 dark:fill-slate-200"
              >
                tx_type
              </text>
              {ROWS.map((row, index) => {
                const y = 90 + index * 21
                return (
                  <g key={row.id}>
                    <rect
                      x={32}
                      y={y}
                      width={616}
                      height={19}
                      rx={3}
                      strokeWidth={0.9}
                      className={boxClass('idle')}
                    />
                    <text
                      x={40}
                      y={y + 13}
                      fontSize={8.5}
                      className="fill-slate-600 font-mono dark:fill-slate-300"
                    >
                      {row.id}
                    </text>
                    <text
                      x={140}
                      y={y + 13}
                      fontSize={8.5}
                      className="fill-slate-800 font-mono dark:fill-slate-100"
                    >
                      {row.branch}
                    </text>
                    <text
                      x={340}
                      y={y + 13}
                      fontSize={8.5}
                      className="fill-slate-800 font-mono dark:fill-slate-100"
                    >
                      {row.date}
                    </text>
                    <text
                      x={510}
                      y={y + 13}
                      fontSize={8.5}
                      className="fill-slate-800 font-mono dark:fill-slate-100"
                    >
                      {row.type}
                    </text>
                  </g>
                )
              })}
            </>
          ) : (
            <>
              <text
                x={32}
                y={78}
                fontSize={9.5}
                fontWeight={700}
                className="fill-slate-700 dark:fill-slate-200"
              >
                sparse index — min/max per granule
              </text>
              {GRANULES.map((granule, index) => {
                const x = 32 + index * 212
                const skipped =
                  (snapshot.mode === 'branch-only' ||
                    snapshot.mode === 'branch-date' ||
                    snapshot.mode === 'date-only') &&
                  !snapshot.read[index]
                return (
                  <g key={granule.id}>
                    <rect
                      x={x}
                      y={88}
                      width={190}
                      height={50}
                      rx={7}
                      strokeWidth={1.2}
                      className={boxClass(skipped ? 'muted' : 'active')}
                    />
                    <text
                      x={x + 12}
                      y={108}
                      fontSize={9}
                      fontWeight={700}
                      className="fill-slate-900 font-mono dark:fill-slate-100"
                    >
                      {granule.id}
                    </text>
                    <text
                      x={x + 12}
                      y={126}
                      fontSize={8.5}
                      className="fill-slate-600 font-mono dark:fill-slate-300"
                    >
                      branch {granule.minBranch}..{granule.maxBranch}
                    </text>
                    <text
                      x={x + 12}
                      y={140}
                      fontSize={8}
                      className="fill-slate-500 font-mono dark:fill-slate-400"
                    >
                      tx_date {granule.minDate}..{granule.maxDate}
                    </text>
                    <path
                      d={`M${x + 95} 142 L${x + 95} 174`}
                      fill="none"
                      strokeDasharray="4 3"
                      strokeWidth={1.5}
                      className={edgeClass(!skipped)}
                    />
                  </g>
                )
              })}

              {GRANULES.map((granule, granuleIndex) => {
                const x = 32 + granuleIndex * 212
                const mark = granuleMark(snapshot, granuleIndex)
                return (
                  <g key={granule.id}>
                    <rect
                      x={x}
                      y={178}
                      width={190}
                      height={164}
                      rx={8}
                      strokeWidth={1.3}
                      className={boxClass(mark)}
                    />
                    <text
                      x={x + 12}
                      y={198}
                      fontSize={9}
                      fontWeight={700}
                      className="fill-slate-900 font-mono dark:fill-slate-100"
                    >
                      {granule.id} · 4 rows
                    </text>
                    {granule.rows.map((row, rowIndex) => {
                      const rowY = 206 + rowIndex * 32
                      const isMatch =
                        (snapshot.mode === 'branch-only' && row.branch === 'central') ||
                        (snapshot.mode === 'branch-date' &&
                          row.branch === 'central' &&
                          row.date === '11-03') ||
                        (snapshot.mode === 'date-only' && row.date === '11-03')
                      const rowBoxMark: Mark = rowMark(snapshot, granuleIndex)
                      const finalMark: Mark =
                        snapshot.mode !== 'index' && isMatch && mark === 'active'
                          ? 'ok'
                          : rowBoxMark === 'muted' && mark === 'muted'
                            ? 'muted'
                            : 'idle'
                      return (
                        <g key={row.id}>
                          <rect
                            x={x + 8}
                            y={rowY}
                            width={174}
                            height={28}
                            rx={4}
                            strokeWidth={0.9}
                            className={boxClass(finalMark)}
                          />
                          <text
                            x={x + 16}
                            y={rowY + 18}
                            fontSize={8}
                            className="fill-slate-700 font-mono dark:fill-slate-200"
                          >
                            {`#${row.id} ${row.branch} ${row.date}`}
                          </text>
                          <text
                            x={x + 174}
                            y={rowY + 18}
                            textAnchor="end"
                            fontSize={8}
                            className="fill-slate-500 font-mono dark:fill-slate-400"
                          >
                            {row.type}
                          </text>
                        </g>
                      )
                    })}
                  </g>
                )
              })}
            </>
          )}
        </>
      ) : null}
    </ExplainerFrame>
  )
}
