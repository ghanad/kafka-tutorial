import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'
import { toPersianDigits } from '../../utils/persianDigits'

interface Snapshot {
  caption: ReactNode
  granuleSize: number
  candidateStart: number | null
  readRows: number
  extraRows: number | null
  readNote: string
}

const TOTAL_ROWS = 64
const TARGET = 26
const GRID_COLS = 8
const CELL_W = 26
const CELL_H = 20
const CELL_STRIDE_X = 28
const CELL_STRIDE_Y = 23
const GRID_X = 30
const GRID_Y = 64
const READ_BAR_W = 344

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ۶۴ ردیف بر اساس کلید ۱ تا ۶۴ مرتب‌اند. ایندکس اولیه فقط اولین کلید هر گروه ۸
        ردیفی را نگه می‌دارد: نشانه‌های{' '}
        <Ltr>1, 9, 17, 25, 33, 41, 49, 57</Ltr>، یعنی ۸ ورودی برای ۶۴ ردیف.
      </>
    ),
    granuleSize: 8,
    candidateStart: null,
    readRows: 0,
    extraRows: null,
    readNote: 'هنوز جست‌وجویی شروع نشده؛ فقط نشانه‌های ایندکس را داریم.',
  },
  {
    caption: (
      <>
        دنبال کلید ۲۶ هستیم. جست‌وجوی دودویی روی نشانه‌ها می‌بیند که ۲۶ از ۲۵ بزرگ‌تر
        و از ۳۳ کوچک‌تر است؛ پس فقط گروه <Ltr>25..32</Ltr> کاندید است و ۷ گروه دیگر،
        یعنی ۵۶ ردیف، کنار گذاشته می‌شوند.
      </>
    ),
    granuleSize: 8,
    candidateStart: 25,
    readRows: 0,
    extraRows: null,
    readNote: 'فقط یک گروه کاندید است؛ هفت گروه دیگر کنار گذاشته شده‌اند.',
  },
  {
    caption: (
      <>
        حالا همان ۸ ردیف گروه <Ltr>25..32</Ltr> خوانده می‌شود. ردیف ۲۶ جواب است، اما
        ایندکس آدرس دقیقش را نداده بود؛ شرط واقعی روی ۷ ردیف اضافی هم اجرا می‌شود.
      </>
    ),
    granuleSize: 8,
    candidateStart: 25,
    readRows: 8,
    extraRows: 7,
    readNote: '۸ ردیف خوانده شد؛ پاسخ در ۲۶ بود و ۷ ردیف اضافی هم بررسی شد.',
  },
  {
    caption: (
      <>
        اگر اندازه گروه را به ۴ ردیف کوچک‌تر کنیم، نشانه‌ها به ۱۶ ورودی می‌رسند: ۱، ۵،
        ۹، …، ۶۱. کلید ۲۶ در گروه <Ltr>25..28</Ltr> است و فقط ۳ ردیف اضافی بررسی
        می‌شود، اما ایندکس دو برابر شد.
      </>
    ),
    granuleSize: 4,
    candidateStart: 25,
    readRows: 4,
    extraRows: 3,
    readNote: '۴ ردیف خوانده شد؛ پاسخ در ۲۶ بود و ۳ ردیف اضافی هم بررسی شد.',
  },
  {
    caption: (
      <>
        اگر اندازه گروه را به ۱۶ ردیف بزرگ‌تر کنیم، نشانه‌ها به ۴ ورودی کم می‌شوند: ۱،
        ۱۷، ۳۳ و ۴۹. کلید ۲۶ در گروه <Ltr>17..32</Ltr> است و باید ۱۵ ردیف اضافی بررسی
        شود؛ ایندکس کوچک‌تر است اما دقت کمتر.
      </>
    ),
    granuleSize: 16,
    candidateStart: 17,
    readRows: 16,
    extraRows: 15,
    readNote: '۱۶ ردیف خوانده شد؛ پاسخ در ۲۶ بود و ۱۵ ردیف اضافی هم بررسی شد.',
  },
  {
    caption: (
      <>
        قاعده کلی: مقدار پیش‌فرض <Ltr>index_granularity = 8192</Ltr> ردیف است و
        محدودیت بایتی هم می‌تواند گروه‌ها را کوچک‌تر کند؛ این عدد اندازه ثابت هر بار
        خواندن دیسک نیست. گروه ریزتر ردیف اضافی کمتری می‌دهد ولی نشانه‌های بیشتری
        لازم دارد.
      </>
    ),
    granuleSize: 8,
    candidateStart: 25,
    readRows: 8,
    extraRows: 7,
    readNote: '۸ ردیف خوانده شد؛ پاسخ در ۲۶ بود و ۷ ردیف اضافی هم بررسی شد.',
  },
]

