import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'empty'
  | 'insert'
  | 'files'
  | 'second'
  | 'query'
  | 'merge-read'
  | 'merge-write'
  | 'steady'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول تراکنش‌های بانک آرین با <Ltr>MergeTree</Ltr> و{' '}
        <Ltr>ORDER BY (branch, date, tx_type)</Ltr> ساخته شده و تازه است. تا وقتی
        هیچ درجی انجام نشود، روی دیسک هیچ <Ltr>part</Ltr>ی وجود ندارد؛ جدول فقط
        یک تعریف و چند پوشهٔ خالی است.
      </>
    ),
    mode: 'empty',
  },
  {
    caption: (
      <>
        اولین درج دسته‌ای با ۱۰۰۰ ردیف می‌رسد. سرور داده را در حافظه به بلوک‌های
        ستونی تبدیل می‌کند و یک ساختار مستقل روی دیسک می‌سازد:{' '}
        <Ltr>part_1_1_0</Ltr>. همین یک <Ltr>INSERT</Ltr> کل جدول را بازنویسی
        نمی‌کند؛ فقط یک <Ltr>part</Ltr> تازه اضافه می‌شود.
      </>
    ),
    mode: 'insert',
  },
  {
    caption: (
      <>
        هر <Ltr>part</Ltr> یک جدول کوچک و کامل است: برای هر ستون یک فایل جدا،
        داده مرتب‌شده بر اساس <Ltr>ORDER BY</Ltr> و یک فایل ایندکس کوچک که برای
        هر گرنول کمترین و بیشترین مقدار کلید را می‌دهد. پس <Ltr>part</Ltr> به‌تنهایی
        قابل خواندن است.
      </>
    ),
    mode: 'files',
  },
  {
    caption: (
      <>
        درج دوم با ۲۵۰۰ ردیف، <Ltr>part_2_2_0</Ltr> را می‌سازد. <Ltr>part</Ltr>{' '}
        اول دست‌نخورده روی دیسک مانده و هیچ ایندکس سراسری‌ای هم لازم نیست به‌روز
        شود. همین سادگی است که درج دسته‌ای را در <Ltr>ClickHouse</Ltr> ارزان
        می‌کند.
      </>
    ),
    mode: 'second',
  },
  {
    caption: (
      <>
        کوئری حالا هر دو <Ltr>part</Ltr> فعال را کنار هم می‌خواند. هزینهٔ این کار
        این است که بخش‌ها با هم مرتب نیستند: دادهٔ یک بازهٔ زمانی می‌تواند در چند
        <Ltr>part</Ltr> پراکنده باشد و تا وقتی <Ltr>merge</Ltr> نرسیده، کوئری باید
        همه را ببیند.
      </>
    ),
    mode: 'query',
  },
  {
    caption: (
      <>
        حلقهٔ پس‌زمینه <Ltr>merge</Ltr> دو <Ltr>part</Ltr> همسایه را انتخاب می‌کند،
        هر دو را می‌خواند و بر اساس کلید مرتب‌سازی دوباره می‌چیند. در این لحظه
        بخش‌های قدیمی هنوز فعال‌اند تا خواننده‌هایی که از قبل شروع کرده‌اند غافلگیر
        نشوند.
      </>
    ),
    mode: 'merge-read',
  },
  {
    caption: (
      <>
        خروجی <Ltr>part_1_2_1</Ltr> با ۳۵۰۰ ردیف نوشته می‌شود. بعد بخش‌های قدیمی
        غیرفعال و در نهایت از دیسک پاک می‌شوند. تعداد بخش‌های فعال از دو به یک
        رسید؛ هر <Ltr>merge</Ltr> از نوع <Ltr>k→1</Ltr> تعداد فعال را{' '}
        <Ltr>k−1</Ltr> تا کم می‌کند.
      </>
    ),
    mode: 'merge-write',
  },
  {
    caption: (
      <>
        سیستم به سمت تعداد کم بخش‌های بزرگ می‌رود، اما هرگز به یک <Ltr>part</Ltr>{' '}
        واحد نمی‌رسد؛ ادغام کل جدول در هر بار خودش گران است. در حالت پایدار چند بخش
        با اندازه‌های مختلف می‌بینید که مرتباً ادغام و جایگزین می‌شوند. زمان این
        mergeها قطعی نیست؛ پس صحت گزارش را به انجام‌شدنشان گره نزنید.
      </>
    ),
    mode: 'steady',
  },
]

interface PartCard {
  name: string
  rows: string
  mark: Mark
  x: number
  y: number
  width?: number
  height?: number
}

