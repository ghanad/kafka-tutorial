import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'overview'
  | 'batch'
  | 'contention'
  | 'tuning'
  | 'ttl'
  | 'shape'
  | 'backlog'
  | 'rules'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در یک سرور <Ltr>ClickHouse</Ltr>، کوئری کاربر تنها مصرف‌کنندهٔ منابع نیست.
        سه کار پس‌زمینه همیشه یا در کلاستر در جریان‌اند: <Ltr>merge</Ltr> بخش‌ها،
        اجرای <Ltr>TTL</Ltr>، و تکثیر و توزیع در محیط کلاستر. همهٔ این‌ها با
        کوئری‌های گزارش بر سر پردازنده، حافظه و دیسک رقابت می‌کنند.
      </>
    ),
    mode: 'overview',
  },
  {
    caption: (
      <>
        ساعت ۲ بامداد، بارگذاری دسته‌ای بانک آرین می‌رسد و ۱۶ <Ltr>INSERT</Ltr>{' '}
        دسته‌ای، ۱۶ <Ltr>part</Ltr> تازه در <Ltr>analytics.tx</Ltr> می‌سازد. هر
        بخش کوچک است و موتور <Ltr>MergeTree</Ltr> باید آن‌ها را در پس‌زمینه ادغام
        کند. اینجاست که موج کار پس‌زمینه شروع می‌شود.
      </>
    ),
    mode: 'batch',
  },
  {
    caption: (
      <>
        هم‌زمان با شروع ۸ ادغام، گزارش ساعتی <Ltr>report_hourly</Ltr> هم اجرا
        می‌شود. دیسک ۹۵٪ و پردازنده ۹۲٪ مشغول‌اند و <Ltr>p95</Ltr> گزارش به ۴٫۸
        ثانیه رسیده است. سرور خراب نیست؛ کار پس‌زمینه و کوئری کاربر با هم بر سر
        منابع رقابت می‌کنند.
      </>
    ),
    mode: 'contention',
  },
  {
    caption: (
      <>
        تیم بانک آرین در بازهٔ گزارش صبح، سقف ادغام‌های هم‌زمان را به ۴ کاهش داد.
        حالا <Ltr>p95</Ltr> گزارش به ۰٫۹ ثانیه رسیده و دیسک و پردازنده فضای نفس
        دارند. هزینه‌اش این است که ادغام‌ها دیرتر تمام می‌شوند؛ نه داده‌ای گم
        می‌شود و نه ادغامی لغو می‌شود.
      </>
    ),
    mode: 'tuning',
  },
  {
    caption: (
      <>
        در همین فاصله <Ltr>TTL</Ltr> هم کار می‌کند: پارتیشن قدیمی <Ltr>2025-06</Ltr>{' '}
        که عمر ۱۸ماهه‌اش تمام شده، ۱۲ بخش منقضی دارد. این بخش‌ها در جریان کار
        پس‌زمینه کنار گذاشته می‌شوند و ۶۴ گیگابایت دیسک آزاد می‌شود؛ بخش‌های
        تازهٔ همان شب دست‌نخورده می‌مانند.
      </>
    ),
    mode: 'ttl',
  },
  {
    caption: (
      <>
        شکل بخش‌ها مهم‌تر از یک عدد است. ۲۴۰ بخش ریز یعنی ادغام‌ها دنبال کار
        می‌افتند و خطر <Ltr>Too many parts</Ltr> بالا می‌رود؛ دو بخش غول‌آسا هم
        یعنی هر ادغام سنگین و طولانی است. حالت متعادل، تعدادی manageable بخش
        نسبتاً بزرگ است؛ همان چیزی که با اندازهٔ دستهٔ درج در فصل پنجم کنترل
        کردید.
      </>
    ),
    mode: 'shape',
  },
  {
    caption: (
      <>
        یک تلهٔ عملیاتی: اگر بعد از کاهش هم‌زمانی، تا ساعت ۲:۴۰ تعداد بخش‌ها نه
        فقط کم نشود بلکه از ۱۶ به ۱۸ برسد و صف ادغام طولانی بماند، مشکل فقط
        تنظیم هم‌زمانی نیست. یعنی نرخ ورود بخش‌های تازه از ظرفیت ادغام بیشتر
        است و باید اندازهٔ دسته، نرخ درج یا ظرفیت دیسک را بررسی کنید.
      </>
    ),
    mode: 'backlog',
  },
  {
    caption: (
      <>
        سه عادت عملیاتی: تعداد و اندازهٔ بخش‌های فعال هر جدول را مرتب ببینید،{' '}
        <Ltr>TTL</Ltr> را هم‌راستا با پارتیشن نگه دارید و هم‌زمانی کارهای
        پس‌زمینه را در بازه‌های حساس کم کنید. ولی بعد از هر تغییر، بررسی کنید که
        صف ادغام واقعاً تخلیه می‌شود.
      </>
    ),
    mode: 'rules',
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

function ResourceBar({
  label,
  value,
  x,
  y,
  mark,
}: {
  label: string
  value: number
  x: number
  y: number
  mark: 'ok' | 'warn' | 'bad' | 'idle'
}) {
  const width = 250
  const fill = Math.round((value / 100) * width)
  const tone =
    mark === 'bad'
      ? 'fill-rose-500 dark:fill-rose-400'
      : mark === 'warn'
        ? 'fill-amber-500 dark:fill-amber-400'
        : mark === 'ok'
          ? 'fill-emerald-500 dark:fill-emerald-400'
          : 'fill-slate-400 dark:fill-slate-500'
  return (
    <g>
      <text
        x={x}
        y={y - 6}
        fontSize={8}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        {label}
      </text>
      <text
        x={x + width}
        y={y - 6}
        textAnchor="end"
        fontSize={8}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        {value}%
      </text>
      <rect
        x={x}
        y={y}
        width={width}
        height={12}
        rx={4}
        strokeWidth={1.1}
        className={boxClass('idle')}
      />
      <rect x={x + 1.5} y={y + 1.5} width={Math.max(0, fill - 3)} height={9} rx={3} className={tone} />
    </g>
  )
}

function PartsGrid({
  count,
  expired = 0,
  x,
  y,
  columns = 8,
}: {
  count: number
  expired?: number
  x: number
  y: number
  columns?: number
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const col = index % columns
        const row = Math.floor(index / columns)
        const isExpired = index >= count - expired
        return (
          <g key={index}>
            <rect
              x={x + col * 36}
              y={y + row * 30}
              width={30}
              height={23}
              rx={4}
              strokeWidth={1.1}
              className={boxClass(isExpired ? 'bad' : 'active')}
            />
            <text
              x={x + col * 36 + 15}
              y={y + row * 30 + 15}
              textAnchor="middle"
              fontSize={6.8}
              className={
                isExpired
                  ? 'fill-rose-700 font-mono dark:fill-rose-300'
                  : 'fill-primary-700 font-mono dark:fill-primary-300'
              }
            >
              p{index + 1}
            </text>
          </g>
        )
      })}
    </>
  )
}

