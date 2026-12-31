import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'overview'
  | 'replay'
  | 'cost'
  | 'backup'
  | 'code'
  | 'restore-test'
  | 'cluster'
  | 'rules'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        بکاپ در <Ltr>ClickHouse</Ltr> سه لایه دارد و هر لایه جای خودش را دارد:
        دادهٔ خام که از منبع بازسازی می‌شود، دادهٔ تجمیعی و جدول‌های کوچک
        <Ltr>ClickHouse</Ltr> که بکاپ گرفته می‌شوند، و چیزهایی که در داده نیستند:
        <Ltr>DDL</Ltr>، تعریف ویوها، تنظیمات سرور و کاربران.
      </>
    ),
    mode: 'overview',
  },
  {
    caption: (
      <>
        لایهٔ اول، بازسازی از منبع است. اگر <Ltr>PostgreSQL</Ltr> و{' '}
        <Ltr>Kafka</Ltr> تاریخچه را نگه می‌دارند، جدول خام را خالی می‌کنید و از
        مسیر <Ltr>CDC</Ltr> یا بارگذاری دوباره پر می‌کنید. این مسیر باید در محیط تمرینی واقعاً اجرا و زمان‌سنجی شود تا مطمئن شویم کار می‌کند.
      </>
    ),
    mode: 'replay',
  },
  {
    caption: (
      <>
        اما بکاپ کامل جدول خام بزرگ گران است: صدها گیگابایت در برابر چند گیگابایت
        جدول تجمیعی. عقل عملیاتی می‌گوید بکاپ را روی چیزهای کوچک و غیرقابل‌بازسازی
        متمرکز کنید: جدول‌های تجمیعی، ابعاد، تنظیمات و <Ltr>DDL</Ltr>؛ و جدول خام
        بزرگ را از منبع بازسازی کنید.
      </>
    ),
    mode: 'cost',
  },
  {
    caption: (
      <>
        برای لایهٔ دوم، <Ltr>ClickHouse</Ltr> دستور <Ltr>BACKUP</Ltr> دارد. با{' '}
        <Ltr>BACKUP TABLE</Ltr> جدول تجمیعی کوچک در مقصد <Ltr>Disk</Ltr> یا{' '}
        <Ltr>S3</Ltr> نوشته می‌شود و وضعیت نهایی در <Ltr>system.backups</Ltr> دیده
        می‌شود (نام وضعیت بین نسخه‌ها تغییر می‌کند). این بکاپ از جنس فایل‌های بومی{' '}
        <Ltr>ClickHouse</Ltr> است، نه یک اسنپ‌شات تراکنشی پایگاه داده.
      </>
    ),
    mode: 'backup',
  },
  {
    caption: (
      <>
        لایهٔ سوم چیزهایی است که در داده نیستند: ساختار جدول‌ها، تعریف ویوها،
        تنظیمات سرور و کاربران. این‌ها باید در مخزن کد باشند، نه فقط روی سرور.
        جدولی که تعریف ویو و تنظیماتش را ندارید، نصفه است؛ خروجی{' '}
        <Ltr>SHOW CREATE</Ltr> را هم در همان مخزن نگه دارید.
      </>
    ),
    mode: 'code',
  },
  {
    caption: (
      <>
        بکاپی که بازیابی آن آزمایش نشده، بکاپ نیست. حداقل هر چند ماه، بکاپ را روی
        محیط دیگر با نام تازه بازیابی کنید و گزارش را از آن بگیرید. اینجا جدول
        بازیابی‌شدهٔ <Ltr>tx_daily_agg_check</Ltr> همان تعداد ردیف و همان جمع
        مبلغ جدول اصلی را می‌دهد؛ تازه بعد از این تست می‌توانید به بکاپ اعتماد کنید.
      </>
    ),
    mode: 'restore-test',
  },
  {
    caption: (
      <>
        در کلاستر چندشاردی، بکاپ گرفتن از یک نود کافی نیست؛ آن نود فقط دادهٔ شارد
        خودش را دارد. یا از <Ltr>BACKUP ... ON CLUSTER</Ltr> با مقصد مشترک
        (مثل <Ltr>S3</Ltr>) استفاده کنید، یا از هر شارد یک نسخهٔ جدا بگیرید. بازیابی
        هم باید روی ساختار یکسان انجام شود و برای جدول‌های تکثیری صبر کنید
        <Ltr>replica</Ltr>ها همگام شوند.
      </>
    ),
    mode: 'cluster',
  },
  {
    caption: (
      <>
        چهار قاعدهٔ نهایی: مسیر بازسازی از منبع را آزمایش‌شده نگه دارید، جدول‌های
        تجمیعی و تنظیمات را بکاپ بگیرید، <Ltr>DDL</Ltr> و پیکربندی را در
        مخزن کد نگه دارید و بازیابی را دوره‌ای تست کنید. در کلاستر هم بکاپ را
        شاردبه‌شارد یا با <Ltr>ON CLUSTER</Ltr> برنامه‌ریزی کنید.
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

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={1.8}
      strokeDasharray="5 3"
      className={edgeClass(true)}
    />
  )
}

