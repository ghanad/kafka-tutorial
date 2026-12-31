import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'syntax' | 'tree' | 'estimate' | 'querylog'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  variant: number
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        کوئری گزارش از <Ltr>analytics.tx</Ltr> را با <Ltr>EXPLAIN</Ltr> باز می‌کنیم.
        هدف این است که ببینیم فیلترها و تجمیع کجا نشسته‌اند و آیا شرط‌ها قبل از خواندن
        ستون‌های سنگین اعمال می‌شوند یا نه.
      </>
    ),
    mode: 'syntax',
    variant: 0,
  },
  {
    caption: (
      <>
        <Ltr>EXPLAIN SYNTAX</Ltr> نسخهٔ نرمال‌شدهٔ کوئری را نشان می‌دهد. اگر موتور
        شرطی را به <Ltr>PREWHERE</Ltr> منتقل کرده یا ترتیب <Ltr>WHERE</Ltr> و
        <Ltr>GROUP BY</Ltr> را عوض کرده باشد، همین‌جا می‌بینید. این سطح برای بررسی
        «بازنویسی کوئری» است، نه هزینهٔ اجرا.
      </>
    ),
    mode: 'syntax',
    variant: 1,
  },
  {
    caption: (
      <>
        <Ltr>EXPLAIN PLAN actions=1</Ltr> پلن اجرا را مرحله‌به‌مرحله نشان می‌دهد:
        خواندن از <Ltr>MergeTree</Ltr>، فیلتر، تجمیع، مرتب‌سازی. در مرحلهٔ خواندن
        می‌بینید چند بخش و چند گرنول خوانده می‌شود و آیا مرحله‌ای جدول موقتی می‌سازد
        یا نه.
      </>
    ),
    mode: 'tree',
    variant: 0,
  },
  {
    caption: (
      <>
        اما شاهد مهم بعدی برای تصمیم، <Ltr>EXPLAIN ESTIMATE</Ltr> است. در این سناریوی
        نمایشی، برای فیلتر <Ltr>branch = 'central' AND tx_day &gt;= today() - 7</Ltr>{' '}
        چون شرط روی پیشوند <Ltr>ORDER BY</Ltr> است، تخمین می‌زند فقط ۱۲ بخش از ۱۲۰
        بخش و حدود ۷۲ میلیون ردیف از ۷۲۰ میلیون ردیف خوانده شود؛ یعنی فیلتر واقعاً
        کار می‌کند.
      </>
    ),
    mode: 'estimate',
    variant: 0,
  },
  {
    caption: (
      <>
        همان جدول را در این سناریو با شرط <Ltr>status = 'failed'</Ltr> امتحان کنید.
        چون <Ltr>status</Ltr> در <Ltr>ORDER BY</Ltr> نیست، <Ltr>ESTIMATE</Ltr> نشان
        می‌دهد هر ۱۲۰ بخش و همهٔ ۷۲۰ میلیون ردیف خوانده می‌شوند. این شاهد است که
        مشکل در تطابق شرط با کلید مرتب‌سازی است، نه فقط سرعت سرور.
      </>
    ),
    mode: 'estimate',
    variant: 1,
  },
  {
    caption: (
      <>
        <Ltr>system.query_log</Ltr> حافظهٔ واقعی سیستم است: زمان اجرا، ردیف‌ها،
        بایت‌ها، حافظه و متن کوئری. در این سناریوی نمایشی، پنج نمونه از کوئری‌های سنگین هفته را بر اساس{' '}
        <Ltr>read_bytes</Ltr> مرتب می‌کنیم. ردیف اول با ۱۸ گیگابایت خواندن و
        ۴٫۲ ثانیه، صف اول بازبینی است؛ اعداد نمایشی‌اند.
      </>
    ),
    mode: 'querylog',
    variant: 0,
  },
  {
    caption: (
      <>
        اگر بر اساس <Ltr>normalized_query_hash</Ltr> گروه‌بندی کنید، معلوم می‌شود
        کدام الگوی کوئری در طول هفته بار زیادی ساخته است. در این سناریوی نمایشی مثلاً یک گزارش
        ۲۸۰ بار تکرار شده و هر بار ۳٫۱ گیگابایت خوانده، پس مجموعاً ۸۶۸ گیگابایت
        مصرف کرده؛ حتی اگر هر اجرای آن به‌تنهایی «کند» به نظر نرسد.
      </>
    ),
    mode: 'querylog',
    variant: 1,
  },
  {
    caption: (
      <>
        قاعدهٔ عملی: اول با <Ltr>system.query_log</Ltr> پیدا کنید کدام کوئری‌ها
        وقت و دیسک را می‌گیرند، بعد با <Ltr>EXPLAIN ESTIMATE</Ltr> ببینید فیلتر
        کدام شرط کار می‌کند و با <Ltr>EXPLAIN PLAN</Ltr> جای مراحل را بررسی کنید.
        تخمین خوب است، اما تصمیم نهایی با عدد واقعی لاگ گرفته می‌شود.
      </>
    ),
    mode: 'querylog',
    variant: 2,
  },
]

