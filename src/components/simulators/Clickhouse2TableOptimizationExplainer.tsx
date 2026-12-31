import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'sep' | 'sign' | 'measure' | 'unused' | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  variant: number
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        نقطهٔ شروع در سناریوی آموزشی: گزارش هفتگی «تراکنش‌های یک مشتری» هنوز کند
        است. مشتری با <Ltr>customer_id</Ltr> پایدار مشخص می‌شود و کد ملی فقط در سرویس
        هویت به آن تبدیل می‌شود. فرض اندازه‌گیری نمایشی: در{' '}
        <Ltr>system.query_log</Ltr> این الگو هر هفته ده‌ها بار تکرار می‌شود و هر بار
        حدود ۱۲ گیگابایت از دیسک می‌خواند.
      </>
    ),
    mode: 'sep',
    variant: 0,
  },
  {
    caption: (
      <>
        نشانهٔ اول: کوئری روی <Ltr>customer_id</Ltr> فیلتر می‌زند که در{' '}
        <Ltr>ORDER BY</Ltr> جدول پایه یعنی <Ltr>(branch, tx_day, tx_time)</Ltr> نیست.
        تغییر متن کوئری کافی نیست؛ گزینه‌ها جدول دوم با{' '}
        <Ltr>ORDER BY (customer_id, tx_day, tx_time)</Ltr> یا <Ltr>Projection</Ltr>
        است. در این سناریو، بانک آرین جدول دوم <Ltr>tx_by_customer</Ltr> را با{' '}
        <Ltr>Materialized View</Ltr> انتخاب می‌کند.
      </>
    ),
    mode: 'sign',
    variant: 0,
  },
  {
    caption: (
      <>
        نتیجهٔ نشانهٔ اول در این مثال نمایشی: همان گزارش از ۱۲۰ بخش و ۷۲۰ میلیون
        ردیف به ۱ بخش و ۴۰ هزار ردیف می‌رسد؛ این برآورد سناریویی است نه بنچمارک.
        جدول دوم هزینهٔ نوشتن، <Ltr>merge</Ltr>، فضا و بازسازی اصلاحات دارد و فقط
        وقتی توجیه دارد که گزارش پرتکرار باشد و هزینه و معیار سرویس با اندازه‌گیری
        سنجیده شود.
      </>
    ),
    mode: 'sign',
    variant: 1,
  },
  {
    caption: (
      <>
        نشانهٔ دوم: در این سناریو، گزارش‌های گردش ماهانه و فصلی هر بار میلیون‌ها ردیف
        را از جدول پایه جمع می‌زنند. جدول متریک روزانه با{' '}
        <Ltr>SummingMergeTree</Ltr> جمع و شمارش را ذخیره می‌کند. این جدول باید از
        مبنای وضعیت معتبر پر شود؛ <Ltr>SummingMergeTree</Ltr> و{' '}
        <Ltr>Materialized View</Ltr> تکرار یا نسخهٔ قدیمی را حذف نمی‌کنند و اصلاح
        داده نیاز به بازسازی کنترل‌شدهٔ محدودهٔ متأثر دارد.
      </>
    ),
    mode: 'sign',
    variant: 2,
  },
  {
    caption: (
      <>
        نشانهٔ سوم: اگر بیشتر گزارش‌ها به ستون‌های جزئیات سنگین نیاز ندارند، آن‌ها
        را به جدول همراه <Ltr>tx_details</Ltr> با <Ltr>TTL</Ltr> هفت‌روزه منتقل
        می‌کنیم. در این سناریو جدول اصلی باریک‌تر و فشرده‌تر می‌شود؛ اما اگر گزارش‌ها
        زیاد به جزئیات نیاز داشته باشند، جداسازی هزینهٔ <Ltr>JOIN</Ltr> یا خواندن
        دو جدول را اضافه می‌کند.
      </>
    ),
    mode: 'sign',
    variant: 3,
  },
  {
    caption: (
      <>
        اما اصلی‌ترین درس: بهینه‌سازی را حدس نزنید، اندازه بگیرید. این کوئری روی{' '}
        <Ltr>system.query_log</Ltr> نشان می‌دهد کدام الگوها بار واقعی را می‌سازند؛
        بعد با <Ltr>EXPLAIN ESTIMATE</Ltr> تأیید می‌کنید که فیلتر کار می‌کند یا نه.
      </>
    ),
    mode: 'measure',
    variant: 0,
  },
  {
    caption: (
      <>
        در یک سناریوی فرضی، تیمی بدون اندازه‌گیری چند جدول تجمیعی می‌سازد و بعد
        می‌فهمد فقط دو جدول استفاده می‌شوند. هر جدول متریک اضافه، در هر درج و{' '}
        <Ltr>merge</Ltr> هزینه دارد؛ هر جدول بی‌استفاده یعنی هزینهٔ نگهداری بی‌دلیل.
      </>
    ),
    mode: 'unused',
    variant: 0,
  },
  {
    caption: (
      <>
        کار درست این بود که هر جدول تجمیعی از یک گزارش واقعی متولد شود. قبل از ساخت
        جدول جدید بپرسید: کدام گزارش واقعی از آن می‌خواند، چند بار در هفته اجرا
        می‌شود، و چقدر بار دیسک امروز تولید می‌کند؟
      </>
    ),
    mode: 'unused',
    variant: 1,
  },
  {
    caption: (
      <>
        قاعدهٔ نهایی: وقتی <Ltr>query_log</Ltr> و <Ltr>EXPLAIN</Ltr> نشان دادند متن
        کوئری مشکل را حل نمی‌کند، تغییر ساختار جدول را با اندازه‌گیری بسنجید.
        گزینه‌های تغییر متن، جدول دوم یا <Ltr>Projection</Ltr>، جدول متریک، جدول
        همراه، افزایش منابع و «فعلاً هیچ‌کاری نکردن» را کنار هم بگذارید.
      </>
    ),
    mode: 'rule',
    variant: 0,
  },
]

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <path d={`M ${x1} ${y1} L ${x2} ${y2}`} strokeWidth={1.7} strokeDasharray="5 4" className={edgeClass(true)} />
}