function OverviewView() {
  return (
    <>
      <Title>سه لایهٔ بکاپ و بازیابی</Title>
      <rect
        x={30}
        y={58}
        width={620}
        height={72}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('warn')}
      />
      <text x={52} y={85} fontSize={9.4} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        لایهٔ ۳ — چیزهایی که در داده نیستند
      </text>
      <text x={52} y={110} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        DDL جدول‌ها · تعریف ویوها · config سرور · کاربران و دسترسی‌ها → مخزن کد
      </text>
      <rect
        x={30}
        y={146}
        width={620}
        height={72}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('ok')}
      />
      <text x={52} y={173} fontSize={9.4} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        لایهٔ ۲ — بکاپ خود ClickHouse
      </text>
      <text x={52} y={198} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        جدول‌های تجمیعی کوچک · ابعاد · تاریخچه‌ها → BACKUP به Disk یا S3
      </text>
      <rect
        x={30}
        y={234}
        width={620}
        height={72}
        rx={10}
        strokeWidth={1.4}
        className={boxClass('active')}
      />
      <text x={52} y={261} fontSize={9.4} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        لایهٔ ۱ — بازسازی دادهٔ خام از منبع
      </text>
      <text x={52} y={286} fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        PostgreSQL (تاریخچه) و Kafka (پنجرهٔ نگهداری) → بارگذاری دوباره یا CDC
      </text>
      <text x={340} y={342} textAnchor="middle" fontSize={8.6} className="fill-slate-500 dark:fill-slate-400">
        ترتیب نمایش، ترتیب اولویت نیست؛ هر سه لایه با هم کامل می‌شوند.
      </text>
    </>
  )
}

function ReplayView() {
  return (
    <>
      <Title>بازسازی جدول خام از منبع — تمرین محیط آزمایشی</Title>
      <rect x={30} y={62} width={150} height={86} rx={9} strokeWidth={1.4} className={boxClass('active')}>
        <title>PostgreSQL</title>
      </rect>
      <text x={105} y={92} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        PostgreSQL
      </text>
      <text x={105} y={116} textAnchor="middle" fontSize={8} className="fill-slate-600 font-mono dark:fill-slate-300">
        ~2.2B tx · ۱۸ ماه فرضی
      </text>
      <Arrow x1={184} y1={105} x2={252} y2={105} />
      <text x={218} y={94} textAnchor="middle" fontSize={7.4} className="fill-slate-500 dark:fill-slate-400">
        CDC / backfill
      </text>
      <rect x={256} y={62} width={164} height={86} rx={9} strokeWidth={1.4} className={boxClass('idle')}>
        <title>analytics.tx</title>
      </rect>
      <text x={338} y={90} textAnchor="middle" fontSize={8.6} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
        analytics.tx
      </text>
      <text x={338} y={114} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        ابتدا خالی
      </text>
      <text x={338} y={134} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        سپس بازسازی کامل
      </text>
      <Arrow x1={424} y1={105} x2={492} y2={105} />
      <rect x={496} y={62} width={154} height={86} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>تأیید بازسازی</title>
      </rect>
      <text x={573} y={90} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        تطبیق با منبع
      </text>
      <text x={573} y={114} textAnchor="middle" fontSize={8.1} className="fill-slate-700 font-mono dark:fill-slate-200">
        count ≈ 2.2B ✓
      </text>
      <text x={573} y={134} textAnchor="middle" fontSize={8.1} className="fill-slate-700 font-mono dark:fill-slate-200">
        sum = source ✓
      </text>
      <rect x={30} y={184} width={620} height={112} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>مراحل بازسازی</title>
      </rect>
      <text x={340} y={212} textAnchor="middle" fontSize={9.1} className="fill-slate-800 dark:fill-slate-100">
        مسیر بازسازی کامل باید همیشه قابل اجرا و آزمایش‌شده باشد:
      </text>
      <text x={340} y={240} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        ۱) جدول مقصد تازه یا خالی · ۲) بارگذاری از منبع با همان ترتیب و قواعد
      </text>
      <text x={340} y={266} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        ۳) مقایسهٔ تعداد و جمع مبلغ با منبع · ۴) سنجش مدت زمان واقعی بازسازی
      </text>
      <text x={340} y={338} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        این تمیزترین شکل بازیابی است، به شرطی که منبع تاریخچه را نگه داشته باشد.
      </text>
    </>
  )
}

