import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'upgrade-plan'
  | 'upgrade-staging'
  | 'upgrade-rolling'
  | 'upgrade-done'
  | 'incident-fresh'
  | 'incident-log'
  | 'incident-parts'
  | 'incident-disk'
  | 'incident-fix'
  | 'incident-rules'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  stage: 0 | 1
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        اعلان نسخهٔ تازه آمده. قبل از هر کاری، نسخهٔ فعلی سرور، کلاینت و{' '}
        <Ltr>Keeper</Ltr> را ثبت کنید و تغییرات ناسازگار بین مبدأ و مقصد را
        بخوانید. سپس نسخهٔ جدید را روی محیط تمرینی با کپی دادهٔ واقعی‌نما و همان
        کوئری‌های گزارش امتحان کنید. ارتقا از لحظهٔ تست شروع می‌شود، نه لحظهٔ نصب.
      </>
    ),
    mode: 'upgrade-plan',
    stage: 0,
  },
  {
    caption: (
      <>
        روی محیط تمرینی، همان ۱۲ گزارش روی نسخهٔ قدیم و جدید اجرا شد. ۱۱ گزارش
        عدد یکسان دادند، اما <Ltr>daily_balance</Ltr> اختلاف ۰٫۰۱٪ نشان داد. تا
        ریشهٔ این اختلاف توضیح داده نشود، ارتقا متوقف است؛ چون گزارش‌های بانک
        نباید بعد از ارتقا عدد دیگری بدهند.
      </>
    ),
    mode: 'upgrade-staging',
    stage: 0,
  },
  {
    caption: (
      <>
        بعد از رفع ابهام، ارتقای <Ltr>Rolling</Ltr> شروع می‌شود: یک{' '}
        <Ltr>replica</Ltr> از یک شارد را از ترافیک خارج می‌کنید، صف تکثیر و ظرفیت
        عضوهای دیگر را بررسی می‌کنید، ارتقا می‌دهید و برمی‌گردانید. اگر
        <Ltr>insert_quorum</Ltr> روی «هر دو replica» تنظیم باشد، این روش بدون
        توقف نوشتن ممکن نیست و باید پنجرهٔ نگهداری در نظر بگیرید.
      </>
    ),
    mode: 'upgrade-rolling',
    stage: 0,
  },
  {
    caption: (
      <>
        بعد از ارتقای همهٔ اعضا، فقط به <Ltr>SELECT version()</Ltr> اکتفا نکنید:
        گزارش‌های مقایسه‌ای باید یکسان باشند، تأخیر تکثیر صفر یا قابل قبول باشد،
        صف‌ها تخلیه شده باشند و نرخ خطا بالا نرفته باشد. تا وقتی اختلاف
        توضیح‌داده‌نشده‌ای هست، عضو بعدی را عوض نکنید.
      </>
    ),
    mode: 'upgrade-done',
    stage: 0,
  },
  {
    caption: (
      <>
        حالا یک حادثه: ساعت ۰۲:۰۷ گزارش صبح نیامده. قدم اول چک‌لیست، تأیید تازگی
        داده و پیدا کردن لایهٔ ایستاده است. منبع <Ltr>PostgreSQL</Ltr> تا{' '}
        <Ltr>02:06</Ltr> سالم است، <Ltr>lag</Ltr> کافکا ۶۰٬۰۰۰ و در حال رشد است و
        آخرین تراکنش <Ltr>ClickHouse</Ltr> در <Ltr>01:47</Ltr> مانده؛ پس مشکل از
        منبع یا خود <Ltr>ClickHouse</Ltr> نیست، مصرف‌کننده یا مسیر بعد از کافکا
        گیر کرده است.
      </>
    ),
    mode: 'incident-fresh',
    stage: 1,
  },
  {
    caption: (
      <>
        قدم دوم: <Ltr>system.query_log</Ltr> و وضعیت مصرف‌کنندهٔ کافکا را ببینید.
        آخرین خطا <Ltr>Not enough space</Ltr> است و نوشتن از کافکا از ساعت{' '}
        <Ltr>01:47</Ltr> متوقف شده. همین یک خطا جهت عیب‌یابی را از «شبکه» و
        «کافکا» به «فضای دیسک <Ltr>ClickHouse</Ltr>» تغییر می‌دهد.
      </>
    ),
    mode: 'incident-log',
    stage: 1,
  },
  {
    caption: (
      <>
        قدم سوم: تعداد بخش‌ها و صف ادغام را در <Ltr>system.parts</Ltr> و{' '}
        <Ltr>system.merges</Ltr> ببینید. جدول <Ltr>tx</Ltr> فقط ۳ بخش فعال دارد
        و هیچ ادغامی در جریان نیست؛ پس این بار مشکل از بخش‌های ریز یا{' '}
        <Ltr>Too many parts</Ltr> نیست. اما توقف ادغام‌ها خودش نشانه‌ای از کمبود
        فضا یا منبع است.
      </>
    ),
    mode: 'incident-parts',
    stage: 1,
  },
  {
    caption: (
      <>
        قدم چهارم: فضای دیسک و حافظه. دیسک <Ltr>default</Ltr> از حدود ۲٫۲ ترابایت
        فقط ۱۸ گیگابایت خالی دارد. <Ltr>system.query_log</Ltr> با ۳۸۰ گیگابایت رشد
        بی‌سقف دارد؛ جدول پایشی که هیچ‌کس عمرش را محدود نکرده بود. ریشهٔ حادثه پیدا
        شد.
      </>
    ),
    mode: 'incident-disk',
    stage: 1,
  },
  {
    caption: (
      <>
        قدم پنجم: کلاستر و <Ltr>Keeper</Ltr> را بررسی کنید؛ اینجا هر دو سالم‌اند.
        برای رفع حادثه، عمر <Ltr>query_log</Ltr> را به ۱۴ روز محدود می‌کنیم، فضای
        دیسک آزاد می‌شود، مصرف‌کننده دوباره راه می‌افتد و <Ltr>lag</Ltr> تا صفر
        تخلیه می‌شود. بعد از حادثه هم باید ریشه را ثبت و قاعدهٔ نگهداری را به
        چک‌لیست اضافه کنید.
      </>
    ),
    mode: 'incident-fix',
    stage: 1,
  },
  {
    caption: (
      <>
        چک‌لیست حادثه را حفظ کنید: تازگی داده و لایهٔ ایستاده، <Ltr>query_log</Ltr>{' '}
        برای کوئری سنگین یا خطادار، بخش‌ها و صف ادغام، فضای دیسک و حافظه، و
        کلاستر و هماهنگ‌کننده. در این سناریو هم شواهد اصلی در همان دو قدم اول پیدا می‌شوند؛
        به شرطی که کوئری‌ها و دسترسی‌ها از قبل آماده باشند.
      </>
    ),
    mode: 'incident-rules',
    stage: 1,
  },
]

