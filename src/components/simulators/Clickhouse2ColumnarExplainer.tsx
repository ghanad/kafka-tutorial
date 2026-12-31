import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'table' | 'row-disk' | 'column-disk' | 'compressed' | 'vector' | 'point'
type Scan = 'none' | 'row-all' | 'col-two'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  scan: Scan
}

interface Row {
  id: number
  branch: string
  type: string
  amount: number
}

const ROWS: Row[] = [
  { id: 1, branch: 'central', type: 'card', amount: 120 },
  { id: 2, branch: 'west', type: 'net', amount: 90 },
  { id: 3, branch: 'central', type: 'card', amount: 450 },
  { id: 4, branch: 'east', type: 'net', amount: 80 },
  { id: 5, branch: 'west', type: 'card', amount: 210 },
  { id: 6, branch: 'central', type: 'net', amount: 300 },
  { id: 7, branch: 'east', type: 'card', amount: 160 },
  { id: 8, branch: 'central', type: 'net', amount: 75 },
]

const COLUMNS: { key: keyof Row; label: string; values: string[] }[] = [
  { key: 'id', label: 'id', values: ROWS.map((row) => String(row.id)) },
  { key: 'branch', label: 'branch', values: ROWS.map((row) => row.branch) },
  { key: 'type', label: 'type', values: ROWS.map((row) => row.type) },
  { key: 'amount', label: 'amount', values: ROWS.map((row) => String(row.amount)) },
]

const ROW_SEQUENCE = ROWS.flatMap((row) => [
  String(row.id),
  row.branch,
  row.type,
  String(row.amount),
])