function CodePanel({
  title,
  lines,
  y = 46,
  height = 178,
  activeLine = -1,
}: {
  title: string
  lines: string[]
  y?: number
  height?: number
  activeLine?: number
}) {
  return (
    <>
      <text x={30} y={y - 10} fontSize={8.5} fontWeight={700} className="fill-slate-600 dark:fill-slate-300">
        {title}
      </text>
      <rect x={28} y={y} width={624} height={height} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      {lines.map((line, index) => (
        <text
          key={`${line}-${index}`}
          x={44}
          y={y + 22 + index * 18}
          fontSize={8}
          className={
            index === activeLine
              ? 'fill-primary-700 font-mono dark:fill-primary-300'
              : 'fill-slate-700 font-mono dark:fill-slate-200'
          }
        >
          {line}
        </text>
      ))}
    </>
  )
}

function SyntaxView({ variant }: { variant: number }) {
  const raw = [
    'EXPLAIN [SYNTAX]',
    'SELECT branch, sum(amount)',
    'FROM analytics.tx',
    "WHERE branch = 'central'",
    '  AND tx_day >= today() - 7',
    'GROUP BY branch',
  ]
  const normalized = [
    'SELECT branch, sum(amount)',
    'FROM analytics.tx',
    'PREWHERE branch = \'central\'',
    'WHERE tx_day >= today() - 7',
    'GROUP BY branch',
  ]
  if (variant === 0) {
    return (
      <>
        <CodePanel title="کوئری اصلی" lines={raw} y={50} height={140} />
        <rect x={28} y={214} width={624} height={72} rx={8} strokeWidth={1.2} className={boxClass('active')} />
        <text x={46} y={240} fontSize={9} className="fill-slate-800 dark:fill-slate-100">
          EXPLAIN ساختار منطقی درخت را نشان می‌دهد: فیلتر روی بخش‌ها، تجمیع، مرتب‌سازی
        </text>
        <text x={46} y={264} fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
          برای دیدن جای فیلترها و تجمیع، و تشخیص اینکه کار قبل یا بعد از خواندن ستون‌ها انجام می‌شود
        </text>
      </>
    )
  }
  return (
    <>
      <CodePanel title="EXPLAIN SYNTAX — نسخهٔ بازنویسی‌شده" lines={normalized} y={50} height={140} activeLine={2} />
      <rect x={28} y={214} width={624} height={72} rx={8} strokeWidth={1.2} className={boxClass('ok')} />
      <text x={46} y={240} fontSize={9} className="fill-emerald-800 dark:fill-emerald-200">
        در این نمونه، شرط سبک شعبه به PREWHERE منتقل شد؛ قبل از خواندن ستون‌های سنگین اعمال می‌شود
      </text>
      <text x={46} y={264} fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        اگر شرطی در جای غیرمنتظره‌ای نشسته باشد، EXPLAIN SYNTAX سریع معلومش می‌کند
      </text>
    </>
  )
}

