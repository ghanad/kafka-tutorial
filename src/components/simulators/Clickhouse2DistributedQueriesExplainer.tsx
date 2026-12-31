import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'topology'
  | 'join-bad'
  | 'join-fix'
  | 'avg'
  | 'uniq'
  | 'delete-bad'
  | 'delete-fix'
  | 'rules'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        کوئری روی جدول توزیع‌شده <Ltr>analytics.tx_all</Ltr> فقط به همساز
        نمی‌رسد: همساز آن را به هر شارد می‌فرستد، از هر شارد یک <Ltr>replica</Ltr>{' '}
        انتخاب می‌کند و نتیجه‌های جزئی را در همساز جمع می‌کند. اگر مستقیم به
        <Ltr>tx_local</Ltr> یک شارد کوئری بزنید، فقط بخشی از داده را می‌بینید.
      </>
    ),
    mode: 'topology',
  },
  {
    caption: (
      <>
        دام اول، <Ltr>JOIN</Ltr> توزیع‌شده است. در <Ltr>JOIN</Ltr> معمولی، هر
        شارد زیرکوئری سمت راست را روی دادهٔ محلی خودش اجرا می‌کند. اگر جدول مرجع
        <Ltr>branches</Ltr> روی شاردها کامل و یکسان نباشد، شارد ۱ فقط ۶ شعبه و
        شارد ۲ فقط ۲ شعبه می‌بیند؛ نتیجه: بخشی از تراکنش‌ها بی‌شعبه می‌مانند و
        جمع گزارش با واقعیت فرق می‌کند.
      </>
    ),
    mode: 'join-bad',
  },
  {
    caption: (
      <>
        راه‌حل‌ها سه‌اند: جدول‌های کوچک مرجع را روی همهٔ شاردها تکثیر کنید تا{' '}
        <Ltr>JOIN</Ltr> محلی درست کار کند؛ یا از <Ltr>GLOBAL JOIN</Ltr> استفاده
        کنید که سمت راست کوچک را یک بار در همساز می‌سازد و به همهٔ شاردها می‌فرستد؛
        یا بهتر از همه، مثل فصل ششم <Ltr>JOIN</Ltr> را از مسیر کوئری بردارید و
        نام شعبه را در جدول واقعی پهن نگه دارید.
      </>
    ),
    mode: 'join-fix',
  },
  {
    caption: (
      <>
        دام دوم، تجمیع دو مرحله‌ای است؛ ولی دقیق‌تر بگوییم: خود <Ltr>ClickHouse</Ltr>{' '}
        برای <Ltr>avg</Ltr> حالت میانی <Ltr>(sum, count)</Ltr> را جابه‌جا می‌کند و
        نتیجه درست است. دام وقتی شروع می‌شود که خودتان میانگین هر شارد را ذخیره
        کنید: میانگین ۱۲۰ و ۸۰ می‌شود ۱۰۰، در حالی که میانگین واقعی با وزن
        ردیف‌ها ۹۰ است.
      </>
    ),
    mode: 'avg',
  },
  {
    caption: (
      <>
        برای شمارش یکتا هم همین خطر هست: شارد ۱ کاربرهای A، B و C را دارد (۳ نفر)
        و شارد ۲ کاربرهای C و D را (۲ نفر). جمع سادهٔ شمارش‌ها ۵ می‌دهد، اما
        اجتماع واقعی ۴ کاربر یکتاست. راه درست، ذخیره و ادغام حالت تجمیعی با{' '}
        <Ltr>uniqState</Ltr> و <Ltr>uniqMerge</Ltr> (یا{' '}
        <Ltr>AggregatingMergeTree</Ltr>) است.
      </>
    ),
    mode: 'uniq',
  },
  {
    caption: (
      <>
        دام سوم، حذف و به‌روزرسانی در کلاستر است. جدول <Ltr>Distributed</Ltr>{' '}
        داده‌ای از خودش ندارد، پس <Ltr>ALTER TABLE ... DELETE</Ltr> روی آن با
        خطای <Ltr>Mutations are not supported by storage Distributed</Ltr> رد
        می‌شود. اگر مستقیم روی یک شارد هم اجرا کنید، فقط همان شارد پاک می‌شود و
        شارد دیگر رکورد را نگه می‌دارد؛ گزارش‌ها ناسازگار می‌شوند.
      </>
    ),
    mode: 'delete-bad',
  },
  {
    caption: (
      <>
        راه درست، اجرای دستور روی جدول محلی با <Ltr>ON CLUSTER</Ltr> است تا همهٔ
        شاردها را بگیرد. بعد از آن، کوئری روی جدول توزیع‌شده برای همان
        <Ltr>tx_id</Ltr> صفر ردیف می‌بیند. به یاد داشته باشید که این کار یک{' '}
        <Ltr>mutation</Ltr> سنگین و asynchronous است؛ برای اصلاح‌های روزمره، طراحی
        نسخه‌دار و بازسازی کنترل‌شدهٔ محدودهٔ متأثر بهتر از حذف مکرر است.
      </>
    ),
    mode: 'delete-fix',
  },
  {
    caption: (
      <>
        چهار قاعدهٔ نهایی: جدول منطقی را از جدول محلی تشخیص دهید؛ برای{' '}
        <Ltr>JOIN</Ltr> جدول مرجع کوچک را تکثیر کنید یا <Ltr>GLOBAL JOIN</Ltr>{' '}
        بزنید؛ به‌جای ذخیرهٔ میانگین و شمارش یکتای تک‌عددی، جمع و شمارش یا حالت
        تجمیعی ذخیره کنید؛ و حذف و تغییر ساختار را روی جدول محلی با{' '}
        <Ltr>ON CLUSTER</Ltr> انجام دهید.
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

function Arrow({
  x1,
  y1,
  x2,
  y2,
  active = true,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  active?: boolean
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={1.7}
      strokeDasharray="5 3"
      className={edgeClass(active)}
    />
  )
}

function TopologyView() {
  return (
    <>
      <Title>یک جدول منطقی، دو شارد و چند replica</Title>
      <rect x={220} y={44} width={240} height={34} rx={8} strokeWidth={1.4} className={boxClass('active')}>
        <title>initiator</title>
      </rect>
      <text x={340} y={66} textAnchor="middle" fontSize={8.7} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        همساز (initiator)
      </text>
      <line x1={340} y1={78} x2={340} y2={94} strokeWidth={1.5} className={edgeClass(true)} />
      <rect x={190} y={94} width={300} height={36} rx={8} strokeWidth={1.5} className={boxClass('active')}>
        <title>Distributed table</title>
      </rect>
      <text x={340} y={117} textAnchor="middle" fontSize={8.3} className="fill-slate-800 font-mono dark:fill-slate-100">
        analytics.tx_all — Distributed
      </text>
      <path d="M 250 130 L 250 150 L 170 150 L 170 170" fill="none" strokeWidth={1.7} strokeDasharray="5 3" className={edgeClass(true)} />
      <path d="M 430 130 L 430 150 L 510 150 L 510 170" fill="none" strokeWidth={1.7} strokeDasharray="5 3" className={edgeClass(true)} />
      <rect x={40} y={170} width={280} height={142} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>shard 1</title>
      </rect>
      <text x={180} y={192} textAnchor="middle" fontSize={8.7} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۱
      </text>
      <rect x={56} y={204} width={118} height={66} rx={8} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 1 replica 1</title>
      </rect>
      <text x={115} y={228} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 1
      </text>
      <text x={115} y={248} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        rows: A B
      </text>
      <rect x={188} y={204} width={118} height={66} rx={8} strokeWidth={1.2} className={boxClass('muted')}>
        <title>shard 1 replica 2</title>
      </rect>
      <text x={247} y={228} textAnchor="middle" fontSize={8} className="fill-slate-500 font-mono dark:fill-slate-400">
        replica 2
      </text>
      <text x={247} y={248} textAnchor="middle" fontSize={7.2} className="fill-slate-400 font-mono dark:fill-slate-500">
        فقط standby
      </text>
      <rect x={360} y={170} width={280} height={142} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>shard 2</title>
      </rect>
      <text x={500} y={192} textAnchor="middle" fontSize={8.7} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۲
      </text>
      <rect x={376} y={204} width={118} height={66} rx={8} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 2 replica 1</title>
      </rect>
      <text x={435} y={228} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 1
      </text>
      <text x={435} y={248} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        rows: C D
      </text>
      <rect x={508} y={204} width={118} height={66} rx={8} strokeWidth={1.2} className={boxClass('muted')}>
        <title>shard 2 replica 2</title>
      </rect>
      <text x={567} y={228} textAnchor="middle" fontSize={8} className="fill-slate-500 font-mono dark:fill-slate-400">
        replica 2
      </text>
      <text x={567} y={248} textAnchor="middle" fontSize={7.2} className="fill-slate-400 font-mono dark:fill-slate-500">
        فقط standby
      </text>
      <text x={340} y={338} textAnchor="middle" fontSize={8.6} className="fill-slate-600 dark:fill-slate-300">
        همساز از هر شارد یک replica سالم انتخاب می‌کند و نتیجه‌های جزئی را جمع می‌کند.
      </text>
      <text x={340} y={364} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        کوئری مستقیم روی tx_local یک شارد، فقط A B یا C D را می‌بیند.
      </text>
    </>
  )
}

function JoinBadView() {
  return (
    <>
      <Title>JOIN معمولی — هر شارد فقط جدول مرجع محلی خودش را می‌بیند</Title>
      <rect x={30} y={52} width={620} height={54} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>branches dimension</title>
      </rect>
      <text x={48} y={75} fontSize={8.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول مرجع branches (۱۰ شعبه) روی شاردها کامل تکثیر نشده است.
      </text>
      <text x={48} y={95} fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        در JOIN معمولی، زیرکوئری سمت راست روی هر شارد جداگانه اجرا می‌شود.
      </text>
      <rect x={30} y={122} width={292} height={108} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>shard 1 branches</title>
      </rect>
      <text x={176} y={148} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        شارد ۱: branches محلی
      </text>
      <text x={176} y={180} textAnchor="middle" fontSize={9.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        6 از 10 شعبه
      </text>
      <text x={176} y={212} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        شعبه‌های ۴، ۷، ۸ و ۱۰ غایب‌اند
      </text>
      <rect x={358} y={122} width={292} height={108} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>shard 2 branches</title>
      </rect>
      <text x={504} y={148} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        شارد ۲: branches محلی
      </text>
      <text x={504} y={180} textAnchor="middle" fontSize={9.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        2 از 10 شعبه
      </text>
      <text x={504} y={212} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        بیشتر تراکنش‌ها بی‌شعبه می‌مانند
      </text>
      <rect x={30} y={246} width={620} height={96} rx={10} strokeWidth={1.5} className={boxClass('bad')}>
        <title>نتیجه JOIN نادرست</title>
      </rect>
      <text x={340} y={274} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        گزارش نهایی: matched_tx = 62% · مجموع = 780M به‌جای 1.2B
      </text>
      <text x={340} y={302} textAnchor="middle" fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        این خطا خطای اجرا نیست؛ نتیجهٔ غلط است و ممکن است مدتی کسی نفهمد.
      </text>
      <text x={340} y={326} textAnchor="middle" fontSize={8.3} className="fill-slate-600 dark:fill-slate-300">
        درستی نتیجه به هم‌ترازی شاردها برای جدول سمت راست وابسته شده است.
      </text>
    </>
  )
}

function JoinFixView() {
  return (
    <>
      <Title>GLOBAL JOIN — سمت راست کوچک یک بار به همهٔ شاردها می‌رود</Title>
      <rect x={30} y={52} width={240} height={78} rx={9} strokeWidth={1.4} className={boxClass('active')}>
        <title>branches on initiator</title>
      </rect>
      <text x={150} y={80} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        branches در همساز
      </text>
      <text x={150} y={106} textAnchor="middle" fontSize={8.5} className="fill-slate-700 font-mono dark:fill-slate-200">
        10 شعبه — کامل
      </text>
      <Arrow x1={272} y1={76} x2={344} y2={72} />
      <Arrow x1={272} y1={108} x2={344} y2={142} />
      <text x={310} y={62} textAnchor="middle" fontSize={7.5} className="fill-slate-500 dark:fill-slate-400">
        GLOBAL
      </text>
      <rect x={348} y={50} width={302} height={62} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 1 with global branches</title>
      </rect>
      <text x={499} y={74} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        شارد ۱ + branches کامل (10)
      </text>
      <text x={499} y={96} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        all A B rows matched ✓
      </text>
      <rect x={348} y={124} width={302} height={62} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 2 with global branches</title>
      </rect>
      <text x={499} y={148} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        شارد ۲ + branches کامل (10)
      </text>
      <text x={499} y={170} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        all C D rows matched ✓
      </text>
      <rect x={30} y={208} width={620} height={76} rx={10} strokeWidth={1.5} className={boxClass('ok')}>
        <title>نتیجه درست</title>
      </rect>
      <text x={340} y={236} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        گزارش نهایی: matched_tx = 100% · مجموع = 1.2B ✓
      </text>
      <text x={340} y={262} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        هر دو شارد با نسخهٔ یکسان و کامل جدول مرجع JOIN می‌کنند.
      </text>
      <text x={340} y={312} textAnchor="middle" fontSize={8.7} className="fill-slate-600 dark:fill-slate-300">
        GLOBAL فقط برای سمت راست کوچک مناسب است؛ برای جدول بزرگ، network و حافظه را می‌بلعد.
      </text>
      <text x={340} y={342} textAnchor="middle" fontSize={8.9} className="fill-slate-700 dark:fill-slate-200">
        بهترین راه همان است: JOIN را از مسیر کوئری بردارید (جدول واقعی پهن یا دیکشنری).
      </text>
      <text x={340} y={368} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        تکثیر جدول مرجع کوچک روی همهٔ شاردها هم JOIN محلی را درست و ارزان می‌کند.
      </text>
    </>
  )
}

function AvgView() {
  return (
    <>
      <Title>میانگین در تجمیع دو مرحله‌ای — مراقب میانگین میانگین‌ها باشید</Title>
      <rect x={30} y={52} width={292} height={86} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>shard 1 average</title>
      </rect>
      <text x={176} y={78} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        شارد ۱: ۱۰۰ ردیف
      </text>
      <text x={176} y={104} textAnchor="middle" fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        sum = 12,000 · count = 100
      </text>
      <text x={176} y={126} textAnchor="middle" fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        avg = 120
      </text>
      <rect x={358} y={52} width={292} height={86} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>shard 2 average</title>
      </rect>
      <text x={504} y={78} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        شارد ۲: ۳۰۰ ردیف
      </text>
      <text x={504} y={104} textAnchor="middle" fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        sum = 24,000 · count = 300
      </text>
      <text x={504} y={126} textAnchor="middle" fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        avg = 80
      </text>
      <rect x={30} y={156} width={620} height={68} rx={9} strokeWidth={1.5} className={boxClass('bad')}>
        <title>میانگین اشتباه</title>
      </rect>
      <text x={340} y={182} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        اگر avg را به‌عنوان عدد ذخیره کنید: (120 + 80) / 2 = 100 ✗
      </text>
      <text x={340} y={206} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        میانگین ساده به تعداد ردیف‌ها وزن نمی‌دهد؛ شارد ۲ سه برابر شارد ۱ داده دارد.
      </text>
      <rect x={30} y={240} width={620} height={72} rx={9} strokeWidth={1.5} className={boxClass('ok')}>
        <title>میانگین درست</title>
      </rect>
      <text x={340} y={268} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        با حالت میانی (sum, count): (12,000 + 24,000) / (100 + 300) = 90 ✓
      </text>
      <text x={340} y={294} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        راه درست: ذخیرهٔ جمع و شمارش، یا استفاده از avgState / avgMerge
      </text>
      <text x={340} y={338} textAnchor="middle" fontSize={8.6} className="fill-slate-600 dark:fill-slate-300">
        خود ClickHouse در کوئری توزیع‌شده avgState را جابه‌جا می‌کند و درست جمع می‌زند.
      </text>
      <text x={340} y={364} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        دام وقتی است که در جدول میانی یا Materialized View خودتان avg تک‌عددی ذخیره کنید.
      </text>
    </>
  )
}

function UniqView() {
  return (
    <>
      <Title>شمارش یکتا در دو شارد — اجتماع، نه جمع</Title>
      <rect x={30} y={52} width={292} height={90} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>shard 1 users</title>
      </rect>
      <text x={176} y={78} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        شارد ۱ — کاربران
      </text>
      <text x={176} y={108} textAnchor="middle" fontSize={10} className="fill-slate-800 font-mono dark:fill-slate-100">
        {'{ A, B, C }'}
      </text>
      <text x={176} y={130} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        count = 3
      </text>
      <rect x={358} y={52} width={292} height={90} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>shard 2 users</title>
      </rect>
      <text x={504} y={78} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        شارد ۲ — کاربران
      </text>
      <text x={504} y={108} textAnchor="middle" fontSize={10} className="fill-slate-800 font-mono dark:fill-slate-100">
        {'{ C, D }'}
      </text>
      <text x={504} y={130} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        count = 2
      </text>
      <rect x={30} y={162} width={620} height={68} rx={9} strokeWidth={1.5} className={boxClass('bad')}>
        <title>شمارش اشتباه</title>
      </rect>
      <text x={340} y={188} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        جمع شمارش‌های هر شارد: 3 + 2 = 5 ✗
      </text>
      <text x={340} y={212} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        کاربر C در هر دو شارد هست و دو بار شمرده می‌شود.
      </text>
      <rect x={30} y={246} width={620} height={70} rx={9} strokeWidth={1.5} className={boxClass('ok')}>
        <title>شمارش درست</title>
      </rect>
      <text x={340} y={272} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        اجتماع یکتاها: {'{ A, B, C, D }'} = 4 ✓
      </text>
      <text x={340} y={296} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        راه درست: uniqState(users) در شاردها و uniqMerge(state) در همساز
      </text>
      <text x={340} y={342} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        برای ذخیره در جدول تجمیعی: AggregatingMergeTree با ستون AggregateFunction(uniq, ...)
      </text>
      <text x={340} y={368} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        همین منطق دربارهٔ نسبت‌ها هم برقرار است: صورت و مخرج را جدا نگه دارید.
      </text>
    </>
  )
}

function DeleteBadView() {
  return (
    <>
      <Title>حذف روی جدول توزیع‌شده — دو اشتباه رایج</Title>
      <rect x={30} y={52} width={620} height={74} rx={9} strokeWidth={1.5} className={boxClass('bad')}>
        <title>خطای حذف روی Distributed</title>
      </rect>
      <text x={48} y={76} fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        ALTER TABLE analytics.tx_all DELETE WHERE tx_id = 123
      </text>
      <text x={48} y={101} fontSize={8.2} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        Code: 48. DB::Exception: Mutations are not supported by storage Distributed
      </text>
      <text x={48} y={119} fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        جدول Distributed دادهٔ خودش را ندارد؛ DELETE سبک هم روی آن پشتیبانی نمی‌شود.
      </text>
      <rect x={30} y={144} width={620} height={50} rx={9} strokeWidth={1.3} className={boxClass('warn')}>
        <title>اجرای مستقیم روی یک شارد</title>
      </rect>
      <text x={340} y={165} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        اشتباه دوم: اجرای مستقیم روی tx_local فقط یک شارد
      </text>
      <text x={340} y={184} textAnchor="middle" fontSize={8.1} className="fill-slate-700 dark:fill-slate-200">
        ALTER TABLE analytics.tx_local DELETE WHERE tx_id = 123  -- فقط روی همین شارد
      </text>
      <rect x={30} y={212} width={292} height={84} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>shard 1 after delete</title>
      </rect>
      <text x={176} y={238} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        شارد ۱
      </text>
      <text x={176} y={264} textAnchor="middle" fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        tx_id = 123 → 0 ردیف
      </text>
      <text x={176} y={284} textAnchor="middle" fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        رکورد حذف شد ✓
      </text>
      <rect x={358} y={212} width={292} height={84} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>shard 2 after delete</title>
      </rect>
      <text x={504} y={238} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        شارد ۲
      </text>
      <text x={504} y={264} textAnchor="middle" fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        tx_id = 123 → 1 ردیف
      </text>
      <text x={504} y={284} textAnchor="middle" fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        رکورد هنوز باقی است ✗
      </text>
      <text x={340} y={334} textAnchor="middle" fontSize={9} className="fill-slate-700 dark:fill-slate-200">
        نتیجه: داده در یک شارد حذف شده و در دیگری مانده؛ گزارش‌ها ناسازگار می‌شوند.
      </text>
    </>
  )
}

function DeleteFixView() {
  return (
    <>
      <Title>حذف درست — روی جدول محلی، برای همهٔ شاردها</Title>
      <rect x={30} y={52} width={620} height={96} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>دستور حذف درست</title>
      </rect>
      <text x={48} y={78} fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        ALTER TABLE analytics.tx_local ON CLUSTER &apos;bank_cluster&apos;
      </text>
      <text x={48} y={100} fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        DELETE WHERE tx_id = 123
      </text>
      <text x={48} y={126} fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        یا معادل سبک‌تر در نسخه‌های جدید:
      </text>
      <text x={48} y={142} fontSize={7.7} className="fill-slate-700 font-mono dark:fill-slate-200">
        DELETE FROM analytics.tx_local ON CLUSTER &apos;bank_cluster&apos; WHERE tx_id = 123
      </text>
      <rect x={30} y={166} width={292} height={84} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 1 after correct delete</title>
      </rect>
      <text x={176} y={192} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        شارد ۱
      </text>
      <text x={176} y={220} textAnchor="middle" fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        tx_id = 123 → 0 ردیف
      </text>
      <text x={176} y={238} textAnchor="middle" fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        mutation اجرا شد
      </text>
      <rect x={358} y={166} width={292} height={84} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>shard 2 after correct delete</title>
      </rect>
      <text x={504} y={192} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        شارد ۲
      </text>
      <text x={504} y={220} textAnchor="middle" fontSize={8.5} className="fill-slate-800 font-mono dark:fill-slate-100">
        tx_id = 123 → 0 ردیف
      </text>
      <text x={504} y={238} textAnchor="middle" fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        mutation اجرا شد
      </text>
      <rect x={30} y={270} width={620} height={62} rx={9} strokeWidth={1.4} className={boxClass('active')}>
        <title>تأیید از طریق جدول توزیع‌شده</title>
      </rect>
      <text x={340} y={296} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        تأیید: SELECT count() FROM analytics.tx_all WHERE tx_id = 123 → 0 ✓
      </text>
      <text x={340} y={320} textAnchor="middle" fontSize={8.2} className="fill-slate-700 dark:fill-slate-200">
        DDL و تغییر ساختار هم به همین شکل با ON CLUSTER انجام می‌شود.
      </text>
      <text x={340} y={360} textAnchor="middle" fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        حذف با mutation کل بخش‌ها را بازنویسی می‌کند؛ برای حذف‌های پرتکرار از طراحی جایگزین استفاده کنید.
      </text>
    </>
  )
}

function RulesView() {
  const rules = [
    {
      title: 'جدول منطقی را از محلی جدا کنید',
      sub: 'کوئری روی tx_all به همهٔ شاردها می‌رود؛ tx_local فقط یک شارد است.',
      mark: 'active' as const,
    },
    {
      title: 'JOIN را با شاردها هم‌تراز کنید',
      sub: 'مرجع کوچک را تکثیر کنید، GLOBAL JOIN بزنید یا JOIN را حذف کنید.',
      mark: 'warn' as const,
    },
    {
      title: 'حالت تجمیعی ذخیره کنید، نه عدد تک‌بعدی',
      sub: 'جمع و شمارش یا uniqState / uniqMerge به‌جای avg و count ساده.',
      mark: 'ok' as const,
    },
    {
      title: 'حذف و DDL روی جدول محلی با ON CLUSTER',
      sub: 'روی Distributed نه؛ و روی یک شارد به‌تنهایی هم نه.',
      mark: 'bad' as const,
    },
  ]
  return (
    <>
      <Title>چهار قاعدهٔ کوئری و عملیات در کلاستر</Title>
      {rules.map((rule, index) => {
        const y = 52 + index * 74
        return (
          <g key={rule.title}>
            <rect x={30} y={y} width={620} height={60} rx={9} strokeWidth={1.4} className={boxClass(rule.mark)}>
              <title>{rule.title}</title>
            </rect>
            <text x={52} y={y + 24} fontSize={8.7} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
              {rule.title}
            </text>
            <text x={52} y={y + 45} fontSize={8} className="fill-slate-600 dark:fill-slate-300">
              {rule.sub}
            </text>
            <text x={628} y={y + 34} textAnchor="end" fontSize={8.5} className="fill-slate-500 font-mono dark:fill-slate-400">
              {`0${index + 1}`}
            </text>
          </g>
        )
      })}
      <text x={340} y={368} textAnchor="middle" fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        در کلاستر، «کار درست» یعنی همهٔ شاردها تصویر یکسان و نتیجهٔ یکسان ببینند.
      </text>
    </>
  )
}

export function Clickhouse2DistributedQueriesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="کوئری روی جدول توزیع‌شده چه دام‌هایی دارد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      context={
        <span>
          tx_all (Distributed) → shard 1 &amp; shard 2 · JOIN · avg / uniq ·
          ALTER DELETE ON CLUSTER
        </span>
      }
      figureLabel="نمودار گام‌به‌گام کوئری توزیع‌شده ClickHouse: معماری شاردها، JOIN معمولی و GLOBAL JOIN، میانگین و شمارش یکتا در تجمیع دو مرحله‌ای و حذف درست در کلاستر"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="خطاها و اعداد سناریو ساده‌شده‌اند. پیش از اتکا به یک الگو، رفتار همان نسخهٔ ClickHouse را روی کلاستر تمرینی خودتان بررسی کنید."
    >
      {snapshot.mode === 'topology' ? <TopologyView /> : null}
      {snapshot.mode === 'join-bad' ? <JoinBadView /> : null}
      {snapshot.mode === 'join-fix' ? <JoinFixView /> : null}
      {snapshot.mode === 'avg' ? <AvgView /> : null}
      {snapshot.mode === 'uniq' ? <UniqView /> : null}
      {snapshot.mode === 'delete-bad' ? <DeleteBadView /> : null}
      {snapshot.mode === 'delete-fix' ? <DeleteFixView /> : null}
      {snapshot.mode === 'rules' ? <RulesView /> : null}
    </ExplainerFrame>
  )
}
