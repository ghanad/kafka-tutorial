import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'split'
  | 'metrics'
  | 'events'
  | 'querylog'
  | 'parts'
  | 'freshness'
  | 'reconcile'
  | 'alerts'
  | 'retention'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        پایش در <Ltr>ClickHouse</Ltr> دو دسته دارد: سلامت سیستم و سلامت داده.
        سلامت سیستم می‌گوید سرور زنده است و منابعش کافی است؛ سلامت داده می‌گوید
        دادهٔ شما درست و به‌روز است. هر دو لازم‌اند، اما سرور سالم با دادهٔ ناقص
        خطرناک‌تر از سرور خراب است، چون کسی متوجه نمی‌شود.
      </>
    ),
    mode: 'split',
  },
  {
    caption: (
      <>
        <Ltr>system.metrics</Ltr> و <Ltr>system.asynchronous_metrics</Ltr> مقادیر
        جاری را می‌دهند: تعداد کوئری‌های فعال، ادغام‌های در حال اجرا، حافظهٔ
        مصرفی. این‌ها را هر چند ثانیه یا دقیقه نمونه‌برداری کنید. عدد لحظه‌ای
        برای هشدار فوری کافی نیست؛ روند آن مهم است.
      </>
    ),
    mode: 'metrics',
  },
  {
    caption: (
      <>
        <Ltr>system.events</Ltr> شمارنده‌های تجمعی است؛ مثلاً{' '}
        <Ltr>SelectQuery</Ltr> فقط بالا می‌رود. بین دو نمونهٔ ۱۵ثانیه‌ای، افزایش
        ۲۲۵ کوئری یعنی نرخ ۱۵ کوئری در ثانیه. برای هشدار، همین اختلاف را نگاه
        کنید، نه عدد خام را؛ چون شمارنده‌ها با ری‌استارت هم صفر می‌شوند.
      </>
    ),
    mode: 'events',
  },
  {
    caption: (
      <>
        <Ltr>system.query_log</Ltr> هر کوئری را با زمان، حجم خوانده‌شده، حافظه و
        خطا ثبت می‌کند. اینجا هم کوئری سنگین <Ltr>report_national_id</Ltr> با
        ۱۸ گیگابایت خواندن پیدا می‌شود و هم خطای <Ltr>Memory limit</Ltr> گزارش
        ملی. شرط لازم این است که <Ltr>query_log</Ltr> در پیکربندی فعال باشد.
      </>
    ),
    mode: 'querylog',
  },
  {
    caption: (
      <>
        <Ltr>system.parts</Ltr> وضعیت بخش‌های هر جدول را نشان می‌دهد. برای{' '}
        <Ltr>tx</Ltr> فقط ۲ بخش فعال داریم، اما جدول لاگ ۴۸ بخش دارد و زنگ خطر
        است. کنار آن <Ltr>system.merges</Ltr> می‌گوید ۸ ادغام در جریان است؛
        ترکیب این دو، تصویر واقعی فشار پس‌زمینه را می‌سازد.
      </>
    ),
    mode: 'parts',
  },
  {
    caption: (
      <>
        سلامت داده از تازگی شروع می‌شود: آخرین رکورد <Ltr>analytics.tx</Ltr> در{' '}
        <Ltr>01:50:12</Ltr> ثبت شده و الان <Ltr>02:00:00</Ltr> است؛ یعنی ۵۸۸
        ثانیه سن داده. انتظار داشتیم هر دقیقه داده برسد، پس آستانهٔ ۶۰ ثانیه‌ای
        شکسته و خط لوله ایستاده است؛ حتی اگر سرور کاملاً سالم باشد.
      </>
    ),
    mode: 'freshness',
  },
  {
    caption: (
      <>
        سه سنجهٔ دیگر سلامت داده: تطبیق روزانهٔ مبلغ با منبع که باید صفر باشد،
        تعداد پیام‌های خطا در جدول خطا، و <Ltr>lag</Ltr> مصرف‌کنندهٔ Kafka. در
        این لحظه هر سه سالم‌اند؛ اما همین‌که یکی از آن‌ها تغییر کند، باید در
        هشدار دیده شود، نه فقط در داشبورد.
      </>
    ),
    mode: 'reconcile',
  },
  {
    caption: (
      <>
        هشدار را روی آستانه‌های معنادار بگذارید، نه هر عدد. برای بانک آرین سه
        هشدار کافی بود: ایستادن جریان داده برای بیش از یک دقیقه، رشد پیوستهٔ{' '}
        <Ltr>lag</Ltr> کافکا، و تفاوت غیرصفر در تطبیق روزانه. هشدار زیاد همان‌قدر
        بی‌فایده است که هشدار نبودن.
      </>
    ),
    mode: 'alerts',
  },
  {
    caption: (
      <>
        یک نکتهٔ عملی: خود <Ltr>system.query_log</Ltr> روی دیسک نوشته می‌شود و
        حجم دارد. اگر مدت نگهداری‌اش را محدود نکنید، جدول پایش می‌تواند خودش به
        مشکل تبدیل شود. در سناریوی بانک آرین همین جدول ۳۸۰ گیگابایت شده بود؛ با
        نگهداری ۱۴روزه به ۲۲ گیگابایت رسید.
      </>
    ),
    mode: 'retention',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={34}
      fontSize={10.5}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

function DataTable({
  title,
  headers,
  rows,
}: {
  title: string
  headers: string[]
  rows: { cells: string[]; mark?: Mark }[]
}) {
  const colWidth = 620 / headers.length
  const startX = 30
  const top = 56
  const rowHeight = 36
  return (
    <>
      <Title>{title}</Title>
      <rect
        x={startX}
        y={top}
        width={620}
        height={rowHeight}
        rx={7}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      {headers.map((header, index) => (
        <text
          key={header}
          x={startX + colWidth * index + colWidth / 2}
          y={top + 23}
          textAnchor="middle"
          fontSize={8}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = top + 44 + rowIndex * (rowHeight + 6)
        return (
          <g key={`${row.cells.join('-')}-${rowIndex}`}>
            <rect
              x={startX}
              y={y}
              width={620}
              height={rowHeight}
              rx={7}
              strokeWidth={1.2}
              className={boxClass(row.mark ?? 'idle')}
            />
            {row.cells.map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={startX + colWidth * cellIndex + colWidth / 2}
                y={y + 23}
                textAnchor="middle"
                fontSize={8}
                className={
                  row.mark === 'muted'
                    ? 'fill-slate-400 font-mono dark:fill-slate-500'
                    : 'fill-slate-800 font-mono dark:fill-slate-100'
                }
              >
                {cell}
              </text>
            ))}
          </g>
        )
      })}
    </>
  )
}