function SignView({ variant }: { variant: number }) {
  if (variant === 0) {
    return (
      <>
        <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
          نشانهٔ اول: فیلتر روی ستون خارج از ORDER BY
        </text>
        <rect x={28} y={54} width={286} height={136} rx={8} strokeWidth={1.3} className={boxClass('bad')} />
        <text x={171} y={82} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
          جدول اصلی tx
        </text>
        <text x={46} y={108} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
          ORDER BY (branch, tx_day, tx_time)
        </text>
        <text x={46} y={134} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          WHERE customer_id = ...
        </text>
        <text x={46} y={160} fontSize={8.3} className="fill-rose-700 dark:fill-rose-300">
          ۱۲۰ / ۱۲۰ بخش · ۱۲٫۴ GB (نمایشی)
        </text>

        <Arrow x1={322} y1={122} x2={356} y2={122} />

        <rect x={366} y={54} width={286} height={136} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
        <text x={509} y={82} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
          جدول دوم tx_by_customer
        </text>
        <text x={384} y={108} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
          ORDER BY (customer_id, tx_day, tx_time)
        </text>
        <text x={384} y={134} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          fed by MV (یا Projection)
        </text>
        <text x={384} y={160} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
          ۱ / ۱۲۰ بخش · ۱٫۲ MB (نمایشی)
        </text>

        <rect x={28} y={212} width={624} height={56} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
        <text x={46} y={236} fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
          برای گزارش پرتکرار، جدول دوم (یا Projection) گزینه‌ی آزمون‌شدنی است؛ هزینه‌اش را اندازه بگیریم.
        </text>
        <text x={46} y={256} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
          تغییر متن کوئری روی جدول اصلی هیچ بخشی را حذف نمی‌کند.
        </text>
      </>
    )
  }
  if (variant === 1) {
    return (
      <>
        <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
          نتیجهٔ نمایشی: از جدول پایه به جدول دوم
        </text>
        <rect x={28} y={54} width={286} height={132} rx={8} strokeWidth={1.3} className={boxClass('bad')} />
        <text x={171} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
          قبل: جدول خام
        </text>
        <text x={46} y={112} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          ۱۲۰ بخش · ۷۲۰M ردیف
        </text>
        <text x={46} y={138} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          ۱۲٫۴ GB خواندن · در مثال: چند ثانیه (نمایشی)
        </text>
        <text x={46} y={164} fontSize={8.5} className="fill-rose-700 dark:fill-rose-300">
          گزارش مشتری کند بود و معیار سرویس را از دست می‌داد
        </text>

        <Arrow x1={322} y1={120} x2={356} y2={120} />

        <rect x={366} y={54} width={286} height={132} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
        <text x={509} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
          بعد: جدول دوم
        </text>
        <text x={384} y={112} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          ۱ بخش · ۴۰K ردیف
        </text>
        <text x={384} y={138} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
          ۱٫۲ MB خواندن · کمتر (نمایشی)
        </text>
        <text x={384} y={164} fontSize={8.5} className="fill-emerald-700 dark:fill-emerald-300">
          در این مثال، خواندن بسیار کمتر
        </text>

        <rect x={28} y={210} width={624} height={54} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
        <text x={46} y={234} fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
          معیار: اگر بار گزارش در query_log دیده می‌شود و فیلترش پیشوند کلید نیست، جدول دوم توجیه دارد.
        </text>
        <text x={46} y={254} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
          برای گزارش یک‌بارمصرف، چنین جدولی نسازید.
        </text>
      </>
    )
  }
  if (variant === 2) {
    return (
      <>
        <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
          نشانهٔ دوم: تجمیع بازه‌های بزرگ روی دادهٔ خام
        </text>
        <rect x={28} y={54} width={252} height={140} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
        <text x={154} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
          tx (مبنای معتبر)
        </text>
        <text x={44} y={110} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          ۷۲۰M ردیف · ۱۲۰ بخش
        </text>
        <text x={44} y={136} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          در مثال، گزارش نودروزه هر بار
        </text>
        <text x={44} y={158} fontSize={8.3} className="fill-rose-700 dark:fill-rose-300">
          میلیون‌ها ردیف جمع می‌زند
        </text>
        <text x={44} y={180} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
          در مثال: چند ثانیه
        </text>

        <Arrow x1={288} y1={124} x2={340} y2={124} />

        <rect x={350} y={54} width={302} height={140} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
        <text x={501} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
          tx_daily_metric (SummingMergeTree)
        </text>
        <text x={366} y={110} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          ۲٫۷K ردیف · جمع و شمارش (نمایشی)
        </text>
        <text x={366} y={136} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
          گزارش نودروزه از جدول کوچک
        </text>
        <text x={366} y={158} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
          در مثال: کمتر
        </text>
        <text x={366} y={180} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
          MV از مبنای معتبر + بازسازی اصلاحات
        </text>

        <rect x={28} y={216} width={624} height={52} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
        <text x={46} y={240} fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
          جدول متریک باید از مبنای معتبر پر و جمع‌پذیر باشد: جمع و شمارش، صورت و مخرج، یا AggregateFunction state.
        </text>
        <text x={46} y={258} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
          هر جدول متریک از یک گزارش واقعی متولد می‌شود، نه از حدس.
        </text>
      </>
    )
  }
  return (
    <>
      <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        نشانهٔ سوم: ستون‌های سنگین کم‌مصرف
      </text>
      <rect x={28} y={54} width={286} height={142} rx={8} strokeWidth={1.3} className={boxClass('bad')} />
      <text x={171} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        یک جدول پهن
      </text>
      <text x={46} y={110} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx_id, tx_time, branch, ...
      </text>
      <text x={46} y={134} fontSize={8.3} className="fill-rose-700 font-mono dark:fill-rose-300">
        payload String · details String
      </text>
      <text x={46} y={160} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        جزئیات سنگین در همهٔ گزارش‌ها
      </text>
      <text x={46} y={182} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        حجم زیاد، استفادهٔ کم
      </text>

      <Arrow x1={322} y1={124} x2={356} y2={124} />

      <rect x={366} y={54} width={286} height={142} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
      <text x={509} y={80} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        جدول اصلی باریک + جدول همراه
      </text>
      <text x={384} y={106} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx: ستون‌های گزارش‌ها
      </text>
      <text x={384} y={130} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx_details: payload, details
      </text>
      <text x={384} y={156} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        TTL tx_day + INTERVAL 7 DAY
      </text>
      <text x={384} y={180} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        فقط برای دیدن جزئیات یک تراکنش
      </text>

      <rect x={28} y={216} width={624} height={52} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      <text x={46} y={240} fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
        در این مثال، جدول اصلی باریک‌تر و فشرده‌تر می‌شود؛ اگر گزارش‌ها به جزئیات نیاز داشته باشند، هزینه‌ی جداسازی را بسنجید.
      </text>
      <text x={46} y={258} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        جزئیات سنگین فقط وقتی خوانده می‌شود که واقعاً لازم باشد.
      </text>
    </>
  )
}