function TreeView() {
  const steps = [
    { label: 'ReadFromMergeTree', detail: 'analytics.tx · parts: 12 / 120', x: 40 },
    { label: 'Filter', detail: 'branch = central AND tx_day ...', x: 190 },
    { label: 'Aggregating', detail: 'sum(amount) · GROUP BY branch', x: 340 },
    { label: 'Sorting', detail: 'ORDER BY branch', x: 490 },
  ]
  return (
    <>
      <text x={30} y={44} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        EXPLAIN PLAN actions=1
      </text>
      {steps.map((step, index) => (
        <g key={step.label}>
          <rect x={step.x} y={86} width={150} height={86} rx={8} strokeWidth={1.3} className={boxClass(index === 0 ? 'active' : 'idle')} />
          <text x={step.x + 75} y={114} textAnchor="middle" fontSize={8.2} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
            {step.label}
          </text>
          <text x={step.x + 75} y={138} textAnchor="middle" fontSize={7} className="fill-slate-600 font-mono dark:fill-slate-300">
            {step.detail}
          </text>
          <text x={step.x + 75} y={160} textAnchor="middle" fontSize={7} className="fill-slate-500 dark:fill-slate-400">
            {index === 0 ? 'خواندن بخش‌ها' : index === 3 ? 'مرتب‌سازی نتیجه' : 'بدون جدول موقتی'}
          </text>
          {index < steps.length - 1 ? (
            <path
              d={`M ${step.x + 150} 128 L ${step.x + 170} 128`}
              strokeWidth={1.6}
              strokeDasharray="4 3"
              className={edgeClass(true)}
            />
          ) : null}
        </g>
      ))}

      <rect x={28} y={206} width={624} height={94} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      <text x={46} y={232} fontSize={8.8} className="fill-slate-700 dark:fill-slate-200">
        در پلن ClickHouse دنبال چه بگردیم؟
      </text>
      <text x={46} y={254} fontSize={8.4} className="fill-slate-600 dark:fill-slate-300">
        • مرحلهٔ ReadFromMergeTree چند بخش خواند؟ • فیلترها قبل از تجمیع نشسته‌اند؟
      </text>
      <text x={46} y={276} fontSize={8.4} className="fill-slate-600 dark:fill-slate-300">
        • کدام مرحله آرایه یا جدول موقتی می‌سازد؟ • ستون‌های سنگین قبل یا بعد از فیلتر خوانده می‌شوند؟
      </text>
    </>
  )
}