function SplitView() {
  const system = [
    'system.metrics',
    'system.asynchronous_metrics',
    'system.events',
    'system.query_log',
    'system.parts',
  ]
  const data = [
    'تازگی داده',
    'تطبیق با منبع',
    'جدول خطا',
    'Kafka consumer lag',
  ]
  return (
    <>
      <Title>دو لایهٔ پایش که جای هم را نمی‌گیرند</Title>
      <rect
        x={30}
        y={54}
        width={300}
        height={190}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('ok')}
      />
      <text
        x={180}
        y={82}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        className="fill-emerald-800 dark:fill-emerald-200"
      >
        سلامت سیستم — سرور زنده است؟
      </text>
      {system.map((item, index) => (
        <text
          key={item}
          x={54}
          y={112 + index * 24}
          fontSize={8.4}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          {item}
        </text>
      ))}
      <rect
        x={350}
        y={54}
        width={300}
        height={190}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('warn')}
      />
      <text
        x={500}
        y={82}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        className="fill-amber-800 dark:fill-amber-200"
      >
        سلامت داده — داده درست و به‌روز است؟
      </text>
      {data.map((item, index) => (
        <text
          key={item}
          x={378}
          y={114 + index * 28}
          fontSize={8.6}
          className="fill-slate-700 dark:fill-slate-200"
        >
          {item}
        </text>
      ))}
      <rect
        x={30}
        y={266}
        width={620}
        height={72}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('bad')}
      />
      <text
        x={340}
        y={296}
        textAnchor="middle"
        fontSize={9.4}
        fontWeight={700}
        className="fill-rose-800 dark:fill-rose-200"
      >
        سرور سالم + دادهٔ ناقص = خطرناک‌تر از سرور خراب
      </text>
      <text
        x={340}
        y={321}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-700 dark:fill-slate-200"
      >
        چون هیچ خطایی دیده نمی‌شود و گزارش غلط تحویل داده می‌شود.
      </text>
    </>
  )
}