function PartBox({ name, rows, mark, x, y, width = 250, height = 92 }: PartCard) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={x + width / 2}
        y={y + 32}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        className={
          mark === 'muted'
            ? 'fill-slate-400 font-mono dark:fill-slate-500'
            : 'fill-slate-900 font-mono dark:fill-slate-100'
        }
      >
        {name}
      </text>
      <text
        x={x + width / 2}
        y={y + 56}
        textAnchor="middle"
        fontSize={9}
        className={
          mark === 'muted'
            ? 'fill-slate-400 font-mono dark:fill-slate-500'
            : 'fill-slate-700 font-mono dark:fill-slate-200'
        }
      >
        {rows}
      </text>
      <text
        x={x + width / 2}
        y={y + 76}
        textAnchor="middle"
        fontSize={8}
        className={
          mark === 'bad'
            ? 'fill-rose-700 dark:fill-rose-300'
            : mark === 'ok'
              ? 'fill-emerald-700 dark:fill-emerald-300'
              : mark === 'warn'
                ? 'fill-amber-700 dark:fill-amber-300'
                : 'fill-slate-500 dark:fill-slate-400'
        }
      >
        {mark === 'bad'
          ? 'inactive — حذف از دید فعال'
          : mark === 'warn'
            ? 'در حال merge'
            : mark === 'active'
              ? 'active — تازه ساخته شد'
              : mark === 'ok'
                ? 'active'
                : 'active'}
      </text>
    </g>
  )
}

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={36}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

const COLUMN_FILES = [
  'branch.bin',
  'date.bin',
  'tx_type.bin',
  'amount.bin',
  'created_at.bin',
  'primary.idx',
]