function EstimateView({ variant }: { variant: number }) {
  const good = variant === 0
  const rows = good
    ? [
        ['analytics', 'tx', '12 / 120', '72M / 720M', '1.8 GB / 18.0 GB'],
      ]
    : [
        ['analytics', 'tx', '120 / 120', '720M / 720M', '12.4 GB / 18.0 GB'],
      ]
  return (
    <>
      <text x={30} y={44} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        EXPLAIN ESTIMATE
      </text>
      <rect x={28} y={60} width={624} height={38} rx={7} strokeWidth={1.3} className={boxClass('active')} />
      <text x={42} y={84} fontSize={8.3} className="fill-slate-800 font-mono dark:fill-slate-100">
        {good
          ? "SELECT branch, sum(amount) FROM tx WHERE branch = 'central' AND tx_day >= today() - 7 GROUP BY branch"
          : "SELECT branch, sum(amount) FROM tx WHERE status = 'failed' GROUP BY branch"}
      </text>

      <rect x={28} y={118} width={624} height={112} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      <text x={46} y={142} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        database
      </text>
      <text x={168} y={142} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        table
      </text>
      <text x={270} y={142} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        parts
      </text>
      <text x={396} y={142} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        rows
      </text>
      <text x={512} y={142} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        bytes
      </text>
      {rows.map((row, i) => (
        <g key={i}>
          {row.map((cell, j) => (
            <text
              key={j}
              x={[46, 168, 270, 396, 512][j]}
              y={172}
              fontSize={8}
              className={
                j === 2
                  ? good
                    ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                    : 'fill-rose-700 font-mono dark:fill-rose-300'
                  : 'fill-slate-800 font-mono dark:fill-slate-100'
              }
            >
              {cell}
            </text>
          ))}
        </g>
      ))}
      <text x={46} y={210} fontSize={8.3} className={good ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'}>
        {good
          ? 'فیلتر روی پیشوند ORDER BY: ۱۰٪ بخش‌ها و ۱۰٪ ردیف‌ها خوانده می‌شود ✓'
          : 'فیلتر روی ستون خارج از ORDER BY: همهٔ بخش‌ها خوانده می‌شود ✗'}
      </text>

      <rect x={28} y={250} width={624} height={62} rx={8} strokeWidth={1.2} className={boxClass(good ? 'ok' : 'warn')} />
      <text x={46} y={276} fontSize={8.9} className="fill-slate-800 dark:fill-slate-100">
        {good
          ? 'بخش‌های خوانده‌شده به کل بخش‌ها نزدیک نیست → شرط داده را حذف کرده است.'
          : 'بخش‌های خوانده‌شده با کل بخش‌ها برابر است → مشکل در ORDER BY است، نه سرعت سرور.'}
      </text>
      <text x={46} y={298} fontSize={8.3} className="fill-slate-600 dark:fill-slate-300">
        ESTIMATE تخمین است؛ برای عدد نهایی به system.query_log نگاه کنید.
      </text>
    </>
  )
}

function QueryLogView({ variant }: { variant: number }) {
  if (variant === 2) {
    return (
      <>
        <rect x={28} y={40} width={290} height={228} rx={9} strokeWidth={1.4} className={boxClass('active')} />
        <text x={173} y={70} textAnchor="middle" fontSize={9.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
          ۱. پیدا کردن کوئری سنگین
        </text>
        <text x={46} y={104} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          system.query_log
        </text>
        <text x={46} y={130} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
          مرتب‌سازی بر اساس read_bytes یا
        </text>
        <text x={46} y={150} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
          read_rows و زمان اجرا
        </text>
        <text x={46} y={186} fontSize={8.3} className="fill-primary-700 dark:fill-primary-300">
          کدام کوئری‌ها وقت و دیسک را
        </text>
        <text x={46} y={206} fontSize={8.3} className="fill-primary-700 dark:fill-primary-300">
          واقعاً می‌گیرند؟
        </text>

        <path d="M 326 154 L 354 154" strokeWidth={1.6} strokeDasharray="4 3" className={edgeClass(true)} />

        <rect x={362} y={40} width={290} height={228} rx={9} strokeWidth={1.4} className={boxClass('ok')} />
        <text x={507} y={70} textAnchor="middle" fontSize={9.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
          ۲. اندازه‌گیری و تصمیم
        </text>
        <text x={380} y={104} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          EXPLAIN ESTIMATE
        </text>
        <text x={380} y={130} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
          فیلتر کدام شرط کار می‌کند؟
        </text>
        <text x={380} y={154} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          EXPLAIN PLAN actions=1
        </text>
        <text x={380} y={180} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
          مراحل و جای فیلترها
        </text>
        <text x={380} y={210} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
          تصمیم: تغییر متن کوئری یا ساختار جدول
        </text>
      </>
    )
  }

  const rows =
    variant === 0
      ? [
          ['1', '4200 ms', '720M', '18.0 GB', 'SELECT branch, sum(amount) ...'],
          ['2', '1800 ms', '72M', '3.1 GB', 'SELECT branch_name, ... JOIN ...'],
          ['3', '950 ms', '40M', '2.4 GB', 'SELECT * FROM tx WHERE ...'],
          ['4', '310 ms', '6M', '0.8 GB', 'SELECT ... FROM tx_daily_metric'],
          ['5', '240 ms', '2M', '0.3 GB', 'SELECT ... FROM app_logs'],
        ]
      : [
          ['hash A', '280', '869M', '868 GB', 'گزارش بازهٔ بزرگ از جدول خام'],
          ['hash B', '1200', '480M', '36 GB', 'گزارش با SELECT *'],
          ['hash C', '3400', '204M', '27 GB', 'گزارش با JOIN جدول شعبه'],
          ['hash D', '9800', '19M', '2.4 GB', 'داشبورد روی جدول متریک'],
        ]

  return (
    <>
      <text x={30} y={42} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {variant === 0 ? 'پنج نمونه از کوئری‌های سنگین هفته بر اساس read_bytes' : 'گروه‌بندی بر اساس normalized_query_hash'}
      </text>
      <rect x={28} y={54} width={624} height={30} rx={6} strokeWidth={1.1} className={boxClass('active')} />
      {(variant === 0
        ? ['#', 'duration', 'read_rows', 'read_bytes', 'query']
        : ['hash', 'runs', 'total_rows', 'total_bytes', 'pattern']
      ).map((header, index) => (
        <text
          key={header}
          x={variant === 0 ? [42, 78, 186, 278, 388][index] : [42, 92, 162, 272, 388][index]}
          y={74}
          fontSize={7.8}
          fontWeight={700}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          {header}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = 92 + rowIndex * 32
        return (
          <g key={row[0]}>
            <rect
              x={28}
              y={y}
              width={624}
              height={28}
              rx={5}
              strokeWidth={1}
              className={boxClass(rowIndex === 0 ? 'warn' : 'idle')}
            />
            {row.map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={variant === 0 ? [42, 78, 186, 278, 388][cellIndex] : [42, 92, 162, 272, 388][cellIndex]}
                y={y + 18}
                fontSize={7.6}
                className={
                  rowIndex === 0
                    ? 'fill-amber-800 font-mono dark:fill-amber-200'
                    : 'fill-slate-700 font-mono dark:fill-slate-200'
                }
              >
                {cell}
              </text>
            ))}
          </g>
        )
      })}
      <text x={30} y={288} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        {variant === 0
          ? 'کوئری‌هایی که read_rows یا read_bytes بالایی دارند، صف اول بازبینی‌اند.'
          : 'بار هفتگی یک الگو مهم‌تر از کندی یک اجرای منفرد است؛ گزارش پرتکرار اولویت بیشتری دارد.'}
      </text>
    </>
  )
}

export function Clickhouse2ExplainPlanExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="EXPLAIN ESTIMATE و system.query_log چطور گلوگاه را پیدا می‌کنند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="نمایش EXPLAIN SYNTAX، درخت پلن اجرا، خروجی EXPLAIN ESTIMATE برای فیلتر درست و غلط، و جدول system.query_log"
      viewBox="0 0 680 330"
      minWidth={630}
      context={
        <span>
          EXPLAIN · EXPLAIN SYNTAX · EXPLAIN PLAN actions=1 · EXPLAIN ESTIMATE ·
          system.query_log
        </span>
      }
      footnote="خروجی‌ها خلاصه شده‌اند و اعداد و ردیف‌ها نمایشی سناریوی آموزشی‌اند، نه بنچمارک؛ نام ستون‌ها و ساختار کلی مراحل با ClickHouse هم‌خوان است."
    >
      {snapshot.mode === 'syntax' ? <SyntaxView variant={snapshot.variant} /> : null}
      {snapshot.mode === 'tree' ? <TreeView /> : null}
      {snapshot.mode === 'estimate' ? <EstimateView variant={snapshot.variant} /> : null}
      {snapshot.mode === 'querylog' ? <QueryLogView variant={snapshot.variant} /> : null}
    </ExplainerFrame>
  )
}