function OverviewView() {
  const items = [
    {
      title: 'کوئری کاربر',
      sub: 'گزارش، داشبورد، درج',
      x: 30,
      mark: 'active' as const,
    },
    {
      title: 'Merge',
      sub: 'ادغام بخش‌های MergeTree',
      x: 188,
      mark: 'ok' as const,
    },
    {
      title: 'TTL',
      sub: 'حذف یا فشرده‌سازی بخش‌های منقضی',
      x: 346,
      mark: 'warn' as const,
    },
    {
      title: 'Replication',
      sub: 'تکثیر و هماهنگی در کلاستر',
      x: 504,
      mark: 'idle' as const,
    },
  ]
  return (
    <>
      <Title>چهار مصرف‌کنندهٔ منابع روی یک سرور</Title>
      {items.map((item) => (
        <g key={item.title}>
          <rect
            x={item.x}
            y={58}
            width={146}
            height={92}
            rx={9}
            strokeWidth={1.4}
            className={boxClass(item.mark)}
          />
          <text
            x={item.x + 73}
            y={88}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            {item.title}
          </text>
          <text
            x={item.x + 73}
            y={110}
            textAnchor="middle"
            fontSize={7.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            {item.sub.length > 28 ? `${item.sub.slice(0, 27)}…` : item.sub}
          </text>
          <line
            x1={item.x + 73}
            y1={150}
            x2={item.x + 73}
            y2={178}
            strokeWidth={1.4}
            strokeDasharray="4 3"
            className={edgeClass(true)}
          />
        </g>
      ))}
      <rect
        x={30}
        y={180}
        width={620}
        height={82}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={208}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        منابع مشترک: CPU · RAM · Disk I/O
      </text>
      <text
        x={340}
        y={234}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-600 dark:fill-slate-300"
      >
        کار پس‌زمینه رایگان نیست؛ بخشی از ظرفیت سرور را می‌گیرد.
      </text>
      <text
        x={340}
        y={320}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        در کلاستر، تکثیر و توزیع هم به همین رقابت اضافه می‌شوند.
      </text>
    </>
  )
}

function BatchView() {
  return (
    <>
      <Title>ساعت ۰۲:۰۰ — بارگذاری دسته‌ای و ساخت ۱۶ بخش</Title>
      <rect
        x={30}
        y={56}
        width={180}
        height={62}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('active')}
      />
      <text
        x={120}
        y={82}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        بچ شبانهٔ بانک آرین
      </text>
      <text
        x={120}
        y={102}
        textAnchor="middle"
        fontSize={8}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        16 INSERT × 250k rows
      </text>
      <line
        x1={212}
        y1={87}
        x2={256}
        y2={87}
        strokeWidth={1.8}
        strokeDasharray="5 3"
        className={edgeClass(true)}
      />
      <text
        x={390}
        y={76}
        fontSize={9}
        fontWeight={700}
        className="fill-slate-700 dark:fill-slate-200"
      >
        analytics.tx — active parts
      </text>
      <PartsGrid count={16} x={278} y={88} columns={8} />
      <rect
        x={30}
        y={196}
        width={620}
        height={100}
        rx={9}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={224}
        textAnchor="middle"
        fontSize={9.2}
        className="fill-slate-800 dark:fill-slate-100"
      >
        هر INSERT یک part مستقل می‌سازد؛ این ۱۶ بخش کوچک الان نوبت merge دارند.
      </text>
      <text
        x={340}
        y={250}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-600 dark:fill-slate-300"
      >
        اگر درج‌ها ردیف‌به‌ردیف بود، به‌جای ۱۶ بخش با هزاران بخش ریز روبه‌رو بودیم.
      </text>
      <text
        x={340}
        y={276}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-500 dark:fill-slate-400"
      >
        تعداد ادغام‌های هم‌زمان در این لحظه: ۸
      </text>
      <text
        x={340}
        y={332}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        نکتهٔ کلیدی: ادغام‌ها خودکار شروع می‌شوند، نه در ساعت دلخواه شما.
      </text>
    </>
  )
}