function MetricsView() {
  const metrics = [
    { name: 'Query', value: '4', mark: 'ok' as const },
    { name: 'Merge', value: '8', mark: 'warn' as const },
    { name: 'MemoryTracking', value: '2.1 GiB', mark: 'ok' as const },
    { name: 'TCPConnection', value: '37', mark: 'ok' as const },
  ]
  return (
    <>
      <Title>system.metrics — مقادیر لحظه‌ای (نمونه هر ۱۵ ثانیه)</Title>
      {metrics.map((metric, index) => {
        const x = 30 + index * 158
        return (
          <g key={metric.name}>
            <rect
              x={x}
              y={62}
              width={146}
              height={112}
              rx={9}
              strokeWidth={1.4}
              className={boxClass(metric.mark)}
            />
            <text
              x={x + 73}
              y={92}
              textAnchor="middle"
              fontSize={8.5}
              fontWeight={700}
              className="fill-slate-700 font-mono dark:fill-slate-200"
            >
              {metric.name}
            </text>
            <text
              x={x + 73}
              y={130}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {metric.value}
            </text>
          </g>
        )
      })}
      <rect
        x={30}
        y={198}
        width={620}
        height={112}
        rx={10}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={226}
        textAnchor="middle"
        fontSize={9.2}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        system.asynchronous_metrics — نمونه‌های دوره‌ای سیستم‌عامل و موتور
      </text>
      <text
        x={340}
        y={254}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-600 dark:fill-slate-300"
      >
        مثل حافظهٔ آزاد سیستم، بار CPU و فضای دیسک
      </text>
      <text
        x={340}
        y={282}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-600 dark:fill-slate-300"
      >
        این اعداد را با فاصلهٔ ثابت جمع کنید تا روند و ناهنجاری دیده شود.
      </text>
      <text
        x={340}
        y={340}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        هشدار روی «روند» بگذارید، نه روی یک نمونهٔ لحظه‌ای.
      </text>
    </>
  )
}