function CostView() {
  const rows = [
    {
      name: 'analytics.tx (خام)',
      size: '~1.4 TiB',
      width: 540,
      mark: 'bad' as const,
      note: 'از منبع بازسازی می‌شود؛ بکاپ کامل گران است',
    },
    {
      name: 'analytics.tx_daily_agg',
      size: '~12 GiB (فرضی)',
      width: 100,
      mark: 'ok' as const,
      note: 'تجمیعی و کوچک؛ نامزد اصلی بکاپ',
    },
    {
      name: 'DDL + config + users',
      size: '~2 MB',
      width: 28,
      mark: 'ok' as const,
      note: 'در مخزن کد، همراه تاریخچهٔ تغییرات',
    },
  ]
  return (
    <>
      <Title>هزینهٔ بکاپ در برابر ارزش داده</Title>
      {rows.map((row, index) => {
        const y = 64 + index * 88
        return (
          <g key={row.name}>
            <text x={32} y={y} fontSize={8.8} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
              {row.name}
            </text>
            <text x={650} y={y} textAnchor="end" fontSize={8.6} className="fill-slate-600 font-mono dark:fill-slate-300">
              {row.size}
            </text>
            <rect x={32} y={y + 10} width={618} height={26} rx={7} strokeWidth={1.2} className={boxClass('idle')}>
              <title>{row.name}</title>
            </rect>
            <rect
              x={34}
              y={y + 12}
              width={row.width}
              height={22}
              rx={5}
              className={
                row.mark === 'bad'
                  ? 'fill-rose-400 dark:fill-rose-500'
                  : 'fill-emerald-400 dark:fill-emerald-500'
              }
            />
            <text x={32} y={y + 56} fontSize={8} className="fill-slate-500 dark:fill-slate-400">
              {row.note}
            </text>
          </g>
        )
      })}
      <rect x={30} y={320} width={620} height={36} rx={8} strokeWidth={1.2} className={boxClass('active')}>
        <title>اصل تمرکز بکاپ</title>
      </rect>
      <text x={340} y={343} textAnchor="middle" fontSize={8.7} className="fill-primary-800 dark:fill-primary-200">
        بکاپ را روی چیزهای کوچک و غیرقابل‌بازسازی متمرکز کنید.
      </text>
    </>
  )
}