export function Clickhouse2MergeTreeExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="وقتی INSERT می‌رسد، روی دیسک چه ساخته می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ساخت part از درج دسته‌ای، ساختار فایل‌های ستونی داخل part، خواندن چند part با هم و ادغام پس‌زمینه"
      viewBox="0 0 680 370"
      minWidth={630}
      context={
        <span>
          ENGINE = MergeTree · ORDER BY (branch, date, tx_type) · PARTITION BY
          toYYYYMM(date)
        </span>
      }
      footnote="نام و تعداد partها نمونه است؛ ClickHouse نام را از شمارهٔ بلوک‌ها و سطح merge می‌سازد و زمان merge را تضمین نمی‌کند."
    >
      {snapshot.mode === 'empty' ? (
        <>
          <Title>/var/lib/clickhouse/.../tx/2025-01/ — پوشهٔ پارتیشن</Title>
          <rect
            x={110}
            y={92}
            width={460}
            height={138}
            rx={10}
            strokeWidth={1.4}
            strokeDasharray="7 5"
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={150}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هنوز هیچ partی نیست
          </text>
          <text
            x={340}
            y={178}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            جدول خالی است؛ اولین INSERT ساختار روی دیسک را می‌سازد.
          </text>
          <text
            x={340}
            y={286}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            active parts = 0
          </text>
        </>
      ) : null}

      {snapshot.mode === 'insert' ? (
        <>
          <Title>حافظه → بلوک ستونی → یک part روی دیسک</Title>
          <rect
            x={30}
            y={88}
            width={170}
            height={106}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={115}
            y={116}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            INSERT 1000 rows
          </text>
          <text
            x={115}
            y={142}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            بلوک‌های ستونی در حافظه
          </text>
          <text
            x={115}
            y={166}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            branch / date / type / ...
          </text>
          <path
            d="M204 141 L252 141"
            fill="none"
            strokeWidth={2}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <polygon points="252,135 264,141 252,147" className="fill-primary-500 dark:fill-primary-400" />
          <PartBox
            name="part_1_1_0"
            rows="1000 rows · 1 granule"
            mark="ok"
            x={278}
            y={86}
            width={248}
            height={110}
          />
          <text
            x={340}
            y={280}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            درج فقط یک part تازه می‌سازد؛ هیچ صفحه‌ای بازنویسی نمی‌شود.
          </text>
          <text
            x={340}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            active parts = 1
          </text>
        </>
      ) : null}

      {snapshot.mode === 'files' ? (
        <>
          <Title>part_1_1_0/ — هر ستون یک فایل جدا و مرتب‌شده</Title>
          <rect
            x={30}
            y={56}
            width={620}
            height={270}
            rx={10}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          {COLUMN_FILES.map((file, index) => {
            const col = index % 3
            const row = Math.floor(index / 3)
            const x = 54 + col * 196
            const y = 78 + row * 78
            const isIndex = file === 'primary.idx'
            return (
              <g key={file}>
                <rect
                  x={x}
                  y={y}
                  width={172}
                  height={56}
                  rx={7}
                  strokeWidth={1.2}
                  className={boxClass(isIndex ? 'ok' : 'idle')}
                />
                <text
                  x={x + 86}
                  y={y + 24}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {file}
                </text>
                <text
                  x={x + 86}
                  y={y + 42}
                  textAnchor="middle"
                  fontSize={7.8}
                  className={
                    isIndex
                      ? 'fill-emerald-700 dark:fill-emerald-300'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }
                >
                  {isIndex ? 'min/max هر گرنول' : 'column data · sorted'}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            یک part به‌تنهایی یک جدول کوچک و قابل خواندن است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'second' ? (
        <>
          <Title>درج دوم: یک part تازه، بدون بازنویسی part قبلی</Title>
          <PartBox
            name="part_1_1_0"
            rows="1000 rows · دست‌نخورده"
            mark="ok"
            x={54}
            y={92}
            width={270}
            height={112}
          />
          <PartBox
            name="part_2_2_0"
            rows="2500 rows · تازه"
            mark="active"
            x={356}
            y={92}
            width={270}
            height={112}
          />
          <text
            x={340}
            y={252}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            INSERT فقط append است: یک part جدید کنار partهای قبلی می‌نشیند.
          </text>
          <text
            x={340}
            y={286}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            active parts = 2
          </text>
        </>
      ) : null}

      {snapshot.mode === 'query' ? (
        <>
          <rect
            x={130}
            y={28}
            width={420}
            height={44}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={55}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            SELECT ... FROM tx WHERE branch = 1
          </text>
          <path
            d="M250 76 L180 138"
            fill="none"
            strokeWidth={1.7}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <path
            d="M430 76 L500 138"
            fill="none"
            strokeWidth={1.7}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <PartBox
            name="part_1_1_0"
            rows="1000 rows"
            mark="ok"
            x={40}
            y={142}
            width={280}
            height={96}
          />
          <PartBox
            name="part_2_2_0"
            rows="2500 rows"
            mark="ok"
            x={360}
            y={142}
            width={280}
            height={96}
          />
          <text
            x={340}
            y={282}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            کوئری هر دو part فعال را می‌خواند و نتیجه را کنار هم می‌گذارد.
          </text>
          <text
            x={340}
            y={316}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هیچ ایندکس سراسری‌ای برای به‌روزرسانی وجود ندارد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merge-read' ? (
        <>
          <Title>حلقهٔ پس‌زمینه دو part همسایه را برای merge انتخاب کرد</Title>
          <PartBox
            name="part_1_1_0"
            rows="1000 rows"
            mark="warn"
            x={50}
            y={78}
            width={250}
            height={94}
          />
          <PartBox
            name="part_2_2_0"
            rows="2500 rows"
            mark="warn"
            x={380}
            y={78}
            width={250}
            height={94}
          />
          <path
            d="M175 172 C175 220, 310 204, 330 242"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <path
            d="M505 172 C505 220, 370 204, 350 242"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <rect
            x={210}
            y={244}
            width={260}
            height={72}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={272}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            merge: می‌خواند و دوباره مرتب می‌کند
          </text>
          <text
            x={340}
            y={296}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            ORDER BY (branch, date, tx_type)
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merge-write' ? (
        <>
          <Title>نتیجهٔ merge: یک part بزرگ‌تر و کنار رفتن دو part قدیمی</Title>
          <PartBox
            name="part_1_1_0"
            rows="1000 rows"
            mark="bad"
            x={42}
            y={72}
            width={270}
            height={88}
          />
          <PartBox
            name="part_2_2_0"
            rows="2500 rows"
            mark="bad"
            x={368}
            y={72}
            width={270}
            height={88}
          />
          <path
            d="M340 164 L340 194"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <PartBox
            name="part_1_2_1"
            rows="3500 rows · مرتب و آمادهٔ خواندن"
            mark="ok"
            x={190}
            y={198}
            width={300}
            height={100}
          />
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            بخش‌های قدیمی بعد از پایان خواننده‌های در جریان غیرفعال و حذف می‌شوند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'steady' ? (
        <>
          <Title>حالت پایدار: چند بخش بزرگ، نه یک part واحد</Title>
          <PartBox
            name="part_1_4_2"
            rows="12,000 rows"
            mark="ok"
            x={32}
            y={80}
            width={192}
            height={102}
          />
          <PartBox
            name="part_3_3_0"
            rows="5,000 rows"
            mark="ok"
            x={244}
            y={80}
            width={192}
            height={102}
          />
          <PartBox
            name="part_4_4_0"
            rows="2,000 rows"
            mark="ok"
            x={456}
            y={80}
            width={192}
            height={102}
          />
          <path
            d="M128 190 C128 220, 300 210, 320 230"
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            className={edgeClass(false)}
          />
          <path
            d="M340 190 L340 230"
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            className={edgeClass(false)}
          />
          <path
            d="M552 190 C552 220, 380 210, 360 230"
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="5 3"
            className={edgeClass(false)}
          />
          <rect
            x={190}
            y={232}
            width={300}
            height={64}
            rx={9}
            strokeWidth={1.3}
            strokeDasharray="6 4"
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={258}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            سیاست merge مرز دارد؛ ادغام کل جدول گران است
          </text>
          <text
            x={340}
            y={282}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            تعداد کم بخش بزرگ، نه یک بخش
          </text>
          <text
            x={340}
            y={332}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر merge از نوع k→1 تعداد بخش‌های فعال را k−1 تا کم می‌کند.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