function EventsView() {
  const rows = [
    { name: 'SelectQuery', before: '1,204,510', after: '1,204,735', delta: '+225', rate: '15/s' },
    { name: 'InsertQuery', before: '3,120', after: '3,124', delta: '+4', rate: '0.27/s' },
    { name: 'InsertedRows', before: '48,000,000', after: '49,000,000', delta: '+1,000,000', rate: '66.7k/s' },
  ]
  return (
    <>
      <Title>system.events — دو نمونه به فاصلهٔ ۱۵ ثانیه</Title>
      <rect
        x={30}
        y={56}
        width={620}
        height={40}
        rx={7}
        strokeWidth={1.2}
        className={boxClass('active')}
      />
      {['event', 't0', 't1', 'delta', 'rate'].map((header, index) => (
        <text
          key={header}
          x={[86, 236, 370, 492, 598][index]}
          y={81}
          textAnchor="middle"
          fontSize={8.2}
          fontWeight={700}
          className="fill-slate-600 font-mono dark:fill-slate-300"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = 108 + index * 46
        return (
          <g key={row.name}>
            <rect
              x={30}
              y={y}
              width={620}
              height={38}
              rx={7}
              strokeWidth={1.2}
              className={boxClass(index === 2 ? 'ok' : 'idle')}
            />
            <text x={86} y={y + 24} textAnchor="middle" fontSize={8.1} className="fill-slate-800 font-mono dark:fill-slate-100">
              {row.name}
            </text>
            <text x={236} y={y + 24} textAnchor="middle" fontSize={8.1} className="fill-slate-500 font-mono dark:fill-slate-400">
              {row.before}
            </text>
            <text x={370} y={y + 24} textAnchor="middle" fontSize={8.1} className="fill-slate-700 font-mono dark:fill-slate-200">
              {row.after}
            </text>
            <text x={492} y={y + 24} textAnchor="middle" fontSize={8.1} className="fill-primary-700 font-mono dark:fill-primary-300">
              {row.delta}
            </text>
            <text x={598} y={y + 24} textAnchor="middle" fontSize={8.1} className="fill-slate-700 font-mono dark:fill-slate-200">
              {row.rate}
            </text>
          </g>
        )
      })}
      <rect
        x={30}
        y={268}
        width={620}
        height={72}
        rx={9}
        strokeWidth={1.2}
        className={boxClass('warn')}
      />
      <text
        x={340}
        y={296}
        textAnchor="middle"
        fontSize={9.1}
        className="fill-amber-800 dark:fill-amber-200"
      >
        شمارندهٔ خام فقط بالا می‌رود؛ اختلاف دو نمونه نرخ واقعی را می‌سازد.
      </text>
      <text
        x={340}
        y={321}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-700 dark:fill-slate-200"
      >
        با ری‌استارت سرور، شمارنده‌ها صفر می‌شوند؛ تاریخچه را در سیستم پایش نگه دارید.
      </text>
    </>
  )
}

function QueryLogView() {
  return (
    <>
      <Title>system.query_log — کوئری‌های سنگین و خطادار</Title>
      <rect
        x={30}
        y={52}
        width={620}
        height={70}
        rx={8}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      <text x={46} y={74} fontSize={7.6} className="fill-slate-700 font-mono dark:fill-slate-200">
        SELECT event_time, type, query_duration_ms, read_bytes, left(query, 40)
      </text>
      <text x={46} y={92} fontSize={7.6} className="fill-slate-700 font-mono dark:fill-slate-200">
        FROM system.query_log
      </text>
      <text x={46} y={110} fontSize={7.6} className="fill-slate-700 font-mono dark:fill-slate-200">
        WHERE event_date = today() AND type != &apos;QueryStart&apos; ORDER BY event_time DESC LIMIT 20
      </text>
      <DataTable
        title="نتیجهٔ نمونه"
        headers={['type', 'query', 'duration', 'read_bytes']}
        rows={[
          {
            cells: ['ExceptionWhileProcessing', 'report_national_id', '0.3s', '0.1 GB'],
            mark: 'bad',
          },
          {
            cells: ['QueryFinish', 'report_national_id', '14.2s', '18.0 GB'],
            mark: 'warn',
          },
          {
            cells: ['QueryFinish', 'report_hourly', '0.8s', '0.4 GB'],
            mark: 'ok',
          },
        ]}
      />
      <text
        x={340}
        y={282}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-700 dark:fill-slate-200"
      >
        کوئری سنگین و کوئری خطادار، دو صف اول بازبینی عملیاتی‌اند.
      </text>
      <text
        x={340}
        y={312}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        اگر query_log در پیکربندی فعال نباشد، این جدول خالی می‌ماند.
      </text>
      <text
        x={340}
        y={340}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        نکته: نوع خطا می‌تواند ExceptionBeforeStart یا ExceptionWhileProcessing باشد.
      </text>
    </>
  )
}