function granuleMarks(snapshot: Snapshot): number[] {
  const count = TOTAL_ROWS / snapshot.granuleSize
  return Array.from({ length: count }, (_, index) => 1 + index * snapshot.granuleSize)
}

function cellMark(key: number, snapshot: Snapshot): Mark {
  const { candidateStart, granuleSize } = snapshot
  if (candidateStart === null) {
    return (key - 1) % granuleSize === 0 ? 'ok' : 'idle'
  }
  if (key === TARGET) return 'warn'
  if (key >= candidateStart && key < candidateStart + granuleSize) return 'active'
  return 'muted'
}

function markChipMark(markValue: number, snapshot: Snapshot): Mark {
  const { candidateStart, granuleSize } = snapshot
  if (candidateStart === null) return 'ok'
  if (markValue === candidateStart) return 'active'
  if (markValue === candidateStart + granuleSize) return 'ok'
  return 'muted'
}

function cellTextClass(mark: Mark): string {
  switch (mark) {
    case 'warn':
      return 'fill-amber-800 font-bold font-mono dark:fill-amber-200'
    case 'active':
      return 'fill-primary-700 font-mono dark:fill-primary-200'
    case 'ok':
      return 'fill-emerald-700 font-mono dark:fill-emerald-300'
    case 'muted':
      return 'fill-slate-400 font-mono dark:fill-slate-500'
    default:
      return 'fill-slate-600 font-mono dark:fill-slate-300'
  }
}

function extraRowsTextClass(extraRows: number | null): string {
  if (extraRows !== null && extraRows <= 3) {
    return 'fill-emerald-600 font-mono dark:fill-emerald-400'
  }
  if (extraRows !== null && extraRows >= 15) {
    return 'fill-amber-600 font-mono dark:fill-amber-400'
  }
  return 'fill-slate-800 font-mono dark:fill-slate-100'
}