function ContentionView() {
  return (
    <>
      <Title>ساعت ۰۲:۰۵ — رقابت merge و گزارش</Title>
      <ResourceBar label="Disk busy" value={95} x={32} y={84} mark="bad" />
      <ResourceBar label="CPU" value={92} x={32} y={134} mark="bad" />
      <ResourceBar label="RAM" value={62} x={32} y={184} mark="ok" />
      <rect
        x={330}
        y={58}
        width={320}
        height={172}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('bad')}
      />
      <text
        x={490}
        y={86}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        className="fill-rose-800 dark:fill-rose-200"
      >
        report_hourly — p95: 4.8s
      </text>
      <text
        x={490}
        y={114}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        ۸ ادغام هم‌زمان + گزارش‌های داشبورد
      </text>
      <text
        x={490}
        y={142}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        report_hourly وارد صف دیسک می‌شود
      </text>
      <text
        x={490}
        y={170}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        زمان: ۰۲:۰۰ تا ۰۲:۲۵ طول می‌کشد
      </text>
      <text
        x={490}
        y={206}
        textAnchor="middle"
        fontSize={8.2}
        className="fill-slate-500 dark:fill-slate-400"
      >
        هیچ خطایی رخ نداده؛ فقط تأخیر زیاد شده است.
      </text>
      <text
        x={340}
        y={284}
        textAnchor="middle"
        fontSize={9.3}
        className="fill-slate-700 dark:fill-slate-200"
      >
        این یک تصمیم عملیاتی است: سقف ادغام‌های هم‌زمان را در این بازه کم کنید.
      </text>
      <text
        x={340}
        y={314}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        ادغام‌ها عقب می‌افتند اما از دست نمی‌روند؛ گزارش‌ها به کاربر می‌رسند.
      </text>
    </>
  )
}