function MeasureView() {
  const rows = [
    ['hash A', '280', '868 GB', 'گزارش بازهٔ بزرگ از tx'],
    ['hash B', '1200', '36 GB', 'SELECT * در کد تولیدی'],
    ['hash C', '3400', '27 GB', 'JOIN جدول شعبه در گزارش'],
    ['hash D', '9800', '2.4 GB', 'داشبورد روی جدول متریک'],
  ]
  return (
    <>
      <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        قدم اول: system.query_log — چه چیزی واقعاً سنگین است؟ (اعداد نمایشی)
      </text>
      <rect x={28} y={52} width={624} height={30} rx={6} strokeWidth={1.1} className={boxClass('active')} />
      {['hash', 'runs', 'total_bytes', 'pattern'].map((header, index) => (
        <text
          key={header}
          x={[42, 130, 208, 306][index]}
          y={72}
          fontSize={7.8}
          fontWeight={700}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          {header}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = 90 + rowIndex * 32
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
                x={[42, 130, 208, 306][cellIndex]}
                y={y + 18}
                fontSize={7.7}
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
      <rect x={28} y={228} width={624} height={44} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
      <text x={46} y={254} fontSize={8.6} className="fill-slate-700 dark:fill-slate-200">
        بعد از پیدا کردن الگوی سنگین، با EXPLAIN ESTIMATE تأیید کنید کدام فیلتر کار می‌کند و بعد تصمیم ساختاری بگیرید.
      </text>
    </>
  )
}

function UnusedView({ variant }: { variant: number }) {
  const metricTables = [
    { name: 'tx_daily_branch', used: true },
    { name: 'tx_hourly_channel', used: true },
    { name: 'tx_amount_type', used: false },
    { name: 'tx_weekly_region', used: false },
    { name: 'tx_daily_channel', used: false },
    { name: 'tx_monthly_type', used: false },
  ]
  const usedTables = [
    { name: 'tx_daily_branch', note: 'گزارش گردش روزانه · ۴۰ بار در هفته' },
    { name: 'tx_hourly_channel', note: 'داشبورد کانال · ۱۲۰ بار در هفته' },
  ]
  return (
    <>
      <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {variant === 0
          ? 'بازسازی بدون اندازه‌گیری: شش جدول متریک، دو تای پراستفاده'
          : 'کار درست: هر جدول متریک از یک گزارش واقعی متولد شود'}
      </text>

      {variant === 0 ? (
        <>
          {metricTables.map((table, index) => {
            const col = index % 3
            const row = Math.floor(index / 3)
            const x = 28 + col * 210
            const y = 58 + row * 78
            const used = table.used
            return (
              <g key={table.name}>
                <rect
                  x={x}
                  y={y}
                  width={196}
                  height={62}
                  rx={8}
                  strokeWidth={1.3}
                  className={boxClass(used ? 'ok' : 'bad')}
                />
                <text x={x + 98} y={y + 26} textAnchor="middle" fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
                  {table.name}
                </text>
                <text x={x + 98} y={y + 46} textAnchor="middle" fontSize={7.6} className={used ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-rose-700 dark:fill-rose-300'}>
                  {used ? 'استفاده می‌شود' : 'بی‌استفاده · حذف شود'}
                </text>
              </g>
            )
          })}
          <text x={30} y={258} fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
            هر جدول بی‌استفاده در هر درج و merge هزینه دارد؛ دیسک و تأخیر درج را هدر می‌دهد.
          </text>
        </>
      ) : (
        <>
          {usedTables.map((table, index) => (
            <g key={table.name}>
              <rect
                x={28}
                y={58 + index * 78}
                width={624}
                height={62}
                rx={8}
                strokeWidth={1.3}
                className={boxClass('ok')}
              />
              <text x={46} y={84 + index * 78} fontSize={8.5} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
                {table.name}
              </text>
              <text x={46} y={106 + index * 78} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
                {table.note}
              </text>
            </g>
          ))}
          <text x={30} y={236} fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
            قبل از ساخت جدول جدید بپرسید: کدام گزارش واقعی، چند بار در هفته، و چقدر بار دیسک؟
          </text>
        </>
      )}
    </>
  )
}

function RuleView() {
  return (
    <>
      <text x={30} y={38} fontSize={9.5} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        چک‌لیست تصمیم در ClickHouse
      </text>
      {[
        ['اندازه بگیر', 'system.query_log → read_bytes, read_rows, duration'],
        ['تأیید کن', 'EXPLAIN ESTIMATE → فیلتر چند بخش را حذف کرد؟'],
        ['تصمیم بگیر', 'گزینه‌ها: هیچ‌کاری · تغییر متن · مدل داده · متریک · منابع'],
        ['سبک کن', 'ستون‌های سنگین کم‌مصرف → جدول همراه یا TTL کوتاه‌تر'],
      ].map(([title, detail], index) => (
        <g key={title}>
          <rect
            x={28}
            y={56 + index * 52}
            width={624}
            height={42}
            rx={8}
            strokeWidth={1.2}
            className={boxClass(index === 2 ? 'active' : 'idle')}
          />
          <text x={46} y={82 + index * 52} fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
            {title}
          </text>
          <text x={176} y={82 + index * 52} fontSize={8.3} className="fill-slate-600 dark:fill-slate-300">
            {detail}
          </text>
        </g>
      ))}
      <text x={30} y={288} fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        اگر تغییر متن کوئری خواندن را کافی کم کرد، جدول را عوض نکنید؛ تغییر ساختار را با query_log و EXPLAIN بسنجید.
      </text>
    </>
  )
}

export function Clickhouse2TableOptimizationExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چه زمانی بهینه‌سازی با تغییر ساختار جدول حل می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="سه نشانهٔ تغییر ساختار جدول: جدول دوم با ORDER BY مناسب، جدول متریک برای بازه‌های بزرگ، جدول همراه برای جزئیات سنگین؛ و اندازه‌گیری با query_log"
      viewBox="0 0 680 300"
      minWidth={630}
      context={
        <span>
          query_log → EXPLAIN ESTIMATE → second table / metric table / companion table
        </span>
      }
      footnote="سناریوی آموزشی بانک آرین و اعداد نمایشی‌اند، نه بنچمارک؛ معیار تصمیم، بار واقعی گزارش‌ها در query_log و سنجش هزینه است."
    >
      {snapshot.mode === 'sep' ? (
        <>
          <text x={30} y={36} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
            گزارش مشتری: نقطهٔ شروع
          </text>
          <rect x={28} y={56} width={286} height={140} rx={8} strokeWidth={1.3} className={boxClass('warn')} />
          <text x={171} y={84} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
            فرض سناریو: ده‌ها اجرا در هفته
          </text>
          <text x={46} y={112} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
            هر اجرا: حدود ۱۲ گیگابایت (نمایشی)
          </text>
          <text x={46} y={136} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
            از ۱۲۰ بخش جدول خام
          </text>
          <text x={46} y={164} fontSize={8.4} className="fill-amber-700 dark:fill-amber-300">
            نتیجه: گزارش کند، صف بازبینی
          </text>
          <rect x={366} y={56} width={286} height={140} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
          <text x={509} y={84} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
            سؤال قبل از تغییر
          </text>
          <text x={384} y={112} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
            ۱. فیلتر روی چه ستونی است؟
          </text>
          <text x={384} y={136} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
            ۲. آن ستون در ORDER BY هست؟
          </text>
          <text x={384} y={160} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
            ۳. بازه گزارش چقدر بزرگ است؟
          </text>
          <rect x={28} y={216} width={624} height={54} rx={8} strokeWidth={1.2} className={boxClass('idle')} />
          <text x={46} y={240} fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
            گاهی تغییر جدول تنها راه است؛ اما اول گزینه‌های ارزان‌تر و «فعلاً هیچ‌کاری نکردن» را بسنجید.
          </text>
          <text x={46} y={260} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
            سه نشانهٔ این تصمیم را در گام‌های بعد می‌بینیم.
          </text>
        </>
      ) : null}
      {snapshot.mode === 'sign' ? <SignView variant={snapshot.variant} /> : null}
      {snapshot.mode === 'measure' ? <MeasureView /> : null}
      {snapshot.mode === 'unused' ? <UnusedView variant={snapshot.variant} /> : null}
      {snapshot.mode === 'rule' ? <RuleView /> : null}
    </ExplainerFrame>
  )
}