function BackupView() {
  return (
    <>
      <Title>BACKUP TABLE — بکاپ بومی ClickHouse</Title>
      <rect x={30} y={54} width={620} height={104} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>دستور بکاپ</title>
      </rect>
      {[
        'BACKUP TABLE analytics.tx_daily_agg',
        "TO Disk('backups', '2026-12-30/tx_daily_agg')",
        '',
        '-- یا مقصد ابری: TO S3(...)',
      ].map((line, index) => (
        <text
          key={index}
          x={48}
          y={80 + index * 20}
          fontSize={8.5}
          className="fill-slate-800 font-mono dark:fill-slate-100"
        >
          {line}
        </text>
      ))}
      <rect x={30} y={178} width={300} height={92} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>نتیجه بکاپ</title>
      </rect>
      <text x={180} y={206} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        نتیجه در clickhouse-client
      </text>
      <text x={180} y={232} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        status = BACKUP_CREATED (نسخه‌به‌نسخه)
      </text>
      <text x={180} y={254} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        یک شناسهٔ بکاپ هم برمی‌گردد
      </text>
      <Arrow x1={332} y1={224} x2={388} y2={224} />
      <rect x={392} y={172} width={258} height={104} rx={9} strokeWidth={1.4} className={boxClass('active')}>
        <title>مقصد بکاپ</title>
      </rect>
      <text x={521} y={200} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        مقصد: backups/2026-12-30/
      </text>
      <text x={521} y={226} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx_daily_agg/
      </text>
      <text x={521} y={250} textAnchor="middle" fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        فایل‌های بومی بکاپ + متادیتا
      </text>
      <text x={521} y={268} textAnchor="middle" fontSize={7.6} className="fill-slate-500 dark:fill-slate-400">
        نه اسنپ‌شات تراکنشی پایگاه داده
      </text>
      <text x={340} y={316} textAnchor="middle" fontSize={9} className="fill-slate-700 dark:fill-slate-200">
        BACKUP روی جدول کوچک سریع و ارزان است؛ روی جدول خام بزرگ، پرهزینه.
      </text>
      <text x={340} y={346} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        بکاپ را روی جدول‌های تجمیعی و ابعاد بگیرید، نه روی هر چیزی که در سرور است.
      </text>
    </>
  )
}

function CodeView() {
  const files = [
    { path: 'sql/tables/tx_daily_agg.sql', note: 'CREATE TABLE' },
    { path: 'sql/views/mv_tx_daily.sql', note: 'VIEW + MV' },
    { path: 'config/users.d/etl.xml', note: 'کاربران و پروفایل‌ها' },
    { path: 'migrations/2026_12_30_add_channel.sql', note: 'تغییر ساختار' },
  ]
  return (
    <>
      <Title>لایهٔ سوم — چیزهایی که در داده نیستند</Title>
      <rect x={30} y={54} width={250} height={210} rx={10} strokeWidth={1.4} className={boxClass('ok')}>
        <title>مخزن کد</title>
      </rect>
      <text x={155} y={82} textAnchor="middle" fontSize={9.5} fontWeight={700} className="fill-emerald-800 font-mono dark:fill-emerald-200">
        git repository
      </text>
      <text x={52} y={112} fontSize={8.3} className="fill-slate-800 font-mono dark:fill-slate-100">
        analytics/
      </text>
      {files.map((file, index) => (
        <text key={file.path} x={62} y={138 + index * 27} fontSize={7.7} className="fill-slate-700 font-mono dark:fill-slate-200">
          {file.path}
        </text>
      ))}
      <Arrow x1={282} y1={154} x2={336} y2={154} />
      <rect x={340} y={54} width={310} height={210} rx={10} strokeWidth={1.4} className={boxClass('idle')}>
        <title>خروجی SHOW CREATE</title>
      </rect>
      <text x={495} y={82} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        استخراج از سرور
      </text>
      {[
        'SHOW CREATE TABLE analytics.tx',
        'SHOW CREATE TABLE analytics.mv_tx_daily',
        'SHOW CREATE USER etl',
        'SELECT * FROM system.users',
      ].map((line, index) => (
        <text key={line} x={360} y={114 + index * 30} fontSize={8} className="fill-slate-700 font-mono dark:fill-slate-200">
          {line}
        </text>
      ))}
      <rect x={30} y={286} width={620} height={52} rx={9} strokeWidth={1.3} className={boxClass('warn')}>
        <title>جدول بدون تعریف ویو و تنظیمات</title>
      </rect>
      <text x={340} y={317} textAnchor="middle" fontSize={9.1} className="fill-amber-800 dark:fill-amber-200">
        جدول بدون تعریف ویو و بدون تنظیمات، نصفه است.
      </text>
      <text x={340} y={366} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        این لایه کوچک است، اما نبودش بازیابی را به بازنویسی دستی و خطاپذیر تبدیل می‌کند.
      </text>
    </>
  )
}