function PartsView() {
  const cards = [
    { table: 'tx', parts: '2', mark: 'ok' as const },
    { table: 'tx_daily_metric', parts: '1', mark: 'ok' as const },
    { table: 'logs', parts: '48', mark: 'warn' as const },
  ]
  return (
    <>
      <Title>system.parts و system.merges — وضعیت پس‌زمینه</Title>
      {cards.map((card, index) => {
        const x = 30 + index * 212
        return (
          <g key={card.table}>
            <rect
              x={x}
              y={62}
              width={196}
              height={128}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(card.mark)}
            />
            <text
              x={x + 98}
              y={92}
              textAnchor="middle"
              fontSize={8.8}
              fontWeight={700}
              className="fill-slate-700 font-mono dark:fill-slate-200"
            >
              {card.table}
            </text>
            <text
              x={x + 98}
              y={140}
              textAnchor="middle"
              fontSize={18}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {card.parts}
            </text>
            <text
              x={x + 98}
              y={168}
              textAnchor="middle"
              fontSize={8}
              className="fill-slate-500 dark:fill-slate-400"
            >
              active parts
            </text>
          </g>
        )
      })}
      <rect
        x={30}
        y={214}
        width={620}
        height={74}
        rx={9}
        strokeWidth={1.3}
        className={boxClass('active')}
      />
      <text
        x={340}
        y={242}
        textAnchor="middle"
        fontSize={9.3}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        system.merges: 8 ادغام در حال اجرا · قدیمی‌ترین: 42 ثانیه
      </text>
      <text
        x={340}
        y={268}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-600 dark:fill-slate-300"
      >
        پر بودن در اوج درج طبیعی است؛ همیشگی بودن همراه با parts زیاد، نشانهٔ مشکل است.
      </text>
      <text
        x={340}
        y={332}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        logs با ۴۸ بخش فعال، نامزد بررسی درج‌های ریز یا ادغام‌های عقب‌افتاده است.
      </text>
    </>
  )
}

function FreshnessView() {
  return (
    <>
      <Title>تازگی داده — analytics.tx (نمونه هر دقیقه)</Title>
      <rect
        x={30}
        y={58}
        width={292}
        height={150}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('idle')}
      />
      <text
        x={176}
        y={86}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        آخرین رکورد ثبت‌شده
      </text>
      <text
        x={176}
        y={128}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        01:50:12
      </text>
      <text
        x={176}
        y={160}
        textAnchor="middle"
        fontSize={8.3}
        className="fill-slate-500 dark:fill-slate-400"
      >
        max(created_at) از analytics.tx
      </text>
      <text
        x={176}
        y={188}
        textAnchor="middle"
        fontSize={8.3}
        className="fill-slate-500 dark:fill-slate-400"
      >
        انتظار: هر دقیقه یک تراکنش تازه
      </text>
      <rect
        x={358}
        y={58}
        width={292}
        height={150}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('idle')}
      />
      <text
        x={504}
        y={86}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        زمان حال سرور
      </text>
      <text
        x={504}
        y={128}
        textAnchor="middle"
        fontSize={16}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        02:00:00
      </text>
      <text
        x={504}
        y={160}
        textAnchor="middle"
        fontSize={8.3}
        className="fill-slate-500 dark:fill-slate-400"
      >
        now()
      </text>
      <text
        x={504}
        y={188}
        textAnchor="middle"
        fontSize={8.3}
        className="fill-slate-500 dark:fill-slate-400"
      >
        فاصله: 10 دقیقه
      </text>
      <rect
        x={30}
        y={232}
        width={620}
        height={84}
        rx={10}
        strokeWidth={1.6}
        className={boxClass('bad')}
      />
      <text
        x={340}
        y={262}
        textAnchor="middle"
        fontSize={10}
        fontWeight={700}
        className="fill-rose-800 dark:fill-rose-200"
      >
        {'age_seconds = 588 > 60 → هشدار ایستادن جریان داده'}
      </text>
      <text
        x={340}
        y={290}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-700 dark:fill-slate-200"
      >
        CPU سرور ۱۵٪ است و همه‌چیز سالم به نظر می‌رسد؛ اما داده تازه نمی‌رسد.
      </text>
      <text
        x={340}
        y={350}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        اگر زمان رویداد با تأخیر می‌رسد، تازگی «زمان ورود» را جدا پایش کنید.
      </text>
    </>
  )
}

