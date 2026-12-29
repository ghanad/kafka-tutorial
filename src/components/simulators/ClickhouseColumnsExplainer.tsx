import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type ColumnKey = 'duration' | 'code' | 'id' | 'message'

interface ColumnSpec {
  key: ColumnKey
  name: string
  bytes: number
  width: number
  samples: string[]
}

interface Snapshot {
  caption: ReactNode
  selected: ColumnKey[]
  readMb: number
}

const TOTAL_MB = 422
const TABLE_X = 30
const HEADER_Y = 48
const HEADER_H = 40
const ROW_START_Y = 96
const ROW_H = 28
const ROW_STRIDE = 34
const ROW_COUNT = 5

const COLUMNS: ColumnSpec[] = [
  {
    key: 'duration',
    name: 'duration_ms',
    bytes: 4,
    width: 72,
    samples: ['142', '87', '1203', '65', '310'],
  },
  {
    key: 'code',
    name: 'code',
    bytes: 2,
    width: 64,
    samples: ['200', '404', '500', '200', '201'],
  },
  {
    key: 'id',
    name: 'id',
    bytes: 16,
    width: 114,
    samples: ['a91f3c', '7b22e0', '0d4e91', 'c30b77', '5fa108'],
  },
  {
    key: 'message',
    name: 'message',
    bytes: 400,
    width: 152,
    samples: [
      'GET /api/orders/4211',
      'POST /checkout',
      'GET /api/users/me',
      'POST /pay',
      'GET /health',
    ],
  },
]

const COLUMN_X: Record<ColumnKey, number> = COLUMNS.reduce(
  (acc, column, index) => {
    const previous = COLUMNS.slice(0, index)
    acc[column.key] = TABLE_X + previous.reduce((sum, item) => sum + item.width + 4, 0)
    return acc
  },
  {} as Record<ColumnKey, number>,
)

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول ۱٬۰۰۰٬۰۰۰ ردیف دارد و هر ردیف چهار ستون است: <Ltr>duration_ms</Ltr> با
        ۴ بایت، <Ltr>code</Ltr> با ۲ بایت، <Ltr>id</Ltr> با ۱۶ بایت و{' '}
        <Ltr>message</Ltr> با ۴۰۰ بایت؛ روی‌هم <Ltr>422 B</Ltr>. اگر کل ردیف خوانده
        شود، اسکن کامل <Ltr>422 MB</Ltr> حجم منطقی دارد.
      </>
    ),
    selected: ['duration', 'code', 'id', 'message'],
    readMb: 422,
  },
  {
    caption: (
      <>
        پرسش فقط به <Ltr>duration_ms</Ltr> نیاز دارد:{' '}
        <Ltr>4 B × 1,000,000 = 4 MB</Ltr>. چون ستون‌های دیگر کنار گذاشته شده‌اند،
        حدود ۹۹٪ کمتر از ۴۲۲ مگابایت خوانده می‌شود.
      </>
    ),
    selected: ['duration'],
    readMb: 4,
  },
  {
    caption: (
      <>
        حالا <Ltr>code</Ltr> هم به پرسش اضافه شده است:{' '}
        <Ltr>4 + 2 = 6 B</Ltr> برای هر ردیف، یعنی <Ltr>6 MB</Ltr>. هنوز ۹۸٫۶٪
        کمتر از اسکن کامل است.
      </>
    ),
    selected: ['duration', 'code'],
    readMb: 6,
  },
  {
    caption: (
      <>
        با افزودن <Ltr>id</Ltr>، هر ردیف{' '}
        <Ltr>4 + 2 + 16 = 22 B</Ltr> می‌شود و حجم خوانده‌شده به{' '}
        <Ltr>22 MB</Ltr> می‌رسد؛ همچنان حدود ۹۵٪ کمتر از ۴۲۲ مگابایت.
      </>
    ),
    selected: ['duration', 'code', 'id'],
    readMb: 22,
  },
  {
    caption: (
      <>
        حالا <Ltr>message</Ltr> را هم عمداً خواسته‌ایم: ۴۰۰ بایت به هر ردیف برمی‌گردد
        و مجموع به <Ltr>422 B</Ltr> و <Ltr>422 MB</Ltr> می‌رسد. هیچ صرفه‌ای نمانده
        (۰٪)، چون سنگین‌ترین ستون را خودمان به <Ltr>SELECT</Ltr> اضافه کردیم.
      </>
    ),
    selected: ['duration', 'code', 'id', 'message'],
    readMb: 422,
  },
  {
    caption: (
      <>
        قاعده کلی: در <Ltr>SELECT</Ltr> فقط ستون‌هایی را بیاورید که گزارش واقعاً لازم
        دارد؛ همین جدول با <Ltr>duration_ms</Ltr> از ۴۲۲ به ۴ مگابایت می‌رسد. این
        اعداد حجم منطقی اسکن‌اند و کش، فشرده‌سازی و ایندکس پوششی در این مدل حسابی
        ندارند.
      </>
    ),
    selected: ['duration'],
    readMb: 4,
  },
]

function columnMark(key: ColumnKey, snapshot: Snapshot): Mark {
  if (!snapshot.selected.includes(key)) return 'muted'
  return snapshot.readMb >= TOTAL_MB ? 'warn' : 'active'
}