function RestoreTestView() {
  return (
    <>
      <Title>بازیابی آزمایشی — بکاپ بدون تست، بکاپ نیست</Title>
      <rect x={30} y={54} width={620} height={86} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>دستور بازیابی آزمایشی</title>
      </rect>
      <text x={48} y={80} fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        RESTORE TABLE analytics.tx_daily_agg
      </text>
      <text x={48} y={100} fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        {'  AS analytics.tx_daily_agg_check'}
      </text>
      <text x={48} y={120} fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        {"FROM Disk('backups', '2026-12-30/tx_daily_agg')"}
      </text>
      <rect x={30} y={160} width={286} height={112} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>مقایسه بازیابی</title>
      </rect>
      <text x={173} y={188} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        جدول اصلی
      </text>
      <text x={173} y={216} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        rows = 3,650
      </text>
      <text x={173} y={240} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        sum = 48,235,120,000
      </text>
      <text x={173} y={262} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        tx_daily_agg
      </text>
      <rect x={364} y={160} width={286} height={112} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>مقایسه بازیابی</title>
      </rect>
      <text x={507} y={188} textAnchor="middle" fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        جدول بازیابی‌شده
      </text>
      <text x={507} y={216} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        rows = 3,650 ✓
      </text>
      <text x={507} y={240} textAnchor="middle" fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        sum = 48,235,120,000 ✓
      </text>
      <text x={507} y={262} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        tx_daily_agg_check
      </text>
      <text x={340} y={304} textAnchor="middle" fontSize={8.7} className="fill-slate-600 dark:fill-slate-300">
        هر چند ماه روی محیط دیگر بازیابی کنید و گزارش را از آن بگیرید.
      </text>
      <text x={340} y={336} textAnchor="middle" fontSize={9} className="fill-slate-700 dark:fill-slate-200">
        فقط عدد برابر کافی نیست؛ بازهٔ زمانی و جمع مبلغ را هم تطبیق دهید.
      </text>
      <text x={340} y={366} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        نام مقصد را تازه بگیرید تا با جدول اصلی اشتباه نشود.
      </text>
    </>
  )
}

function ClusterView() {
  return (
    <>
      <Title>بکاپ در کلاستر — یک نود کافی نیست</Title>
      <rect x={30} y={52} width={620} height={58} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>بکاپ تک‌نود</title>
      </rect>
      <text x={48} y={76} fontSize={8.8} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        نادرست: BACKUP از یک نود در کلاستر چندشاردی
      </text>
      <text x={48} y={97} fontSize={8.1} className="fill-slate-700 dark:fill-slate-200">
        آن نود فقط دادهٔ شارد خودش را دارد؛ شارد دیگر در بکاپ نیست.
      </text>
      <rect x={30} y={122} width={620} height={72} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>بکاپ درست کلاستر</title>
      </rect>
      <text x={48} y={146} fontSize={8.8} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        درست: BACKUP ... ON CLUSTER با مقصد مشترک S3 یا دیسک مشترک
      </text>
      <text x={48} y={168} fontSize={6.9} className="fill-slate-700 font-mono dark:fill-slate-200">
        {`BACKUP TABLE analytics.tx_daily_agg ON CLUSTER 'bank_cluster' TO S3(...)`}
      </text>
      <text x={48} y={185} fontSize={8} className="fill-slate-600 dark:fill-slate-300">
        یا از هر شارد یک نسخهٔ جداگانه از یک replica سالم بگیرید.
      </text>
      <rect x={30} y={208} width={620} height={66} rx={9} strokeWidth={1.3} className={boxClass('active')}>
        <title>بازیابی کلاستر</title>
      </rect>
      <text x={48} y={232} fontSize={8.8} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        بازیابی: روی ساختار یکسان، با ON CLUSTER
      </text>
      <text x={48} y={254} fontSize={7} className="fill-slate-700 font-mono dark:fill-slate-200">
        {`SYSTEM SYNC REPLICA ON CLUSTER 'bank_cluster' analytics.tx_daily_agg`}
      </text>
      <text x={340} y={302} textAnchor="middle" fontSize={8.7} className="fill-slate-600 dark:fill-slate-300">
        مقصد ON CLUSTER باید برای همهٔ میزبان‌ها مشترک باشد؛ آرشیو zip/tar در این حالت پذیرفته نیست.
      </text>
      <text x={340} y={332} textAnchor="middle" fontSize={8.7} className="fill-slate-700 dark:fill-slate-200">
        ساختار جدول‌ها باید یکسان باشد، وگرنه بخش‌های بکاپ سازگار نیستند.
      </text>
      <text x={340} y={364} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        با ON CLUSTER، برای جدول‌های تکثیری هر بخش یک بار ذخیره می‌شود و replicaها از آن می‌گیرند.
      </text>
    </>
  )
}