function ReconcileView() {
  const rows = [
    {
      name: 'تطبیق روزانه با PostgreSQL',
      value: 'diff = 0',
      detail: '48,235,120,000 = 48,235,120,000',
      mark: 'ok' as const,
    },
    {
      name: 'پیام‌های خطا (جدول خطا)',
      value: '0 پیام',
      detail: 'analytics.tx_kafka_errors',
      mark: 'ok' as const,
    },
    {
      name: 'Kafka consumer lag',
      value: 'lag = 0',
      detail: 'group: clickhouse-tx',
      mark: 'ok' as const,
    },
  ]
  return (
    <>
      <Title>سه سنجهٔ تکمیلی سلامت داده</Title>
      {rows.map((row, index) => {
        const y = 58 + index * 82
        return (
          <g key={row.name}>
            <rect
              x={30}
              y={y}
              width={620}
              height={68}
              rx={9}
              strokeWidth={1.4}
              className={boxClass(row.mark)}
            />
            <text
              x={52}
              y={y + 27}
              fontSize={9.2}
              fontWeight={700}
              className="fill-slate-800 dark:fill-slate-100"
            >
              {row.name}
            </text>
            <text
              x={52}
              y={y + 50}
              fontSize={8.1}
              className="fill-slate-600 font-mono dark:fill-slate-300"
            >
              {row.detail}
            </text>
            <text
              x={628}
              y={y + 38}
              textAnchor="end"
              fontSize={10}
              fontWeight={700}
              className="fill-emerald-700 font-mono dark:fill-emerald-300"
            >
              {row.value}
            </text>
          </g>
        )
      })}
      <text
        x={340}
        y={324}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-700 dark:fill-slate-200"
      >
        تطبیق با منبع تنها سنجه‌ای است که مستقیماً درستی و کامل بودن داده را می‌گوید.
      </text>
      <text
        x={340}
        y={350}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        lag صفر و صفر بودن جدول خطا کافی نیستند؛ هر سه را با هم ببینید.
      </text>
    </>
  )
}

function AlertsView() {
  const rules = [
    {
      name: 'data_flow_stale',
      expr: 'age_seconds > 60',
      status: 'در حال هشدار',
      mark: 'bad' as const,
    },
    {
      name: 'kafka_lag_growing',
      expr: 'increase(lag[5m]) > 0',
      status: 'در حال هشدار',
      mark: 'warn' as const,
    },
    {
      name: 'reconcile_mismatch',
      expr: 'abs(diff) > 0',
      status: 'سالم',
      mark: 'ok' as const,
    },
  ]
  return (
    <>
      <Title>سه قاعدهٔ هشدار معنادار بانک آرین</Title>
      {rules.map((rule, index) => {
        const y = 56 + index * 70
        return (
          <g key={rule.name}>
            <rect
              x={30}
              y={y}
              width={620}
              height={58}
              rx={9}
              strokeWidth={1.4}
              className={boxClass(rule.mark)}
            >
              <title>{rule.name}</title>
            </rect>
            <text x={52} y={y + 24} fontSize={8.6} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
              {rule.name}
            </text>
            <text x={52} y={y + 44} fontSize={8} className="fill-slate-600 font-mono dark:fill-slate-300">
              {rule.expr}
            </text>
            <text
              x={628}
              y={y + 34}
              textAnchor="end"
              fontSize={8.8}
              fontWeight={700}
              className={
                rule.mark === 'bad'
                  ? 'fill-rose-700 dark:fill-rose-300'
                  : rule.mark === 'warn'
                    ? 'fill-amber-700 dark:fill-amber-300'
                    : 'fill-emerald-700 dark:fill-emerald-300'
              }
            >
              {rule.status}
            </text>
          </g>
        )
      })}
      <rect
        x={30}
        y={276}
        width={620}
        height={66}
        rx={9}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={302}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-800 dark:fill-slate-100"
      >
        مسیر هشدار: داشبورد → کانال آنکال → تماس مسئول شیفت
      </text>
      <text
        x={340}
        y={326}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-600 dark:fill-slate-300"
      >
        هشدار روی کاغذ بی‌فایده است اگر کسی آن را نبیند.
      </text>
    </>
  )
}