const STAGES = [
  { label: '۱ · ارتقای نسخه', start: 0 },
  { label: '۲ · پاسخ به حادثه', start: 4 },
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

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={1.7}
      strokeDasharray="5 3"
      className={edgeClass(true)}
    />
  )
}

function UpgradePlanView() {
  const checks = [
    { label: 'نسخهٔ فعلی سرور، کلاینت و Keeper ثبت شد', status: '۲۵٫۸', mark: 'ok' as const },
    { label: 'یادداشت انتشار و تغییرات ناسازگار بررسی شد', status: 'بررسی شد', mark: 'ok' as const },
    { label: 'تست روی محیط تمرینی با داده و کوئری واقعی', status: 'در جریان', mark: 'active' as const },
  ]
  return (
    <>
      <Title>قبل از ارتقا — نسخه‌ها را ثبت و مسیر را بررسی کن</Title>
      <rect x={30} y={52} width={292} height={64} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>نسخه فعلی</title>
      </rect>
      <text x={176} y={77} textAnchor="middle" fontSize={8.7} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        نسخهٔ فعلی
      </text>
      <text x={176} y={101} textAnchor="middle" fontSize={8.4} className="fill-slate-700 font-mono dark:fill-slate-200">
        ClickHouse 25.8 · Keeper 25.8
      </text>
      <Arrow x1={324} y1={84} x2={356} y2={84} />
      <rect x={358} y={52} width={292} height={64} rx={9} strokeWidth={1.4} className={boxClass('active')}>
        <title>نسخه مقصد</title>
      </rect>
      <text x={504} y={77} textAnchor="middle" fontSize={8.7} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        نسخهٔ مقصد
      </text>
      <text x={504} y={101} textAnchor="middle" fontSize={8.4} className="fill-slate-700 font-mono dark:fill-slate-200">
        ClickHouse 26.3 · Keeper 26.3
      </text>
      {checks.map((check, index) => {
        const y = 136 + index * 60
        return (
          <g key={check.label}>
            <rect x={30} y={y} width={620} height={48} rx={8} strokeWidth={1.3} className={boxClass(check.mark)}>
              <title>{check.label}</title>
            </rect>
            <text x={50} y={y + 29} fontSize={8.6} className="fill-slate-800 dark:fill-slate-100">
              {`${index + 1}) ${check.label}`}
            </text>
            <text
              x={630}
              y={y + 29}
              textAnchor="end"
              fontSize={8.3}
              fontWeight={700}
              className={
                check.mark === 'ok'
                  ? 'fill-emerald-700 dark:fill-emerald-300'
                  : 'fill-primary-700 dark:fill-primary-300'
              }
            >
              {check.status}
            </text>
          </g>
        )
      })}
      <text x={340} y={348} textAnchor="middle" fontSize={8.6} className="fill-slate-600 dark:fill-slate-300">
        ترتیب ارتقای Keeper و سرورها و سازگاری نسخه‌ها را از یادداشت انتشار همان نسخه بگیرید.
      </text>
      <text x={340} y={370} textAnchor="middle" fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        یک نسخهٔ آزمایشی بدون داده‌ی واقعی، ریسک را کم نمی‌کند؛ فقط توهم امنیت می‌دهد.
      </text>
    </>
  )
}