const STRIP_X = 92
const CELL_W = 46
const CELL_H = 28
const STRIP_YS = [70, 114, 158, 202]
const COLUMN_KEYS: (keyof Row)[] = ['id', 'branch', 'type', 'amount']
const COMPRESSED_WIDTHS: Record<keyof Row, number> = {
  id: 250,
  branch: 70,
  type: 50,
  amount: 240,
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول چهار ستونی <Ltr>id</Ltr>، <Ltr>branch</Ltr>، <Ltr>type</Ltr> و{' '}
        <Ltr>amount</Ltr> با ۸ ردیف داریم. کوئری فقط مجموع مبلغ شعبهٔ مرکزی را
        می‌خواهد: <Ltr>sum(amount) WHERE branch = 'central'</Ltr>؛ یعنی فقط دو
        ستون از چهار ستون لازم است.
      </>
    ),
    mode: 'table',
    scan: 'none',
  },
  {
    caption: (
      <>
        در ذخیره‌سازی ردیفی، دیسک پشت سر هم می‌آید: شناسهٔ ۱، شعبهٔ ۱، نوع ۱،
        مبلغ ۱، بعد شناسهٔ ۲، شعبهٔ ۲ و همین‌طور تا آخر. هر ردیف یک واحد کامل
        است و ستون‌هایش کنار هم قرار دارند.
      </>
    ),
    mode: 'row-disk',
    scan: 'none',
  },
  {
    caption: (
      <>
        کوئری روی چیدمان ردیفی باید تمام ۳۲ خانه را بخواند و در حافظه دور بریزد
        تا به <Ltr>branch</Ltr> و <Ltr>amount</Ltr> برسد: <Ltr>32 / 32</Ltr>،
        یعنی ۱۰۰٪ داده. ستون‌های <Ltr>id</Ltr> و <Ltr>type</Ltr> هم بی‌دلیل از
        دیسک عبور می‌کنند.
      </>
    ),
    mode: 'row-disk',
    scan: 'row-all',
  },
  {
    caption: (
      <>
        در چیدمان ستونی، همهٔ شناسه‌ها پشت سر هم، بعد همهٔ شعبه‌ها، بعد همهٔ
        نوع‌ها و بعد همهٔ مبلغ‌ها قرار می‌گیرند. حالا هر ستون یک ناحیهٔ پیوسته
        از دیسک است.
      </>
    ),
    mode: 'column-disk',
    scan: 'none',
  },
  {
    caption: (
      <>
        همان کوئری فقط به ناحیهٔ <Ltr>branch</Ltr> و ناحیهٔ <Ltr>amount</Ltr> دست
        می‌زند: <Ltr>16 / 32</Ltr> خانه، یعنی نصف داده. در همین مدل ساده‌شده، روی
        جدول با ۱۰۰ ستون که گزارش آن ۳ ستون می‌خواهد، این نسبت به ۳٪ می‌رسد؛ در
        عمل خواندن در قالب بلوک انجام می‌شود و فشرده‌سازی هر ستون فرق دارد.
      </>
    ),
    mode: 'column-disk',
    scan: 'col-two',
  },
  {
    caption: (
      <>
        مزیت دوم فشرده‌سازی است. ستون <Ltr>branch</Ltr> فقط چند مقدار تکراری دارد
        و <Ltr>type</Ltr> هم همین‌طور؛ می‌شود آن‌ها را کوچک نگه داشت.{' '}
        <Ltr>amount</Ltr> الگوی تکرار کمی دارد اما اعداد مشابه کنار هم معمولاً
        بهتر فشرده می‌شوند. در چیدمان ردیفی، رشته و عدد و تاریخ در هر ردیف قاطی
        می‌شوند و الگوهای تکرار از بین می‌روند. مقدار واقعی به داده و کدک بستگی
        دارد؛ نوارها نمایشی‌اند.
      </>
    ),
    mode: 'compressed',
    scan: 'none',
  },
  {
    caption: (
      <>
        مزیت سوم پردازش برداری است. وقتی یک ستون پیوسته در حافظه است، پردازنده
        می‌تواند در هر چرخه چند مقدار را با دستورهای برداری پردازش کند. در این
        نمودار، ۸ مقدار <Ltr>amount</Ltr> در دو چرخهٔ چهارتایی جمع می‌شوند. این
        همراه خواندن فقط ستون‌های لازم و فشرده‌سازی، اسکن تحلیلی را کارآمد می‌کند؛
        عدد واقعی به حجم داده، نوع ستون‌ها و منابع سرور بستگی دارد و باید اندازه‌گیری
        شود.
      </>
    ),
    mode: 'vector',
    scan: 'none',
  },
  {
    caption: (
      <>
        هزینه را هم ببینیم: در این مدل ساده‌شده، پیدا کردن یک ردیف خاص باید از هر
        چهار ناحیه یک خانه بردارد و بعد ردیف را سرهم کند؛ برای همین این مدل برای
        خواندن و ویرایش پرتکرار تک‌ردیفی بهینه نیست. اگر کلید مرتب‌سازی روی شناسه
        باشد جست‌وجوی یک ردیف ممکن است، اما جای هستهٔ تراکنشی را نمی‌گیرد. به همین
        دلیل هم نوشتن‌ها دسته‌ای می‌آیند و مرتب‌سازی و ادغام در پس‌زمینه انجام
        می‌شود.
      </>
    ),
    mode: 'point',
    scan: 'none',
  },
]

function cellMark(
  snapshot: Snapshot,
  column: keyof Row,
  rowIndex: number,
): Mark {
  if (snapshot.mode === 'row-disk') {
    return snapshot.scan === 'row-all' ? 'warn' : 'idle'
  }
  if (snapshot.mode === 'column-disk') {
    if (snapshot.scan !== 'col-two') return 'idle'
    return column === 'branch' || column === 'amount' ? 'active' : 'muted'
  }
  if (snapshot.mode === 'vector') {
    return column === 'amount' ? 'active' : 'muted'
  }
  if (snapshot.mode === 'point') {
    return rowIndex === 2 ? 'active' : 'muted'
  }
  return 'idle'
}