function RetentionView() {
  return (
    <>
      <Title>محدود کردن عمر system.query_log</Title>
      <rect
        x={30}
        y={56}
        width={360}
        height={168}
        rx={9}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />
      {[
        '<query_log>',
        '  <database>system</database>',
        '  <table>query_log</table>',
        '  <ttl>event_date + INTERVAL 14 DAY DELETE</ttl>',
        '</query_log>',
      ].map((line, index) => (
        <text
          key={line}
          x={48}
          y={84 + index * 25}
          fontSize={8.4}
          className="fill-slate-800 font-mono dark:fill-slate-100"
        >
          {line}
        </text>
      ))}
      <rect
        x={420}
        y={56}
        width={230}
        height={76}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('bad')}
      />
      <text x={535} y={84} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        query_log: 380 GiB
      </text>
      <text x={535} y={110} textAnchor="middle" fontSize={8.2} className="fill-slate-700 dark:fill-slate-200">
        بدون TTL — دیسک در حال پر شدن
      </text>
      <line
        x1={535}
        y1={138}
        x2={535}
        y2={164}
        strokeWidth={1.6}
        strokeDasharray="4 3"
        className="stroke-primary-500 dark:stroke-primary-400"
      />
      <rect
        x={420}
        y={166}
        width={230}
        height={58}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('ok')}
      />
      <text x={535} y={190} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        query_log: 22 GiB
      </text>
      <text x={535} y={211} textAnchor="middle" fontSize={8} className="fill-slate-700 dark:fill-slate-200">
        با نگهداری ۱۴روزه
      </text>
      <rect
        x={30}
        y={252}
        width={620}
        height={84}
        rx={9}
        strokeWidth={1.3}
        className={boxClass('warn')}
      />
      <text
        x={340}
        y={280}
        textAnchor="middle"
        fontSize={9.1}
        className="fill-amber-800 dark:fill-amber-200"
      >
        جدول‌های سیستمی هم روی دیسک نوشته می‌شوند و خودشان مصرف‌کننده‌اند.
      </text>
      <text
        x={340}
        y={306}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-700 dark:fill-slate-200"
      >
        برای query_log و دیگر جدول‌های پایش، مدت نگهداری و حجم را از ابتدا مشخص کنید.
      </text>
      <text
        x={340}
        y={365}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        پایش باید خودش هم پایش شود؛ وگرنه ابزار عیب‌یابی به منبع حادثه تبدیل می‌شود.
      </text>
    </>
  )
}

export function Clickhouse2MonitoringExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="سلامت سیستم را از سلامت داده چطور جدا کنیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      context={
        <span>
          system.metrics · system.events · system.query_log · system.parts ·
          freshness · reconciliation · kafka lag · alert rules
        </span>
      }
      figureLabel="نمودار گام‌به‌گام پایش ClickHouse: تفکیک سلامت سیستم و سلامت داده، جدول‌های سیستمی، تازگی داده، تطبیق با منبع، قواعد هشدار و محدود کردن عمر query_log"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="نام ستون‌ها و تنظیمات query_log بین نسخه‌ها ممکن است تفاوت‌های جزئی داشته باشد؛ اصل دو لایه بودن پایش و محدود کردن نگهداری جدول‌های سیستمی ثابت است."
    >
      {snapshot.mode === 'split' ? <SplitView /> : null}
      {snapshot.mode === 'metrics' ? <MetricsView /> : null}
      {snapshot.mode === 'events' ? <EventsView /> : null}
      {snapshot.mode === 'querylog' ? <QueryLogView /> : null}
      {snapshot.mode === 'parts' ? <PartsView /> : null}
      {snapshot.mode === 'freshness' ? <FreshnessView /> : null}
      {snapshot.mode === 'reconcile' ? <ReconcileView /> : null}
      {snapshot.mode === 'alerts' ? <AlertsView /> : null}
      {snapshot.mode === 'retention' ? <RetentionView /> : null}
    </ExplainerFrame>
  )
}