function formatSaved(readMb: number): string {
  if (readMb >= TOTAL_MB) return '0%'
  return `${(((TOTAL_MB - readMb) / TOTAL_MB) * 100).toFixed(1)}%`
}

export function ClickhouseColumnsExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const isHeavy = snapshot.readMb >= TOTAL_MB
  const readBarWidth = (150 * snapshot.readMb) / TOTAL_MB

  return (
    <ExplainerFrame
      title="اگر فقط مدت درخواست را می‌خواهیم، چرا خواندن کل ردیف گران است؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جدول یک میلیون ردیفی با چهار ستون و نوار حجم خوانده‌شده در هر گام"
      viewBox="0 0 680 310"
      minWidth={620}
      context={
        <span>
          table: 1,000,000 rows · duration_ms 4 B · code 2 B · id 16 B · message 400
          B
        </span>
      }
      footnote="حجم خوانده‌شده، حجم منطقی اسکن است؛ کش، فشرده‌سازی و ایندکس پوششی در این مدل نیستند."
    >
      <text
        x={30}
        y={30}
        fontSize={11}
        className="fill-slate-500 dark:fill-slate-400"
      >
        ستون‌های رنگی خوانده می‌شوند و بقیه کنار گذاشته می‌شوند.
      </text>

      {COLUMNS.map((column) => {
        const mark = columnMark(column.key, snapshot)
        const x = COLUMN_X[column.key]
        const faded = mark === 'muted'
        return (
          <g key={column.key}>
            <rect
              x={x}
              y={HEADER_Y}
              width={column.width}
              height={HEADER_H}
              rx={6}
              strokeWidth={1.3}
              className={boxClass(mark)}
            />
            <text
              x={x + column.width / 2}
              y={HEADER_Y + 16}
              textAnchor="middle"
              fontSize={9}
              fontWeight={700}
              className={
                faded
                  ? 'fill-slate-400 font-mono dark:fill-slate-500'
                  : 'fill-slate-800 font-mono dark:fill-slate-100'
              }
            >
              {column.name}
            </text>
            <text
              x={x + column.width / 2}
              y={HEADER_Y + 30}
              textAnchor="middle"
              fontSize={9}
              className={
                faded
                  ? 'fill-slate-400 font-mono dark:fill-slate-500'
                  : 'fill-slate-600 font-mono dark:fill-slate-300'
              }
            >
              {column.bytes} B
            </text>

            {column.samples.slice(0, ROW_COUNT).map((sample, rowIndex) => {
              const y = ROW_START_Y + rowIndex * ROW_STRIDE
              return (
                <g key={`${column.key}-${rowIndex}`}>
                  <rect
                    x={x}
                    y={y}
                    width={column.width}
                    height={ROW_H}
                    rx={5}
                    strokeWidth={1}
                    className={boxClass(mark)}
                  />
                  <text
                    x={x + column.width / 2}
                    y={y + 18}
                    textAnchor="middle"
                    fontSize={9}
                    className={
                      faded
                        ? 'fill-slate-400 font-mono dark:fill-slate-500'
                        : 'fill-slate-700 font-mono dark:fill-slate-200'
                    }
                  >
                    {sample}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}

      <text
        x={30}
        y={286}
        fontSize={10.5}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        422 B × 1,000,000 rows = 422 MB
      </text>

      <rect
        x={468}
        y={HEADER_Y}
        width={182}
        height={212}
        rx={10}
        strokeWidth={1.3}
        className={boxClass(isHeavy ? 'warn' : 'idle')}
      />
      <text
        x={484}
        y={74}
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        حجم خوانده‌شده
      </text>
      <text
        x={484}
        y={104}
        fontSize={24}
        fontWeight={800}
        className={
          isHeavy
            ? 'fill-amber-600 font-mono dark:fill-amber-400'
            : 'fill-primary-600 font-mono dark:fill-primary-400'
        }
      >
        {snapshot.readMb} MB
      </text>
      <text
        x={484}
        y={128}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        کاهش نسبت به کل
      </text>
      <text
        x={634}
        y={128}
        textAnchor="end"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        {formatSaved(snapshot.readMb)}
      </text>

      <text
        x={484}
        y={158}
        fontSize={10}
        className="fill-slate-600 dark:fill-slate-300"
      >
        خوانده‌شده
      </text>
      <rect
        x={484}
        y={166}
        width={150}
        height={14}
        rx={7}
        className="fill-slate-200 dark:fill-slate-800"
      />
      <rect
        x={484}
        y={166}
        width={readBarWidth}
        height={14}
        rx={7}
        className={
          isHeavy
            ? 'fill-amber-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-amber-400'
            : 'fill-primary-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-primary-400'
        }
      />

      <text
        x={484}
        y={200}
        fontSize={10}
        className="fill-slate-600 dark:fill-slate-300"
      >
        کل جدول
      </text>
      <text
        x={634}
        y={200}
        textAnchor="end"
        fontSize={9.5}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        422 MB
      </text>
      <rect
        x={484}
        y={208}
        width={150}
        height={14}
        rx={7}
        className="fill-slate-400 dark:fill-slate-500"
      />

      <text
        x={484}
        y={248}
        fontSize={9.5}
        className="fill-slate-400 font-mono dark:fill-slate-500"
      >
        row = 422 B
      </text>
    </ExplainerFrame>
  )
}