function RulesView() {
  const rules = [
    {
      title: 'بازسازی از منبع',
      sub: 'آزمایش‌شده و همیشه قابل اجرا',
      mark: 'active' as const,
    },
    {
      title: 'بکاپ جدول‌های تجمیعی',
      sub: 'کوچک، ارزشمند، غیرقابل‌بازسازی',
      mark: 'ok' as const,
    },
    {
      title: 'DDL و config در git',
      sub: 'ساختار، ویوها، کاربران، تنظیمات',
      mark: 'ok' as const,
    },
    {
      title: 'تست بازیابی دوره‌ای',
      sub: 'روی محیط دیگر، با نام تازه',
      mark: 'ok' as const,
    },
  ]
  return (
    <>
      <Title>چهار قاعدهٔ بکاپ و بازیابی</Title>
      {rules.map((rule, index) => {
        const col = index % 2
        const row = Math.floor(index / 2)
        const x = 30 + col * 320
        const y = 58 + row * 92
        return (
          <g key={rule.title}>
            <rect x={x} y={y} width={300} height={76} rx={9} strokeWidth={1.4} className={boxClass(rule.mark)}>
              <title>{rule.title}</title>
            </rect>
            <text x={x + 20} y={y + 30} fontSize={9.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
              {rule.title}
            </text>
            <text x={x + 20} y={y + 54} fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
              {rule.sub}
            </text>
          </g>
        )
      })}
      <rect x={30} y={260} width={620} height={72} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>اصل نهایی بکاپ</title>
      </rect>
      <text x={340} y={288} textAnchor="middle" fontSize={9.1} className="fill-slate-800 dark:fill-slate-100">
        در کلاستر: بکاپ شاردبه‌شارد یا ON CLUSTER با مقصد مشترک.
      </text>
      <text x={340} y={314} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        و بازیابی فقط روی ساختار یکسان و با همگام‌سازی replicaها معنا دارد.
      </text>
    </>
  )
}

export function Clickhouse2BackupExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="اگر سرور از دست برود، کدام داده را از کجا برمی‌گردانیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      context={
        <span>
          bank_arin · source replay · BACKUP TABLE · RESTORE AS check ·
          DDL in git · BACKUP ON CLUSTER
        </span>
      }
      figureLabel="نمودار گام‌به‌گام بکاپ و بازیابی ClickHouse: سه لایهٔ بکاپ، بازسازی از منبع، بکاپ بومی، DDL در مخزن کد، بازیابی آزمایشی و بکاپ کلاستر"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="بکاپ بومی ClickHouse از فایل‌های بخش‌ها و متادیتا ساخته می‌شود و اسنپ‌شات تراکنشی نقطه‌زمانی نیست؛ نوشتن‌های هم‌زمان ممکن است در لحظه‌های کمی متفاوت دیده شوند."
    >
      {snapshot.mode === 'overview' ? <OverviewView /> : null}
      {snapshot.mode === 'replay' ? <ReplayView /> : null}
      {snapshot.mode === 'cost' ? <CostView /> : null}
      {snapshot.mode === 'backup' ? <BackupView /> : null}
      {snapshot.mode === 'code' ? <CodeView /> : null}
      {snapshot.mode === 'restore-test' ? <RestoreTestView /> : null}
      {snapshot.mode === 'cluster' ? <ClusterView /> : null}
      {snapshot.mode === 'rules' ? <RulesView /> : null}
    </ExplainerFrame>
  )
}