function TuningView() {
  return (
    <>
      <Title>ساعت ۰۲:۲۵ — با سقف ۴ ادغام هم‌زمان</Title>
      <ResourceBar label="Disk busy" value={60} x={32} y={84} mark="ok" />
      <ResourceBar label="CPU" value={58} x={32} y={134} mark="ok" />
      <ResourceBar label="RAM" value={50} x={32} y={184} mark="ok" />
      <rect
        x={330}
        y={58}
        width={320}
        height={172}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('ok')}
      />
      <text
        x={490}
        y={86}
        textAnchor="middle"
        fontSize={9.5}
        fontWeight={700}
        className="fill-emerald-800 dark:fill-emerald-200"
      >
        report_hourly — p95: 0.9s
      </text>
      <text
        x={490}
        y={114}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        ادغام‌های در حال اجرا: ۴
      </text>
      <text
        x={490}
        y={142}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        بخش‌های فعال: ۱۶ → ۱۱
      </text>
      <text
        x={490}
        y={170}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-700 dark:fill-slate-200"
      >
        صف ادغام: در حال تخلیه
      </text>
      <text
        x={490}
        y={206}
        textAnchor="middle"
        fontSize={8.2}
        className="fill-slate-500 dark:fill-slate-400"
      >
        زمان ادغام‌ها بیشتر شده، ولی کسی منتظر آن‌ها نیست.
      </text>
      <text
        x={340}
        y={284}
        textAnchor="middle"
        fontSize={9.3}
        className="fill-slate-700 dark:fill-slate-200"
      >
        Trade-off: گزارش سریع‌تر، پس‌زمینه کندتر.
      </text>
      <text
        x={340}
        y={314}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-500 dark:fill-slate-400"
      >
        بعد از پایان بازهٔ گزارش، سقف را برمی‌گردانید تا صف سریع‌تر تخلیه شود.
      </text>
    </>
  )
}

function TtlView() {
  return (
    <>
      <Title>ساعت ۰۲:۳۰ — TTL پارتیشن منقضی را کنار می‌گذارد</Title>
      <rect
        x={30}
        y={58}
        width={300}
        height={190}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('bad')}
      />
      <text
        x={180}
        y={84}
        textAnchor="middle"
        fontSize={9.2}
        fontWeight={700}
        className="fill-rose-800 dark:fill-rose-200"
      >
        پارتیشن 2025-06 — منقضی‌شده
      </text>
      <PartsGrid count={12} expired={12} x={58} y={104} columns={6} />
      <text
        x={180}
        y={232}
        textAnchor="middle"
        fontSize={8}
        className="fill-slate-600 dark:fill-slate-300"
      >
        12 part · 64 GiB روی دیسک
      </text>
      <line
        x1={336}
        y1={150}
        x2={388}
        y2={150}
        strokeWidth={1.8}
        strokeDasharray="5 3"
        className={edgeClass(true)}
      />
      <rect
        x={396}
        y={72}
        width={252}
        height={150}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('ok')}
      />
      <text
        x={522}
        y={100}
        textAnchor="middle"
        fontSize={9.2}
        fontWeight={700}
        className="fill-emerald-800 dark:fill-emerald-200"
      >
        فعال parts: 28 → 16
      </text>
      <text
        x={522}
        y={130}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-700 dark:fill-slate-200"
      >
        دیسک آزادشده: 64 GiB
      </text>
      <text
        x={522}
        y={158}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-700 dark:fill-slate-200"
      >
        بخش‌های تازهٔ ۰۲:۰۰ دست‌نخورده
      </text>
      <text
        x={522}
        y={192}
        textAnchor="middle"
        fontSize={8}
        className="fill-slate-500 dark:fill-slate-400"
      >
        TTL created_at + INTERVAL 18 MONTH
      </text>
      <text
        x={340}
        y={294}
        textAnchor="middle"
        fontSize={9.2}
        className="fill-slate-700 dark:fill-slate-200"
      >
        TTL هم بخشی از کار پس‌زمینه است، نه یک پاک‌سازی جداگانه و رایگان.
      </text>
      <text
        x={340}
        y={324}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-500 dark:fill-slate-400"
      >
        وقتی TTL با پارتیشن ماهانه هم‌راستا باشد، حذف ارزان و تمیز است.
      </text>
    </>
  )
}

