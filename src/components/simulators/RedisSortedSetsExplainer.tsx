import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface RankRow {
  member: string
  score: number
  rank: number
  mark: Mark
}

interface RankSnapshot {
  kind: 'rank'
  command: string
  output: string
  outputMark: Mark
  rows: RankRow[]
  removed?: Array<{ member: string; score: number }>
  annotation?: string
  caption: ReactNode
}

interface WindowEvent {
  id: string
  t: number
  mark: Mark
  dx?: number
}

interface WindowSnapshot {
  kind: 'window'
  command: string
  output: string
  outputMark: Mark
  now: number
  showWindow: boolean
  windowStart?: number
  events: WindowEvent[]
  caption: ReactNode
}

type Snapshot = RankSnapshot | WindowSnapshot

const SNAPSHOTS: Snapshot[] = [
  {
    kind: 'rank',
    command: 'ZADD course:redis:points 80 101 95 102 70 103',
    output: '(integer) 3',
    outputMark: 'ok',
    rows: [
      { member: '102', score: 95, rank: 1, mark: 'active' },
      { member: '101', score: 80, rank: 2, mark: 'active' },
      { member: '103', score: 70, rank: 3, mark: 'active' },
    ],
    caption: (
      <>
        <Ltr>ZADD course:redis:points 80 101 95 102 70 103</Ltr> سه عضو تازه ساخت
        و خروجی <Ltr>3</Ltr> داد. هر جفت «امتیاز، عضو» جداگانه خوانده می‌شود؛
        ترتیب ورودی ۸۰، ۹۵ و ۷۰ بود، اما <Ltr>Redis</Ltr> اعضا را بر اساس امتیاز
        مرتب نگه می‌دارد.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZRANGE course:redis:points 0 -1 REV WITHSCORES',
    output: '102 95 · 101 80 · 103 70',
    outputMark: 'ok',
    rows: [
      { member: '102', score: 95, rank: 1, mark: 'ok' },
      { member: '101', score: 80, rank: 2, mark: 'ok' },
      { member: '103', score: 70, rank: 3, mark: 'ok' },
    ],
    caption: (
      <>
        با <Ltr>REV</Ltr> جدول از بیشترین امتیاز شروع می‌شود: ۱۰۲ با ۹۵، ۱۰۱ با
        ۸۰ و ۱۰۳ با ۷۰. شماره‌های ۱ تا ۳ فقط برای نمایش‌اند؛ خود
        <Ltr>Redis</Ltr> رتبه را از صفر می‌شمارد.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZREVRANK course:redis:points 102',
    output: '(integer) 0',
    outputMark: 'ok',
    rows: [
      { member: '102', score: 95, rank: 1, mark: 'active' },
      { member: '101', score: 80, rank: 2, mark: 'idle' },
      { member: '103', score: 70, rank: 3, mark: 'idle' },
    ],
    caption: (
      <>
        <Ltr>ZREVRANK</Ltr> برای عضو ۱۰۲ مقدار <Ltr>0</Ltr> برگرداند، چون
        بالاترین امتیاز را دارد. این عدد موقعیت در ترتیب نزولی است، نه رتبه
        نمایشی؛ برای نمایش در رابط کاربری باید یک واحد به آن اضافه شود.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZINCRBY course:redis:points 20 101',
    output: '"100"',
    outputMark: 'ok',
    rows: [
      { member: '101', score: 100, rank: 1, mark: 'active' },
      { member: '102', score: 95, rank: 2, mark: 'idle' },
      { member: '103', score: 70, rank: 3, mark: 'idle' },
    ],
    caption: (
      <>
        کاربر ۱۰۱ با <Ltr>ZINCRBY</Ltr> از ۸۰ به ۱۰۰ رسید و بدون هیچ دستور
        مرتب‌سازی، به رتبه اول رفت. <Ltr>ZINCRBY</Ltr> امتیاز جدید را برمی‌گرداند
        و افزایش آن اتمیک است؛ دو درخواست هم‌زمان نمی‌توانند یک افزایش را از دست
        بدهند.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZADD course:redis:points 85 103',
    output: '(integer) 0',
    outputMark: 'warn',
    rows: [
      { member: '101', score: 100, rank: 1, mark: 'idle' },
      { member: '102', score: 95, rank: 2, mark: 'idle' },
      { member: '103', score: 85, rank: 3, mark: 'active' },
    ],
    caption: (
      <>
        <Ltr>ZADD</Ltr> امتیاز ۱۰۳ را از ۷۰ به ۸۵ رساند، اما خروجی
        <Ltr>0</Ltr> است. این صفر یعنی عضو جدیدی اضافه نشد؛ امتیاز عضو موجود
        به‌روزرسانی شد و جایگاهش هم تغییر کرد.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZADD course:redis:points 100 104',
    output: '(integer) 1',
    outputMark: 'ok',
    rows: [
      { member: '104', score: 100, rank: 1, mark: 'active' },
      { member: '101', score: 100, rank: 2, mark: 'warn' },
      { member: '102', score: 95, rank: 3, mark: 'idle' },
      { member: '103', score: 85, rank: 4, mark: 'idle' },
    ],
    annotation: 'equal scores → lexicographic order (104 before 101 in REV)',
    caption: (
      <>
        کاربر ۱۰۴ با ۱۰۰ امتیاز اضافه شد و با ۱۰۱ مساوی شد. در امتیاز مساوی،
        ترتیب بر اساس مقایسه بایتی اعضا تعیین می‌شود؛ در حالت <Ltr>REV</Ltr>،
        «104» پیش از «101» می‌آید.
      </>
    ),
  },
  {
    kind: 'rank',
    command: 'ZREMRANGEBYRANK course:redis:points 0 -3',
    output: '(integer) 2',
    outputMark: 'ok',
    rows: [
      { member: '104', score: 100, rank: 1, mark: 'ok' },
      { member: '101', score: 100, rank: 2, mark: 'ok' },
    ],
    removed: [
      { member: '102', score: 95 },
      { member: '103', score: 85 },
    ],
    annotation: 'ascending ranks 0..1 removed → the two highest scores remain',
    caption: (
      <>
        <Ltr>ZREMRANGEBYRANK 0 -3</Ltr> دو عضو کم‌امتیاز را حذف کرد و دو نفر
        برتر ماندند. رتبه‌های این دستور صعودی‌اند؛ <Ltr>-3</Ltr> در مجموعه‌ای با
        چهار عضو یعنی رتبه ۱، پس بازه ۰ تا ۱ حذف می‌شود.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZADD submissions:102 55 sub:1',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 55,
    showWindow: false,
    events: [{ id: 'sub:1', t: 55, mark: 'active' }],
    caption: (
      <>
        هر درخواست یک عضو یکتا و زمان ارسالش به‌عنوان امتیاز ذخیره می‌شود:
        <Ltr>sub:1</Ltr> در <Ltr>t=55</Ltr> ذخیره شد. از این لحظه،{' '}
        <Ltr>Sorted Set</Ltr> هم زمان
        رویداد را نگه داشته و هم ترتیب زمانی را.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZADD submissions:102 90 sub:2',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 90,
    showWindow: false,
    events: [
      { id: 'sub:1', t: 55, mark: 'idle' },
      { id: 'sub:2', t: 90, mark: 'active' },
    ],
    caption: (
      <>
        در <Ltr>t=90</Ltr> درخواست دوم ثبت شد. چون امتیازها زمان هستند، اعضا به‌طور
        طبیعی از قدیمی به جدید مرتب می‌مانند و لازم نیست خودمان مرتب‌سازی کنیم.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZADD submissions:102 115 sub:3',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 115,
    showWindow: false,
    events: [
      { id: 'sub:1', t: 55, mark: 'idle' },
      { id: 'sub:2', t: 90, mark: 'idle' },
      { id: 'sub:3', t: 115, mark: 'active', dx: -28 },
    ],
    caption: (
      <>
        درخواست سوم در <Ltr>t=115</Ltr> اضافه شد. حالا سه رویداد در مجموعه داریم و هنوز
        هیچ‌کدام حذف نشده‌اند. عضویت یکتا باعث می‌شود دو درخواست با شناسه یکسان
        فقط یک عضو بسازند.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZCOUNT submissions:102 (60 120',
    output: '(integer) 2',
    outputMark: 'ok',
    now: 120,
    showWindow: true,
    windowStart: 60,
    events: [
      { id: 'sub:1', t: 55, mark: 'muted' },
      { id: 'sub:2', t: 90, mark: 'ok' },
      { id: 'sub:3', t: 115, mark: 'ok', dx: -28 },
    ],
    caption: (
      <>
        در <Ltr>t=120</Ltr> پنجره ۶۰ ثانیه‌ای از <Ltr>60</Ltr> تا{' '}
        <Ltr>120</Ltr> است. <Ltr>ZCOUNT</Ltr> فقط دو رویداد داخل بازه را
        می‌شمارد؛ <Ltr>sub:1</Ltr> در <Ltr>t=55</Ltr> بیرون افتاده است. پرانتز
        یعنی خود مرز <Ltr>60</Ltr> جزو بازه نیست.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZREMRANGEBYSCORE submissions:102 -inf 60',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 120,
    showWindow: true,
    windowStart: 60,
    events: [
      { id: 'sub:1', t: 55, mark: 'bad' },
      { id: 'sub:2', t: 90, mark: 'ok' },
      { id: 'sub:3', t: 115, mark: 'ok', dx: -28 },
    ],
    caption: (
      <>
        <Ltr>ZREMRANGEBYSCORE</Ltr> رویدادهای با امتیاز کوچک‌تر یا مساوی{' '}
        <Ltr>60</Ltr> را حذف کرد؛ <Ltr>sub:1</Ltr> از مجموعه پاک شد.{' '}
        <Ltr>Redis</Ltr> این کار را
        خودکار انجام نمی‌دهد؛ برنامه باید مرز پنجره را حساب کند و دستور حذف را
        اجرا کند.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZADD submissions:102 120 sub:4',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 120,
    showWindow: true,
    windowStart: 60,
    events: [
      { id: 'sub:1', t: 55, mark: 'bad' },
      { id: 'sub:2', t: 90, mark: 'ok' },
      { id: 'sub:3', t: 115, mark: 'ok', dx: -28 },
      { id: 'sub:4', t: 120, mark: 'active', dx: 28 },
    ],
    caption: (
      <>
        درخواست چهارم در <Ltr>t=120</Ltr> ثبت شد و تعداد اعضای داخل پنجره به سه
        رسید. چون سقف پنج درخواست است، این درخواست مجاز بود و عضو جدید با امتیاز{' '}
        <Ltr>120</Ltr> ذخیره شد.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZREMRANGEBYSCORE submissions:102 -inf 100',
    output: '(integer) 1',
    outputMark: 'ok',
    now: 160,
    showWindow: true,
    windowStart: 100,
    events: [
      { id: 'sub:1', t: 55, mark: 'bad' },
      { id: 'sub:2', t: 90, mark: 'bad' },
      { id: 'sub:3', t: 115, mark: 'ok', dx: -28 },
      { id: 'sub:4', t: 120, mark: 'ok', dx: 28 },
    ],
    caption: (
      <>
        چهل ثانیه بعد، پنجره به <Ltr>100</Ltr> تا <Ltr>160</Ltr> رسیده است. این بار
        <Ltr>ZREMRANGEBYSCORE</Ltr> فقط <Ltr>sub:2</Ltr> را حذف می‌کند؛
        <Ltr>sub:3</Ltr> و <Ltr>sub:4</Ltr> داخل پنجره می‌مانند.
      </>
    ),
  },
  {
    kind: 'window',
    command: 'ZCARD submissions:102',
    output: '(integer) 2',
    outputMark: 'ok',
    now: 160,
    showWindow: true,
    windowStart: 100,
    events: [
      { id: 'sub:1', t: 55, mark: 'bad' },
      { id: 'sub:2', t: 90, mark: 'bad' },
      { id: 'sub:3', t: 115, mark: 'ok', dx: -28 },
      { id: 'sub:4', t: 120, mark: 'ok', dx: 28 },
    ],
    caption: (
      <>
        <Ltr>ZCARD</Ltr> تعداد اعضای باقی‌مانده را ۲ برمی‌گرداند. چون پاک‌سازی
        انجام شده، این عدد همان تعداد درخواست‌های پنجره است و هنوز به سقف پنج
        نرسیده‌ایم.
      </>
    ),
  },
]

const WINDOW_STAGE_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.kind === 'window',
)

const RANK_START = 76
const RANK_ROW_HEIGHT = 46
const RANK_BAR_X = 150
const RANK_BAR_MAX = 360
const RANK_MAX_SCORE = 100

const T_MIN = 40
const T_MAX = 175
const AXIS_X0 = 70
const AXIS_X1 = 650
const AXIS_Y = 216
const CHIP_W = 76
const CHIP_H = 36
const CHIP_Y = 72
const WINDOW_Y = 150
const WINDOW_H = 62
const TICKS = [40, 60, 80, 100, 120, 140, 160]

function timeX(t: number): number {
  return AXIS_X0 + ((t - T_MIN) / (T_MAX - T_MIN)) * (AXIS_X1 - AXIS_X0)
}

function barClass(mark: Mark): string {
  switch (mark) {
    case 'active':
      return 'fill-primary-400 dark:fill-primary-500'
    case 'ok':
      return 'fill-emerald-400 dark:fill-emerald-500'
    case 'warn':
      return 'fill-amber-400 dark:fill-amber-500'
    case 'bad':
      return 'fill-rose-300 dark:fill-rose-500'
    default:
      return 'fill-slate-300 dark:fill-slate-600'
  }
}

function connectorClass(mark: Mark): string {
  switch (mark) {
    case 'active':
      return 'stroke-primary-400 dark:stroke-primary-500'
    case 'ok':
      return 'stroke-emerald-400 dark:stroke-emerald-500'
    case 'bad':
      return 'stroke-rose-300 dark:stroke-rose-500'
    default:
      return 'stroke-slate-300 dark:stroke-slate-700'
  }
}

function RankRowView({ row, y }: { row: RankRow; y: number }) {
  const width = Math.max(
    10,
    (Math.max(0, row.score) / RANK_MAX_SCORE) * RANK_BAR_MAX,
  )

  return (
    <g>
      <text
        x={22}
        y={y + 25}
        className={`font-mono text-[11px] font-bold ${
          row.mark === 'active'
            ? 'fill-primary-600 dark:fill-primary-400'
            : 'fill-slate-500 dark:fill-slate-400'
        }`}
      >
        {`#${row.rank}`}
      </text>
      <rect
        x={58}
        y={y + 4}
        width={76}
        height={30}
        rx={8}
        strokeWidth={2}
        className={boxClass(row.mark)}
      />
      <text
        x={96}
        y={y + 24}
        textAnchor="middle"
        className="fill-slate-800 font-mono text-[12px] font-bold dark:fill-slate-100"
      >
        {row.member}
      </text>
      <rect
        x={RANK_BAR_X}
        y={y + 10}
        width={RANK_BAR_MAX}
        height={18}
        rx={9}
        className="fill-slate-100 dark:fill-slate-800"
      />
      <rect
        x={RANK_BAR_X}
        y={y + 10}
        width={width}
        height={18}
        rx={9}
        className={barClass(row.mark)}
      />
      <text
        x={RANK_BAR_X + width + 10}
        y={y + 24}
        className="fill-slate-600 font-mono text-[11px] font-bold dark:fill-slate-300"
      >
        {row.score}
      </text>
    </g>
  )
}

function WindowEventChip({
  event,
  now,
  windowStart,
  showWindow,
}: {
  event: WindowEvent
  now: number
  windowStart?: number
  showWindow: boolean
}) {
  const center = timeX(event.t) + (event.dx ?? 0)
  const removed = event.mark === 'bad'
  const outside =
    showWindow &&
    windowStart !== undefined &&
    (event.t <= windowStart || event.t > now)

  return (
    <g>
      <line
        x1={center}
        y1={CHIP_Y + CHIP_H}
        x2={timeX(event.t)}
        y2={AXIS_Y}
        strokeWidth={1.6}
        strokeDasharray="4 4"
        className={connectorClass(event.mark)}
      />
      <rect
        x={center - CHIP_W / 2}
        y={CHIP_Y}
        width={CHIP_W}
        height={CHIP_H}
        rx={9}
        strokeWidth={2}
        strokeDasharray={removed || outside ? '4 4' : undefined}
        className={boxClass(event.mark)}
      />
      <text
        x={center}
        y={CHIP_Y + 15}
        textAnchor="middle"
        className={`font-mono text-[11px] font-bold ${
          removed
            ? 'fill-rose-700 dark:fill-rose-300'
            : 'fill-slate-800 dark:fill-slate-100'
        }`}
      >
        {`${removed ? '× ' : ''}${event.id}`}
      </text>
      <text
        x={center}
        y={CHIP_Y + 28}
        textAnchor="middle"
        className="fill-slate-500 font-mono text-[8px] dark:fill-slate-400"
      >
        {`t=${event.t}`}
      </text>
    </g>
  )
}

export function RedisSortedSetsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const isRank = snapshot.kind === 'rank'

  return (
    <ExplainerFrame
      title="Sorted Set چطور رتبه‌ها را مرتب نگه می‌دارد و یک پنجره زمانی لغزان را ممکن می‌کند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={
        <span>
          keys: course:redis:points, submissions:102 · window: 60s · limit: 5
          requests · ZADD, ZINCRBY, ZRANGE, ZREVRANK, ZCOUNT, ZCARD,
          ZREMRANGEBYSCORE, ZREMRANGEBYRANK
        </span>
      }
      stages={[
        {
          label: '۱ · رتبه‌بندی',
          active: isRank,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · پنجره زمانی',
          active: !isRank,
          onSelect: () => goTo(WINDOW_STAGE_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام جدول رتبه‌بندی Sorted Set و پنجره زمانی لغزان برای محدودسازی درخواست‌ها"
      viewBox="0 0 720 360"
      minWidth={660}
      footnote={
        isRank
          ? 'برای خوانایی فقط سه یا چهار عضو نمایش داده شده است. طول میله‌ها متناسب با امتیاز است و خروجی دستورها همان رفتار واقعی Redis است.'
          : 'برای خوانایی فقط چهار درخواست و یک بازه ۶۰ ثانیه‌ای روی محور زمان نمایش داده شده است. موقعیت‌ها روی محور خطی‌اند و خروجی دستورها همان رفتار واقعی Redis است.'
      }
    >
      <text
        x={360}
        y={22}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[12px] font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      <g>
        <rect
          x={200}
          y={30}
          width={320}
          height={26}
          rx={13}
          strokeWidth={1.4}
          className={boxClass(snapshot.outputMark)}
        />
        <text
          x={360}
          y={47}
          textAnchor="middle"
          className="fill-slate-800 font-mono text-[11px] font-bold dark:fill-slate-100"
        >
          {snapshot.output}
        </text>
      </g>

      {snapshot.kind === 'rank' ? (
        <>
          <text
            x={22}
            y={64}
            className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
          >
            rank
          </text>
          <text
            x={150}
            y={64}
            className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
          >
            score
          </text>
          {snapshot.rows.map((row, index) => (
            <RankRowView
              key={row.member}
              row={row}
              y={RANK_START + index * RANK_ROW_HEIGHT}
            />
          ))}

          {snapshot.removed && snapshot.removed.length > 0 ? (
            <g>
              <text
                x={22}
                y={RANK_START + snapshot.rows.length * RANK_ROW_HEIGHT + 22}
                className="fill-rose-500 font-mono text-[10px] font-bold dark:fill-rose-400"
              >
                removed
              </text>
              {snapshot.removed.map((row, index) => (
                <g key={row.member}>
                  <rect
                    x={110 + index * 92}
                    y={RANK_START + snapshot.rows.length * RANK_ROW_HEIGHT + 4}
                    width={84}
                    height={28}
                    rx={8}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    className={boxClass('bad')}
                  />
                  <text
                    x={152 + index * 92}
                    y={RANK_START + snapshot.rows.length * RANK_ROW_HEIGHT + 23}
                    textAnchor="middle"
                    className="fill-rose-700 font-mono text-[10px] font-bold dark:fill-rose-300"
                  >
                    {`${row.member} (${row.score})`}
                  </text>
                </g>
              ))}
            </g>
          ) : null}

          {snapshot.annotation ? (
            <text
              x={360}
              y={318}
              textAnchor="middle"
              className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
            >
              {snapshot.annotation}
            </text>
          ) : null}

          <text
            x={360}
            y={342}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
          >
            display order = descending score (REV) · bar length ∝ score
          </text>
        </>
      ) : (
        <>
          {snapshot.showWindow && snapshot.windowStart !== undefined ? (
            <>
              <rect
                x={timeX(snapshot.windowStart)}
                y={WINDOW_Y}
                width={timeX(snapshot.now) - timeX(snapshot.windowStart)}
                height={WINDOW_H}
                rx={8}
                strokeWidth={1.6}
                strokeDasharray="6 4"
                fillOpacity={0.55}
                className="fill-primary-50 stroke-primary-300 dark:fill-primary-950/40 dark:stroke-primary-700"
              />
              <text
                x={AXIS_X0}
                y={65}
                className="fill-primary-600 font-mono text-[9px] font-bold dark:fill-primary-300"
              >
                shaded = window 60s
              </text>
            </>
          ) : null}

          <line
            x1={AXIS_X0}
            y1={AXIS_Y}
            x2={AXIS_X1}
            y2={AXIS_Y}
            strokeWidth={1.6}
            className="stroke-slate-300 dark:stroke-slate-700"
          />

          {TICKS.map((tick) => (
            <g key={tick}>
              <line
                x1={timeX(tick)}
                y1={AXIS_Y}
                x2={timeX(tick)}
                y2={AXIS_Y + 5}
                strokeWidth={1.2}
                className="stroke-slate-300 dark:stroke-slate-700"
              />
              <text
                x={timeX(tick)}
                y={AXIS_Y + 16}
                textAnchor="middle"
                className="fill-slate-400 font-mono text-[8px] dark:fill-slate-500"
              >
                {tick}
              </text>
            </g>
          ))}

          <line
            x1={timeX(snapshot.now)}
            y1={110}
            x2={timeX(snapshot.now)}
            y2={AXIS_Y}
            strokeWidth={1.4}
            strokeDasharray="3 3"
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x={timeX(snapshot.now)}
            y={250}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[9px] font-bold dark:fill-slate-300"
          >
            {`now ${snapshot.now}`}
          </text>

          {snapshot.showWindow && snapshot.windowStart !== undefined ? (
            <text
              x={timeX(snapshot.windowStart)}
              y={250}
              textAnchor="middle"
              className="fill-primary-600 font-mono text-[9px] font-bold dark:fill-primary-300"
            >
              {`start ${snapshot.windowStart}`}
            </text>
          ) : null}

          {snapshot.events.map((event) => (
            <WindowEventChip
              key={event.id}
              event={event}
              now={snapshot.now}
              windowStart={snapshot.windowStart}
              showWindow={snapshot.showWindow}
            />
          ))}

          <text
            x={360}
            y={300}
            textAnchor="middle"
            className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
          >
            score = event timestamp · dashed chips = outside window or removed
          </text>
        </>
      )}
    </ExplainerFrame>
  )
}