export function Clickhouse2ColumnarExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const isPoint = snapshot.mode === 'point'

  return (
    <ExplainerFrame
      title="چرا خواندن ستونی فقط بخشی از داده را از دیسک می‌آورد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جدول چهار ستونی با هشت ردیف و مقایسه چیدمان ردیفی و ستونی روی دیسک همراه با فشرده‌سازی و پردازش برداری"
      viewBox="0 0 680 340"
      minWidth={630}
      context={
        <span>
          SELECT sum(amount) FROM tx WHERE branch = &apos;central&apos; · 8 rows × 4
          columns
        </span>
      }
      footnote="نمودار یک مدل ساده‌شده برای آموزش است؛ عرض نوارهای فشرده و درصدها نمونه‌اند و به داده، نوع ستون و کدک بستگی دارند."
    >
      {snapshot.mode === 'table' ? (
        <>
          <text
            x={40}
            y={48}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            جدول منطقی: ۸ ردیف در ۴ ستون
          </text>
          {COLUMNS.map((column, index) => {
            const needed = column.key === 'branch' || column.key === 'amount'
            const x = 40 + index * 88
            return (
              <g key={column.key}>
                <rect
                  x={x}
                  y={62}
                  width={84}
                  height={26}
                  rx={5}
                  strokeWidth={1.3}
                  className={boxClass(needed ? 'active' : 'idle')}
                />
                <text
                  x={x + 42}
                  y={79}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {column.label}
                </text>
                {column.values.map((value, rowIndex) => (
                  <g key={`${column.key}-${rowIndex}`}>
                    <rect
                      x={x}
                      y={88 + rowIndex * 24}
                      width={84}
                      height={24}
                      strokeWidth={0.8}
                      className={
                        needed
                          ? 'fill-primary-50/70 stroke-primary-200 dark:fill-primary-950/40 dark:stroke-primary-900'
                          : 'fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800'
                      }
                    />
                    <text
                      x={x + 42}
                      y={104 + rowIndex * 24}
                      textAnchor="middle"
                      fontSize={9}
                      className={
                        needed
                          ? 'fill-slate-800 font-mono dark:fill-slate-100'
                          : 'fill-slate-500 font-mono dark:fill-slate-400'
                      }
                    >
                      {value}
                    </text>
                  </g>
                ))}
              </g>
            )
          })}
          <text
            x={40}
            y={306}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            فقط دو ستون رنگی برای پاسخ به کوئری لازم است؛ این هنوز شکل منطقی جدول است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'row-disk' ? (
        <>
          <text
            x={44}
            y={48}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            چیدمان روی دیسک — ردیفی: ۳۲ خانه پشت سر هم
          </text>
          {ROW_SEQUENCE.map((value, index) => {
            const line = Math.floor(index / 8)
            const position = index % 8
            const x = 44 + position * CELL_W
            const y = 74 + line * 40
            const mark = snapshot.scan === 'row-all' ? 'warn' : 'idle'
            return (
              <g key={`${value}-${index}`}>
                <rect
                  x={x}
                  y={y}
                  width={CELL_W - 2}
                  height={30}
                  rx={4}
                  strokeWidth={1.1}
                  className={boxClass(mark)}
                />
                <text
                  x={x + (CELL_W - 2) / 2}
                  y={y + 19}
                  textAnchor="middle"
                  fontSize={8.5}
                  className={
                    snapshot.scan === 'row-all'
                      ? 'fill-amber-800 font-mono dark:fill-amber-200'
                      : 'fill-slate-700 font-mono dark:fill-slate-200'
                  }
                >
                  {value}
                </text>
              </g>
            )
          })}
          <text
            x={44}
            y={252}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر ردیف چهار خانه دارد و ردیف بعدی بلافاصله بعد از آن می‌آید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'column-disk' ||
      snapshot.mode === 'vector' ||
      snapshot.mode === 'point' ? (
        <>
          <text
            x={24}
            y={48}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            {snapshot.mode === 'vector'
              ? 'پردازش برداری روی ستون پیوستهٔ amount'
              : snapshot.mode === 'point'
                ? 'پیدا کردن یک ردیف خاص از روی چند ناحیه'
                : 'چیدمان روی دیسک — ستونی: چهار ناحیهٔ پیوسته'}
          </text>
          {COLUMN_KEYS.map((columnKey, columnIndex) => {
            const column = COLUMNS[columnIndex]
            const y = STRIP_YS[columnIndex]
            const stripMark: Mark =
              snapshot.mode === 'vector'
                ? columnKey === 'amount'
                  ? 'active'
                  : 'muted'
                : snapshot.mode === 'point'
                  ? 'idle'
                  : snapshot.scan === 'col-two'
                    ? columnKey === 'branch' || columnKey === 'amount'
                      ? 'active'
                      : 'muted'
                    : 'idle'
            return (
              <g key={columnKey}>
                <text
                  x={24}
                  y={y + 18}
                  fontSize={10}
                  fontWeight={700}
                  className={
                    stripMark === 'muted'
                      ? 'fill-slate-400 font-mono dark:fill-slate-500'
                      : 'fill-slate-700 font-mono dark:fill-slate-200'
                  }
                >
                  {column.label}
                </text>
                {column.values.map((value, rowIndex) => {
                  const x = STRIP_X + rowIndex * CELL_W
                  const mark = cellMark(snapshot, columnKey, rowIndex)
                  return (
                    <g key={`${columnKey}-${rowIndex}`}>
                      <rect
                        x={x}
                        y={y}
                        width={CELL_W - 2}
                        height={CELL_H}
                        rx={4}
                        strokeWidth={1.1}
                        className={boxClass(mark)}
                      />
                      <text
                        x={x + (CELL_W - 2) / 2}
                        y={y + 18}
                        textAnchor="middle"
                        fontSize={8.5}
                        className={
                          mark === 'muted'
                            ? 'fill-slate-400 font-mono dark:fill-slate-500'
                            : mark === 'active'
                              ? 'fill-slate-900 font-mono dark:fill-slate-100'
                              : 'fill-slate-700 font-mono dark:fill-slate-200'
                        }
                      >
                        {value}
                      </text>
                    </g>
                  )
                })}
              </g>
            )
          })}
          {snapshot.mode === 'vector' ? (
            <>
              {[0, 1].map((cycle) => {
                const x1 = STRIP_X + cycle * 4 * CELL_W
                const x2 = x1 + 4 * CELL_W - 2
                const y = 238
                return (
                  <g key={cycle}>
                    <path
                      d={`M${x1} ${y - 6} L${x1} ${y} L${x2} ${y} L${x2} ${y - 6}`}
                      fill="none"
                      strokeWidth={1.4}
                      className="stroke-primary-500 dark:stroke-primary-400"
                    />
                    <text
                      x={(x1 + x2) / 2}
                      y={256}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      className="fill-primary-700 font-mono dark:fill-primary-300"
                    >
                      {cycle === 0 ? 'cycle 1' : 'cycle 2'}
                    </text>
                  </g>
                )
              })}
              <text
                x={24}
                y={290}
                fontSize={9}
                className="fill-slate-500 dark:fill-slate-400"
              >
                در هر چرخه چهار مقدار هم‌جنس با هم پردازش می‌شوند.
              </text>
            </>
          ) : null}
          {snapshot.mode === 'point' ? (
            <>
              <path
                d={`M${STRIP_X + 2 * CELL_W + (CELL_W - 2) / 2} 58 L${STRIP_X + 2 * CELL_W + (CELL_W - 2) / 2} 246`}
                fill="none"
                strokeDasharray="4 3"
                strokeWidth={1.4}
                className="stroke-primary-500 dark:stroke-primary-400"
              />
              <text
                x={24}
                y={270}
                fontSize={9}
                className="fill-slate-500 dark:fill-slate-400"
              >
                یک خانه از هر ناحیه (همان ردیف سوم) خوانده می‌شود و بعد ردیف سرهم می‌شود.
              </text>
            </>
          ) : null}
        </>
      ) : null}

      {snapshot.mode === 'compressed' ? (
        <>
          <text
            x={24}
            y={48}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            حجم تقریبی هر ستون پس از فشرده‌سازی (نمونه)
          </text>
          {COLUMN_KEYS.map((columnKey, columnIndex) => {
            const column = COLUMNS[columnIndex]
            const y = STRIP_YS[columnIndex]
            const width = COMPRESSED_WIDTHS[columnKey]
            const repeated = columnKey === 'branch' || columnKey === 'type'
            return (
              <g key={columnKey}>
                <text
                  x={24}
                  y={y + 18}
                  fontSize={10}
                  fontWeight={700}
                  className="fill-slate-700 font-mono dark:fill-slate-200"
                >
                  {column.label}
                </text>
                <rect
                  x={STRIP_X}
                  y={y}
                  width={width}
                  height={CELL_H}
                  rx={5}
                  strokeWidth={1.2}
                  className={boxClass(repeated ? 'ok' : 'active')}
                />
                <text
                  x={STRIP_X + width / 2}
                  y={y + 18}
                  textAnchor="middle"
                  fontSize={8.5}
                  className="fill-slate-800 font-mono dark:fill-slate-100"
                >
                  {repeated ? 'repeated values' : columnKey === 'id' ? 'ids' : 'similar numbers'}
                </text>
              </g>
            )
          })}
          <text
            x={24}
            y={270}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ستون‌های هم‌جنس بهتر فشرده می‌شوند؛ عرض نوارها فقط جنبهٔ نمایشی دارد.
          </text>
        </>
      ) : null}

      <rect
        x={502}
        y={64}
        width={158}
        height={208}
        rx={10}
        strokeWidth={1.3}
        className={boxClass(isPoint ? 'active' : 'idle')}
      />

      {isPoint ? (
        <>
          <text
            x={581}
            y={88}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ردیف سرهم‌شده
          </text>
          {[
            'id: 3',
            'branch: central',
            'type: card',
            'amount: 450',
          ].map((line, index) => (
            <g key={line}>
              <rect
                x={518}
                y={106 + index * 34}
                width={126}
                height={26}
                rx={5}
                strokeWidth={1.1}
                className={boxClass('active')}
              />
              <text
                x={581}
                y={123 + index * 34}
                textAnchor="middle"
                fontSize={8.5}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {line}
              </text>
            </g>
          ))}
          <text
            x={581}
            y={258}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            point lookup is not optimal
          </text>
        </>
      ) : (
        (() => {
          let title = 'اسکن دیسک'
          let big = '0 / 32'
          let barPct = 0
          let barColor = 'fill-primary-500 dark:fill-primary-400'
          let note1 = 'هنوز چیزی خوانده نشده'
          let note2 = ''
          if (snapshot.mode === 'table') {
            title = 'نیاز کوئری'
            big = '2 / 4'
            barPct = 50
            note1 = 'ستون‌های branch'
            note2 = 'و amount'
          } else if (snapshot.mode === 'row-disk' && snapshot.scan === 'row-all') {
            title = 'خوانده‌شده'
            big = '32 / 32'
            barPct = 100
            barColor = 'fill-rose-500 dark:fill-rose-400'
            note1 = '۱۰۰٪ داده‌های جدول'
            note2 = 'شامل ستون‌های بی‌نیاز'
          } else if (snapshot.mode === 'column-disk' && snapshot.scan === 'col-two') {
            title = 'خوانده‌شده'
            big = '16 / 32'
            barPct = 50
            barColor = 'fill-emerald-500 dark:fill-emerald-400'
            note1 = 'فقط ۵۰٪ داده'
            note2 = 'با ۱۰۰ ستون: ۳٪'
          } else if (snapshot.mode === 'compressed') {
            title = 'حجم فشرده'
            big = '≈ 41%'
            barPct = 41
            barColor = 'fill-emerald-500 dark:fill-emerald-400'
            note1 = 'نمونهٔ نمایشی'
            note2 = 'به داده بستگی دارد'
          } else if (snapshot.mode === 'vector') {
            title = 'پردازش برداری'
            big = '2 cycles'
            barPct = 100
            barColor = 'fill-primary-500 dark:fill-primary-400'
            note1 = '۸ مقدار amount'
            note2 = '۴ مقدار در هر چرخه'
          }
          const barWidth = (126 * barPct) / 100
          return (
            <>
              <text
                x={581}
                y={88}
                textAnchor="middle"
                fontSize={10}
                fontWeight={700}
                className="fill-slate-900 dark:fill-slate-100"
              >
                {title}
              </text>
              <text
                x={581}
                y={122}
                textAnchor="middle"
                fontSize={16}
                fontWeight={700}
                className="fill-slate-900 font-mono dark:fill-slate-100"
              >
                {big}
              </text>
              <rect
                x={518}
                y={142}
                width={126}
                height={14}
                rx={7}
                className="fill-slate-200 dark:fill-slate-800"
              />
              {barWidth > 0 ? (
                <rect
                  x={518}
                  y={142}
                  width={barWidth}
                  height={14}
                  rx={7}
                  className={barColor}
                />
              ) : null}
              <text
                x={581}
                y={188}
                textAnchor="middle"
                fontSize={9}
                className="fill-slate-600 dark:fill-slate-300"
              >
                {note1}
              </text>
              {note2 ? (
                <text
                  x={581}
                  y={208}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-500 dark:fill-slate-400"
                >
                  {note2}
                </text>
              ) : null}
            </>
          )
        })()
      )}
    </ExplainerFrame>
  )
}