function ShapeView() {
  const cards = [
    {
      title: 'بخش‌های ریز و زیاد',
      lines: ['240 part', 'هر کدام ~15k rows', 'ادغام‌ها عقب می‌مانند'],
      mark: 'bad' as const,
      x: 30,
    },
    {
      title: 'بخش‌های غول‌آسا',
      lines: ['2 part', 'هر کدام ~4 GiB', 'هر ادغام سنگین و طولانی'],
      mark: 'warn' as const,
      x: 258,
    },
    {
      title: 'متعادل',
      lines: ['12 part', 'هر کدام ~10M rows', 'ادغام‌ها به موقع می‌رسند'],
      mark: 'ok' as const,
      x: 486,
    },
  ]
  return (
    <>
      <Title>سه شکل مختلف از یک جدول</Title>
      {cards.map((card) => (
        <g key={card.title}>
          <rect
            x={card.x}
            y={56}
            width={164}
            height={184}
            rx={10}
            strokeWidth={1.5}
            className={boxClass(card.mark)}
          />
          <text
            x={card.x + 82}
            y={84}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            {card.title}
          </text>
          {card.lines.map((line, index) => (
            <text
              key={line}
              x={card.x + 82}
              y={120 + index * 30}
              textAnchor="middle"
              fontSize={8.2}
              className="fill-slate-700 font-mono dark:fill-slate-200"
            >
              {line}
            </text>
          ))}
        </g>
      ))}
      <rect
        x={30}
        y={266}
        width={620}
        height={72}
        rx={9}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={294}
        textAnchor="middle"
        fontSize={9.2}
        className="fill-slate-800 dark:fill-slate-100"
      >
        هدف: تعداد کم بخش‌های نسبتاً بزرگ، نه ریزِ بی‌شمار و نه غولِ چند گیگابایتی.
      </text>
      <text
        x={340}
        y={320}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        اندازهٔ دستهٔ درج و نرخ ورود، این تعادل را می‌سازد.
      </text>
    </>
  )
}

function BacklogView() {
  return (
    <>
      <Title>ساعت ۰۲:۴۰ — وقتی صف ادغام تخلیه نمی‌شود</Title>
      <rect
        x={30}
        y={56}
        width={196}
        height={86}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('warn')}
      />
      <text
        x={128}
        y={82}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-amber-800 dark:fill-amber-200"
      >
        active parts: 16 → 18
      </text>
      <text
        x={128}
        y={108}
        textAnchor="middle"
        fontSize={8.2}
        className="fill-slate-700 dark:fill-slate-200"
      >
        با وجود سقف ۴ ادغام، رشد کرده!
      </text>
      <rect
        x={242}
        y={56}
        width={196}
        height={86}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('warn')}
      />
      <text
        x={340}
        y={82}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-amber-800 dark:fill-amber-200"
      >
        merges: 4 running · 9 queued
      </text>
      <text
        x={340}
        y={108}
        textAnchor="middle"
        fontSize={8.2}
        className="fill-slate-700 dark:fill-slate-200"
      >
        صف در حال بزرگ‌شدن است
      </text>
      <rect
        x={454}
        y={56}
        width={196}
        height={86}
        rx={9}
        strokeWidth={1.4}
        className={boxClass('ok')}
      />
      <text
        x={552}
        y={82}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        className="fill-emerald-800 dark:fill-emerald-200"
      >
        report_hourly: 1.0s
      </text>
      <text
        x={552}
        y={108}
        textAnchor="middle"
        fontSize={8.2}
        className="fill-slate-700 dark:fill-slate-200"
      >
        گزارش سالم است، ولی خطر در راه است
      </text>
      <rect
        x={30}
        y={170}
        width={620}
        height={128}
        rx={10}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      <text
        x={340}
        y={198}
        textAnchor="middle"
        fontSize={9.2}
        fontWeight={700}
        className="fill-slate-800 dark:fill-slate-100"
      >
        اگر بخش‌ها کم نمی‌شوند، دنبال علت ساختاری بگردید:
      </text>
      <text
        x={340}
        y={226}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-600 dark:fill-slate-300"
      >
        • اندازهٔ دستهٔ درج خیلی کوچک است؟
      </text>
      <text
        x={340}
        y={250}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-600 dark:fill-slate-300"
      >
        • نرخ ورود بخش تازه از ظرفیت دیسک و ادغام بیشتر است؟
      </text>
      <text
        x={340}
        y={274}
        textAnchor="middle"
        fontSize={8.6}
        className="fill-slate-600 dark:fill-slate-300"
      >
        • فضای دیسک یا سهم I/O پس‌زمینه کافی نیست؟
      </text>
      <text
        x={340}
        y={334}
        textAnchor="middle"
        fontSize={8.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        گزارش سریع، پایان ماجرا نیست؛ باید صف پس‌زمینه هم تخلیه شود.
      </text>
    </>
  )
}