function UpgradeStagingView() {
  const rows = [
    { name: 'report_daily', old: '12.40s · 48,235,120,000', next: '12.42s · 48,235,120,000', mark: 'ok' as const },
    { name: 'report_hourly', old: '0.91s · 1,204', next: '0.90s · 1,204', mark: 'ok' as const },
    { name: 'daily_balance', old: '3.20s · 998,100,000', next: '3.18s · 998,000,000', mark: 'bad' as const },
  ]
  return (
    <>
      <Title>تست روی محیط تمرینی — گزارش‌ها باید همان عدد را بدهند</Title>
      <rect x={30} y={52} width={620} height={38} rx={7} strokeWidth={1.2} className={boxClass('active')}>
        <title>سرستون‌ها</title>
      </rect>
      <text x={118} y={76} textAnchor="middle" fontSize={8.2} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        report
      </text>
      <text x={336} y={76} textAnchor="middle" fontSize={8.2} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        25.8
      </text>
      <text x={548} y={76} textAnchor="middle" fontSize={8.2} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        26.3
      </text>
      {rows.map((row, index) => {
        const y = 104 + index * 56
        return (
          <g key={row.name}>
            <rect x={30} y={y} width={620} height={46} rx={8} strokeWidth={1.3} className={boxClass(row.mark)}>
              <title>{row.name}</title>
            </rect>
            <text x={118} y={y + 28} textAnchor="middle" fontSize={8.2} className="fill-slate-800 font-mono dark:fill-slate-100">
              {row.name}
            </text>
            <text x={336} y={y + 28} textAnchor="middle" fontSize={7.6} className="fill-slate-700 font-mono dark:fill-slate-200">
              {row.old}
            </text>
            <text x={548} y={y + 28} textAnchor="middle" fontSize={7.6} className="fill-slate-700 font-mono dark:fill-slate-200">
              {row.next}
            </text>
          </g>
        )
      })}
      <rect x={30} y={286} width={620} height={72} rx={10} strokeWidth={1.5} className={boxClass('bad')}>
        <title>توقف ارتقا</title>
      </rect>
      <text x={340} y={312} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        11 گزارش یکسان، 1 گزارش متفاوت → ارتقا متوقف است
      </text>
      <text x={340} y={338} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        باید ریشهٔ اختلاف daily_balance توضیح داده شود؛ نه با نادیده گرفتن، نه با گرد کردن.
      </text>
      <text x={340} y={374} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        رفتار خواندن، تجمیع و توابع می‌تواند بین نسخه‌ها تغییر کند.
      </text>
    </>
  )
}