export function ClickhouseGranulesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const marks = granuleMarks(snapshot)
  const candidateRange =
    snapshot.candidateStart === null
      ? null
      : [snapshot.candidateStart, snapshot.candidateStart + snapshot.granuleSize - 1]

  return (
    <ExplainerFrame
      title="چرا ایندکس آدرس هر درخواست را ندارد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="۶۴ ردیف مرتب در شبکه ۸×۸ با گروه‌بندی، نشانه‌های ایندکس و شمارش ردیف‌های اضافی"
      viewBox="0 0 680 325"
      minWidth={620}
      context={
        <span>
          64 sorted rows (keys 1..64) · target key 26 · sparse index: first key of each
          granule
        </span>
      }
      footnote="در این مدل ۶۴ ردیف و گروه‌های کوچک برای دیدن روی صفحه به کار رفته‌اند؛ مقدار رایج index_granularity در ClickHouse برابر 8192 ردیف است."
    >
      <text
        x={30}
        y={34}
        fontSize={10.5}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        sorted keys 1..64 · target key 26 · granule = {snapshot.granuleSize} rows
      </text>

      {Array.from({ length: TOTAL_ROWS }, (_, index) => {
        const key = index + 1
        const row = Math.floor(index / GRID_COLS)
        const col = index % GRID_COLS
        const x = GRID_X + col * CELL_STRIDE_X
        const y = GRID_Y + row * CELL_STRIDE_Y
        const mark = cellMark(key, snapshot)
        return (
          <g key={key}>
            <rect
              x={x}
              y={y}
              width={CELL_W}
              height={CELL_H}
              rx={4}
              strokeWidth={1}
              className={boxClass(mark)}
            />
            <text
              x={x + CELL_W / 2}
              y={y + 13.5}
              textAnchor="middle"
              fontSize={9}
              className={cellTextClass(mark)}
            >
              {key}
            </text>
          </g>
        )
      })}

      <rect
        x={274}
        y={52}
        width={196}
        height={152}
        rx={10}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />
      <text
        x={286}
        y={74}
        fontSize={11}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        فهرست نشانه‌ها
      </text>
      <text
        x={458}
        y={74}
        textAnchor="end"
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        {marks.length} marks
      </text>
      {marks.map((markValue, index) => {
        const chipX = 282 + (index % 4) * 45
        const chipY = 88 + Math.floor(index / 4) * 24
        const mark = markChipMark(markValue, snapshot)
        const faded = mark === 'muted'
        return (
          <g key={markValue}>
            <rect
              x={chipX}
              y={chipY}
              width={40}
              height={18}
              rx={4}
              strokeWidth={1}
              className={boxClass(mark)}
            />
            <text
              x={chipX + 20}
              y={chipY + 12.5}
              textAnchor="middle"
              fontSize={9.5}
              className={
                faded
                  ? 'fill-slate-400 font-mono dark:fill-slate-500'
                  : 'fill-slate-800 font-mono dark:fill-slate-100'
              }
            >
              {markValue}
            </text>
          </g>
        )
      })}

      <rect
        x={482}
        y={52}
        width={168}
        height={152}
        rx={10}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />
      <text
        x={494}
        y={74}
        fontSize={11}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        نتیجه جست‌وجو
      </text>

      <text
        x={494}
        y={104}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        کلید هدف
      </text>
      <text
        x={636}
        y={104}
        textAnchor="end"
        fontSize={10.5}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {TARGET}
      </text>

      <text
        x={494}
        y={128}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        گروه کاندید
      </text>
      <text
        x={636}
        y={128}
        textAnchor="end"
        fontSize={10.5}
        fontWeight={700}
        className={
          candidateRange === null
            ? 'fill-slate-400 font-mono dark:fill-slate-500'
            : 'fill-primary-600 font-mono dark:fill-primary-400'
        }
      >
        {candidateRange === null ? '—' : `${candidateRange[0]}..${candidateRange[1]}`}
      </text>

      <text
        x={494}
        y={152}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        تعداد نشانه‌ها
      </text>
      <text
        x={636}
        y={152}
        textAnchor="end"
        fontSize={10.5}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {marks.length}
      </text>

      <text
        x={494}
        y={176}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        ردیف‌های اضافی
      </text>
      <text
        x={636}
        y={176}
        textAnchor="end"
        fontSize={10.5}
        fontWeight={700}
        className={extraRowsTextClass(snapshot.extraRows)}
      >
        {snapshot.extraRows === null ? '—' : snapshot.extraRows}
      </text>

      <rect
        x={274}
        y={220}
        width={376}
        height={92}
        rx={10}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />
      <text
        x={290}
        y={244}
        fontSize={10.5}
        className="fill-slate-600 dark:fill-slate-300"
      >
        {toPersianDigits(snapshot.readRows)} ردیف خوانده‌شده از ۶۴
      </text>
      <text
        x={634}
        y={244}
        textAnchor="end"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {snapshot.readRows} / 64
      </text>
      <rect
        x={290}
        y={254}
        width={READ_BAR_W}
        height={14}
        rx={7}
        className="fill-slate-200 dark:fill-slate-800"
      />
      <rect
        x={290}
        y={254}
        width={(READ_BAR_W * snapshot.readRows) / TOTAL_ROWS}
        height={14}
        rx={7}
        className="fill-primary-500 transition-[width] duration-500 motion-reduce:transition-none dark:fill-primary-400"
      />
      <text
        x={290}
        y={292}
        fontSize={9.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {snapshot.readNote}
      </text>
    </ExplainerFrame>
  )
}