function RulesView() {
  const rules = [
    {
      title: 'هفته‌ای یک نگاه به parts',
      sub: 'تعداد و اندازهٔ بخش‌های فعال هر جدول',
      mark: 'ok' as const,
    },
    {
      title: 'TTL هم‌راستا با پارتیشن',
      sub: 'حذف ارزان و قابل پیش‌بینی',
      mark: 'ok' as const,
    },
    {
      title: 'سقف ادغام در بازهٔ حساس',
      sub: 'و بررسی تخلیهٔ صف بعد از آن',
      mark: 'active' as const,
    },
  ]
  return (
    <>
      <Title>سه عادت عملیاتی برای کارهای پس‌زمینه</Title>
      {rules.map((rule, index) => (
        <g key={rule.title}>
          <rect
            x={30}
            y={58 + index * 78}
            width={620}
            height={62}
            rx={9}
            strokeWidth={1.4}
            className={boxClass(rule.mark)}
          />
          <text
            x={52}
            y={84 + index * 78}
            fontSize={9.2}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            {rule.title}
          </text>
          <text
            x={52}
            y={105 + index * 78}
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            {rule.sub}
          </text>
          <text
            x={628}
            y={94 + index * 78}
            textAnchor="end"
            fontSize={8}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {`0${index + 1}`}
          </text>
        </g>
      ))}
      <text
        x={340}
        y={336}
        textAnchor="middle"
        fontSize={8.7}
        className="fill-slate-500 dark:fill-slate-400"
      >
        ad-hoc نیست؛ بخشی از ظرفیت‌سنجی و تقویم عملیاتی سرور است.
      </text>
    </>
  )
}

export function Clickhouse2OperationsExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="در ساعت دو بامداد، سرور چه کارهایی انجام می‌دهد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      context={
        <span>
          analytics.tx · 02:00 batch insert · background merges · TTL 18 months ·
          report_hourly p95
        </span>
      }
      figureLabel="نمودار گام‌به‌گام کارهای پس‌زمینه ClickHouse: ادغام بخش‌ها، TTL، تکثیر در کلاستر و رقابت آن‌ها با گزارش‌های کاربر"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="اعداد این سناریو ساده‌شده‌اند؛ هدف نشان‌دادن رقابت منابع است. نام و مقادیر دقیق تنظیمات پس‌زمینه به نسخه و پیکربندی سرور بستگی دارد."
    >
      {snapshot.mode === 'overview' ? <OverviewView /> : null}
      {snapshot.mode === 'batch' ? <BatchView /> : null}
      {snapshot.mode === 'contention' ? <ContentionView /> : null}
      {snapshot.mode === 'tuning' ? <TuningView /> : null}
      {snapshot.mode === 'ttl' ? <TtlView /> : null}
      {snapshot.mode === 'shape' ? <ShapeView /> : null}
      {snapshot.mode === 'backlog' ? <BacklogView /> : null}
      {snapshot.mode === 'rules' ? <RulesView /> : null}
    </ExplainerFrame>
  )
}