function UpgradeRollingView() {
  const nodes = [
    { label: 'shard 1 · r1', version: '26.3', mark: 'ok' as const, x: 56, y: 104 },
    { label: 'shard 1 · r2', version: '25.8', mark: 'idle' as const, x: 56, y: 190 },
    { label: 'shard 2 · r1', version: '25.8', mark: 'idle' as const, x: 384, y: 104 },
    { label: 'shard 2 · r2', version: '25.8', mark: 'idle' as const, x: 384, y: 190 },
  ]
  return (
    <>
      <Title>ارتقای Rolling — یکی‌یکی، با بررسی قبل و بعد</Title>
      <text x={196} y={76} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۱
      </text>
      <text x={524} y={76} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۲
      </text>
      {nodes.map((node) => (
        <g key={node.label}>
          <rect x={node.x} y={node.y} width={280} height={64} rx={9} strokeWidth={1.4} className={boxClass(node.mark)}>
            <title>{node.label}</title>
          </rect>
          <text x={node.x + 20} y={node.y + 25} fontSize={8.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
            {node.label}
          </text>
          <text x={node.x + 20} y={node.y + 47} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
            از ترافیک خارج شد، صف و ظرفیت بررسی شد، ارتقا یافت
          </text>
          <text
            x={node.x + 264}
            y={node.y + 36}
            textAnchor="end"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            {node.version}
          </text>
        </g>
      ))}
      <rect x={30} y={280} width={620} height={76} rx={10} strokeWidth={1.4} className={boxClass('warn')}>
        <title>نکته quorum</title>
      </rect>
      <text x={340} y={306} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        اگر insert_quorum روی هر دو replica باشد، خروج یکی نوشتن را متوقف می‌کند.
      </text>
      <text x={340} y={332} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        در این حالت Rolling بدون وقفه ممکن نیست؛ پنجرهٔ نگهداری یا تغییر موقت quorum لازم است.
      </text>
      <text x={340} y={372} textAnchor="middle" fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        تا وقتی اختلاف توضیح‌داده‌نشده‌ای هست، عضو بعدی را ارتقا ندهید.
      </text>
    </>
  )
}

function UpgradeDoneView() {
  const checks = [
    { label: 'SELECT version() → 26.3 روی همهٔ اعضا', mark: 'ok' as const },
    { label: '۱۲ گزارش مقایسه‌ای یکسان', mark: 'ok' as const },
    { label: 'تأخیر تکثیر و صف‌ها در محدودهٔ سالم', mark: 'ok' as const },
    { label: 'نرخ خطا و حافظه بدون افزایش غیرمنتظره', mark: 'ok' as const },
  ]
  return (
    <>
      <Title>بعد از ارتقا — سلامت و اعداد را تأیید کن</Title>
      {checks.map((check, index) => {
        const y = 56 + index * 62
        return (
          <g key={check.label}>
            <rect x={30} y={y} width={620} height={48} rx={8} strokeWidth={1.3} className={boxClass(check.mark)}>
              <title>{check.label}</title>
            </rect>
            <text x={50} y={y + 29} fontSize={8.6} className="fill-slate-800 dark:fill-slate-100">
              {`${index + 1}) ${check.label}`}
            </text>
            <text x={630} y={y + 29} textAnchor="end" fontSize={8.6} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
              ✓
            </text>
          </g>
        )
      })}
      <rect x={30} y={318} width={620} height={46} rx={9} strokeWidth={1.3} className={boxClass('active')}>
        <title>پایان ارتقا</title>
      </rect>
      <text x={340} y={346} textAnchor="middle" fontSize={8.9} className="fill-primary-800 dark:fill-primary-200">
        ارتقا وقتی تمام است که گزارش‌ها و پایش پس از آن سالم باشند، نه وقتی بسته نصب شد.
      </text>
    </>
  )
}

function IncidentFreshView() {
  return (
    <>
      <Title>حادثه ۰۲:۰۷ — گزارش صبح نیامده؛ کدام لایه ایستاده؟</Title>
      <rect x={30} y={56} width={190} height={104} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>PostgreSQL</title>
      </rect>
      <text x={125} y={84} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        منبع: PostgreSQL
      </text>
      <text x={125} y={110} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        last tx: 02:06
      </text>
      <text x={125} y={134} textAnchor="middle" fontSize={8.1} className="fill-emerald-700 dark:fill-emerald-300">
        سالم ✓
      </text>
      <Arrow x1={222} y1={108} x2={250} y2={108} />
      <rect x={254} y={56} width={190} height={104} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>Kafka</title>
      </rect>
      <text x={349} y={84} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        Kafka
      </text>
      <text x={349} y={110} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        lag: 60,000 ↑
      </text>
      <text x={349} y={134} textAnchor="middle" fontSize={8.1} className="fill-rose-700 dark:fill-rose-300">
        در حال رشد ✗
      </text>
      <Arrow x1={446} y1={108} x2={474} y2={108} />
      <rect x={478} y={56} width={172} height={104} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>ClickHouse</title>
      </rect>
      <text x={564} y={84} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        ClickHouse
      </text>
      <text x={564} y={110} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        last tx: 01:47
      </text>
      <text x={564} y={134} textAnchor="middle" fontSize={8.1} className="fill-rose-700 dark:fill-rose-300">
        ۲۰ دقیقه عقب ✗
      </text>
      <rect x={30} y={186} width={620} height={114} rx={10} strokeWidth={1.5} className={boxClass('bad')}>
        <title>لایه ایستاده</title>
      </rect>
      <text x={340} y={214} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        تازگی داده در ClickHouse: 20 دقیقه — انتظار: حداکثر ۱ دقیقه
      </text>
      <text x={340} y={242} textAnchor="middle" fontSize={8.6} className="fill-slate-700 dark:fill-slate-200">
        منبع سالم است و Kafka پیام دارد؛ پس لایهٔ ایستاده بین Kafka و ClickHouse است.
      </text>
      <text x={340} y={268} textAnchor="middle" fontSize={8.6} className="fill-slate-700 dark:fill-slate-200">
        مصرف‌کننده یا نوشتن در جدول مقصد متوقف شده؛ قدم بعدی: لاگ کوئری و مصرف‌کننده.
      </text>
      <text x={340} y={340} textAnchor="middle" fontSize={8.6} className="fill-slate-600 dark:fill-slate-300">
        قدم ۱ چک‌لیست: تازگی داده و تعیین لایهٔ ایستاده — بیشتر حادثه‌ها همین‌جا جهت می‌گیرند.
      </text>
    </>
  )
}

function IncidentLogView() {
  return (
    <>
      <Title>قدم ۲ — system.query_log و system.kafka_consumers</Title>
      <rect x={30} y={52} width={300} height={208} rx={10} strokeWidth={1.4} className={boxClass('bad')}>
        <title>system.query_log</title>
      </rect>
      <text x={180} y={80} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        system.query_log
      </text>
      <text x={48} y={110} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        type: ExceptionWhileProcessing
      </text>
      <text x={48} y={132} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        query: INSERT INTO analytics.tx
      </text>
      <text x={48} y={154} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        FROM analytics.tx_kafka
      </text>
      <text x={48} y={180} fontSize={7.8} className="fill-rose-700 font-mono dark:fill-rose-300">
        Code: 243. Not enough space
      </text>
      <text x={48} y={206} fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        last error: 01:47:12
      </text>
      <text x={48} y={236} fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        heavy query هم دارد: report_national_id 14s
      </text>
      <rect x={350} y={52} width={300} height={208} rx={10} strokeWidth={1.4} className={boxClass('bad')}>
        <title>system.kafka_consumers</title>
      </rect>
      <text x={500} y={80} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        system.kafka_consumers
      </text>
      <text x={368} y={110} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        table: analytics.tx_kafka
      </text>
      <text x={368} y={132} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        last_poll_time: 01:47:10
      </text>
      <text x={368} y={154} fontSize={7.8} className="fill-slate-800 font-mono dark:fill-slate-100">
        num_messages_read: stopped
      </text>
      <text x={368} y={180} fontSize={7.8} className="fill-rose-700 font-mono dark:fill-rose-300">
        last_error: Not enough space
      </text>
      <text x={368} y={206} fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        lag: 60,000 و در حال رشد
      </text>
      <text x={368} y={236} fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        نوشتن از لحظهٔ خطا متوقف شده است
      </text>
      <rect x={30} y={280} width={620} height={76} rx={10} strokeWidth={1.4} className={boxClass('warn')}>
        <title>نتیجه قدم دوم</title>
      </rect>
      <text x={340} y={306} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        خطا از نوع «فضای دیسک» است، نه «مشکل کافکا» یا «شبکه».
      </text>
      <text x={340} y={332} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        لاگ کوئری و آخرین خطای مصرف‌کننده، مسیر عیب‌یابی را از حدس جدا می‌کنند.
      </text>
      <text x={340} y={372} textAnchor="middle" fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        کوئری سنگین هم اگر در لاگ باشد، برای بررسی جداگانه علامت‌گذاری می‌شود؛ اما ریشهٔ این حادثه نیست.
      </text>
    </>
  )
}

function IncidentPartsView() {
  return (
    <>
      <Title>قدم ۳ — system.parts و system.merges</Title>
      <rect x={30} y={56} width={292} height={110} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>active parts</title>
      </rect>
      <text x={176} y={86} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        analytics.tx — active parts
      </text>
      <text x={176} y={124} textAnchor="middle" fontSize={18} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        3
      </text>
      <text x={176} y={150} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        تعداد بخش‌ها طبیعی است
      </text>
      <rect x={358} y={56} width={292} height={110} rx={9} strokeWidth={1.4} className={boxClass('warn')}>
        <title>running merges</title>
      </rect>
      <text x={504} y={86} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        system.merges
      </text>
      <text x={504} y={124} textAnchor="middle" fontSize={18} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        0
      </text>
      <text x={504} y={150} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        ادغامی در حال اجرا نیست
      </text>
      <rect x={30} y={188} width={620} height={92} rx={10} strokeWidth={1.4} className={boxClass('idle')}>
        <title>نتیجه بررسی parts</title>
      </rect>
      <text x={340} y={216} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        این بار Too many parts یا صف طولانی merge نداریم.
      </text>
      <text x={340} y={244} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        اما توقف کامل ادغام‌ها در ساعتی که درج دارد، خودش یک نشانه است:
      </text>
      <text x={340} y={268} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        معمولاً دیسک پر یا منبع ناکافی مانع شروع کار پس‌زمینه شده است.
      </text>
      <text x={340} y={330} textAnchor="middle" fontSize={8.6} className="fill-slate-700 dark:fill-slate-200">
        اگر بخش‌ها زیاد بودند، سراغ درج‌های ریز و ظرفیت ادغام می‌رفتیم؛ اینجا نه.
      </text>
      <text x={340} y={360} textAnchor="middle" fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        قدم ۴ چک‌لیست: فضای دیسک و حافظه.
      </text>
    </>
  )
}

function IncidentDiskView() {
  return (
    <>
      <Title>قدم ۴ — system.disks: دیسک تقریباً پر است</Title>
      <rect x={30} y={54} width={620} height={92} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>وضعیت دیسک</title>
      </rect>
      <text x={48} y={80} fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        default: 2,182 GiB استفاده‌شده از 2,200 GiB — فقط 18 GiB آزاد (99%)
      </text>
      <rect x={48} y={94} width={584} height={30} rx={6} strokeWidth={1.1} className={boxClass('idle')}>
        <title>نوار دیسک</title>
      </rect>
      <rect x={50} y={96} width={574} height={26} rx={5} className="fill-rose-400 dark:fill-rose-500" />
      <text x={340} y={114} textAnchor="middle" fontSize={8} fontWeight={700} className="fill-white">
        used 2,182 GiB
      </text>
      <rect x={30} y={164} width={620} height={114} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>مصرف‌کننده‌های دیسک</title>
      </rect>
      <text x={48} y={190} fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        بزرگ‌ترین مصرف‌کننده‌ها:
      </text>
      <rect x={48} y={202} width={574} height={22} rx={5} className={boxClass('idle')}>
        <title>disk usage segments</title>
      </rect>
      <rect x={50} y={204} width={100} height={18} rx={4} className="fill-rose-400 dark:fill-rose-500" />
      <rect x={152} y={204} width={376} height={18} rx={4} className="fill-amber-400 dark:fill-amber-500" />
      <rect x={530} y={204} width={94} height={18} rx={4} className="fill-emerald-400 dark:fill-emerald-500" />
      <text x={100} y={217} textAnchor="middle" fontSize={7.4} className="fill-white font-mono">
        query_log 380 GiB
      </text>
      <text x={340} y={217} textAnchor="middle" fontSize={7.4} className="fill-white font-mono">
        tx ~1.4 TiB
      </text>
      <text x={577} y={217} textAnchor="middle" fontSize={7} className="fill-white font-mono">
        other
      </text>
      <text x={48} y={250} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        query_log بدون TTL: ۳۸۰ گیگابایت — جدول پایش خودش ریشهٔ حادثه شد.
      </text>
      <text x={48} y={268} fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        جدول‌های دیگر: جدول‌های تجمیعی، داده‌های قدیمی، فایل‌های موقت
      </text>
      <rect x={30} y={294} width={620} height={62} rx={9} strokeWidth={1.5} className={boxClass('bad')}>
        <title>ریشه حادثه</title>
      </rect>
      <text x={340} y={319} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        ریشهٔ حادثه: پر شدن دیسک به‌خاطر query_log بدون محدودیت نگهداری
      </text>
      <text x={340} y={342} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        فضای خالی کم، هم درج و هم ادغام و هم نوشتن جدول‌های سیستمی را متوقف می‌کند.
      </text>
    </>
  )
}

function IncidentFixView() {
  return (
    <>
      <Title>قدم ۵ — کلاستر سالم است؛ رفع حادثه و تأیید بهبود</Title>
      <rect x={30} y={52} width={620} height={50} rx={9} strokeWidth={1.3} className={boxClass('ok')}>
        <title>بررسی کلاستر و Keeper</title>
      </rect>
      <text x={48} y={73} fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        کلاستر و Keeper: سالم ✓
      </text>
      <text x={48} y={93} fontSize={7.9} className="fill-slate-700 font-mono dark:fill-slate-200">
        system.replicas: is_readonly = 0 · absolute_delay = 0 · queue_size = 0
      </text>
      <rect x={30} y={118} width={292} height={112} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>قبل از رفع</title>
      </rect>
      <text x={176} y={144} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        قبل از رفع
      </text>
      <text x={176} y={172} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        query_log: 380 GiB
      </text>
      <text x={176} y={196} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        data age: 1,200s
      </text>
      <text x={176} y={220} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        kafka lag: 60,000
      </text>
      <Arrow x1={324} y1={174} x2={356} y2={174} />
      <rect x={358} y={118} width={292} height={112} rx={9} strokeWidth={1.5} className={boxClass('ok')}>
        <title>بعد از رفع</title>
      </rect>
      <text x={504} y={144} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        بعد از رفع
      </text>
      <text x={504} y={172} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        query_log: 22 GiB (TTL 14d)
      </text>
      <text x={504} y={196} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        data age: 8s
      </text>
      <text x={504} y={220} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        kafka lag: 0 (drained)
      </text>
      <rect x={30} y={248} width={620} height={82} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>اقدامات بعد از حادثه</title>
      </rect>
      <text x={340} y={276} textAnchor="middle" fontSize={9} className="fill-slate-800 dark:fill-slate-100">
        اقدام: محدود کردن عمر query_log، آزادسازی فضا، تأیید تخلیهٔ lag و تازه شدن داده
      </text>
      <text x={340} y={302} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        بعد از حادثه: ثبت ریشه، افزودن هشدار دیسک و قاعدهٔ نگهداری جدول‌های سیستمی به چک‌لیست
      </text>
      <text x={340} y={362} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        رفع حادثه یعنی برگشت دادهٔ تازه و تخلیهٔ صف؛ نه فقط آزاد شدن چند گیگابایت.
      </text>
    </>
  )
}

function IncidentRulesView() {
  const checklist = [
    'تازگی داده و این که کدام لایه ایستاده: منبع، Kafka یا ClickHouse',
    'system.query_log و وضعیت مصرف‌کننده برای کوئری سنگین یا خطادار',
    'system.parts و system.merges برای تعداد بخش‌ها و صف ادغام',
    'system.disks و حافظه؛ فضای دیسک و مصرف منابع',
    'کلاستر، replicaها و Keeper اگر حادثه درگیر کلاستر است',
  ]
  return (
    <>
      <Title>چک‌لیست پنج‌قدمی حادثه در ClickHouse</Title>
      {checklist.map((item, index) => {
        const y = 50 + index * 52
        return (
          <g key={item}>
            <rect x={30} y={y} width={620} height={42} rx={8} strokeWidth={1.25} className={boxClass(index < 2 ? 'active' : 'idle')}>
              <title>{item}</title>
            </rect>
            <text x={48} y={y + 26} fontSize={8.4} className="fill-slate-800 dark:fill-slate-100">
              {`${index + 1}) ${item}`}
            </text>
          </g>
        )
      })}
      <rect x={30} y={316} width={620} height={44} rx={9} strokeWidth={1.3} className={boxClass('ok')}>
        <title>نکته پایانی</title>
      </rect>
      <text x={340} y={343} textAnchor="middle" fontSize={8.8} className="fill-emerald-800 dark:fill-emerald-200">
        شواهد اصلی معمولاً در همان دو قدم اول پیدا می‌شوند؛ اگر کوئری‌ها از قبل آماده باشند.
      </text>
    </>
  )
}

export function Clickhouse2MaintenanceExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="نسخه را چطور ارتقا دهیم و حادثه را چطور ردیابی کنیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      stages={STAGES.map((stage, index) => ({
        label: stage.label,
        active: snapshot.stage === index,
        onSelect: () => setStep(stage.start),
      }))}
      context={
        <span>
          25.8 → 26.3 (فرضی) · staging compare · rolling one replica · incident 02:07 ·
          freshness · query_log · system.disks
        </span>
      }
      figureLabel="نمودار گام‌به‌گام ارتقای نسخه و پاسخ به حادثه در ClickHouse: تست محیط تمرینی، ارتقای Rolling، بررسی تازگی داده، لاگ کوئری، بخش‌ها، دیسک و رفع حادثه"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="سناریوی حادثه، نسخه‌ها و اعداد آن فرضی و ساده‌شده‌اند. نام ستون‌ها، پیام‌های خطا و رفتار ارتقا بین نسخه‌های ClickHouse ممکن است تفاوت داشته باشند."
    >
      {snapshot.mode === 'upgrade-plan' ? <UpgradePlanView /> : null}
      {snapshot.mode === 'upgrade-staging' ? <UpgradeStagingView /> : null}
      {snapshot.mode === 'upgrade-rolling' ? <UpgradeRollingView /> : null}
      {snapshot.mode === 'upgrade-done' ? <UpgradeDoneView /> : null}
      {snapshot.mode === 'incident-fresh' ? <IncidentFreshView /> : null}
      {snapshot.mode === 'incident-log' ? <IncidentLogView /> : null}
      {snapshot.mode === 'incident-parts' ? <IncidentPartsView /> : null}
      {snapshot.mode === 'incident-disk' ? <IncidentDiskView /> : null}
      {snapshot.mode === 'incident-fix' ? <IncidentFixView /> : null}
      {snapshot.mode === 'incident-rules' ? <IncidentRulesView /> : null}
    </ExplainerFrame>
  )
}
