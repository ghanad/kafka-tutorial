import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'star' | 'wide' | 'mv' | 'average' | 'ratio' | 'states'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  highlight?: number
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در انبار دادهٔ ستاره‌ای کلاسیک، جدول واقعی <Ltr>tx</Ltr> فقط کلیدهای ابعاد را
        دارد و نام شعبه، کانال و نوع در جدول‌های ابعاد جدا هستند. هر گزارش برای
        رسیدن به نام‌ها باید <Ltr>JOIN</Ltr> بزند؛ همان کاری که در{' '}
        <Ltr>ClickHouse</Ltr> گران تمام می‌شود.
      </>
    ),
    mode: 'star',
  },
  {
    caption: (
      <>
        در الگوی <Ltr>ClickHouse</Ltr>، جدول واقعی پهن است: یک ردیف به ازای هر
        رویداد با ستون‌های ابعاد تخت. ردیف تراکنش ۱۰۰۱ حالا نام شعبه، کانال و نوع را
        کنار هم دارد و برای گزارش گردش شعبه هیچ <Ltr>JOIN</Ltr>ی لازم نیست.
      </>
    ),
    mode: 'wide',
  },
  {
    caption: (
      <>
        نام شعبه و کانال و نوع تکرار می‌شوند، اما چون تعداد مقادیرشان کم است با{' '}
        <Ltr>LowCardinality</Ltr> به شناسه‌های کوچک فشرده می‌شوند. حجم اضافه ناچیز
        است و در سناریوی این فصل هر گزارش به‌جای <Ltr>JOIN</Ltr> روی صدها میلیون
        ردیف، نام‌ها را از همان ردیف می‌خواند.
      </>
    ),
    mode: 'wide',
    highlight: 1,
  },
  {
    caption: (
      <>
        <Ltr>Materialized View</Ltr> روی هر بلوک درج اجرا می‌شود و چهار ردیف پایه را
        بر اساس روز، شعبه و نوع گروه می‌زند: دو تراکنش کارت شعبهٔ مرکزی در یک روز
        به یک ردیف متریک با جمع ۲۰۰ و شمارش ۲ تبدیل می‌شوند. در این مثال ساده فرض
        می‌کنیم این چهار ردیف از قبل وضعیت معتبر و یکتا هستند؛ ویو تکرار یا نسخهٔ
        قدیمی را حذف نمی‌کند.
      </>
    ),
    mode: 'mv',
  },
  {
    caption: (
      <>
        داشبورد گردش روزانه به تفکیک شعبه از جدول متریک می‌خواند، نه از جدول واقعی.
        در سناریوی آموزشی فرض می‌کنیم در جدول واقعی ۷۲۰ میلیون ردیف برای شش ماه
        وجود دارد و جدول متریک با ده شعبه و سه نوع در همان بازه حدود نود هزار ردیف
        دارد؛ این‌ها اعداد نمایشی‌اند. تفاوت حجم خوانده‌شده بزرگ است، اما میزان
        واقعی آن را برای داده‌ی خودتان اندازه بگیرید.
      </>
    ),
    mode: 'mv',
    highlight: 1,
  },
  {
    caption: (
      <>
        اگر متریک موردنیاز میانگین مبلغ است، آن را به‌عنوان یک عدد ذخیره نکنید؛
        میانگین میانگین‌ها غلط است. جمع و شمارش را نگه دارید و در زمان کوئری میانگین
        را از <Ltr>sum(amount_sum) / sum(tx_count)</Ltr> بگیرید تا ترکیب روزها و
        شعبه‌ها درست بماند؛ مشروط به اینکه تعریف معیار و مبنای داده در همهٔ جدول‌ها
        یکی باشد.
      </>
    ),
    mode: 'average',
  },
  {
    caption: (
      <>
        برای متریک نسبتی مثل نرخ موفقیت هم همین قاعده برقرار است: صورت و مخرج را
        جدا نگه دارید. اگر ۹۰٪ موفقیت روز اول و ۵۰٪ روز دوم را ذخیره کنید، میانگین
        ساده ۷۰٪ می‌شود؛ اما اگر روز اول ۱۰ تراکنش و روز دوم ۱۰۰ تراکنش باشد، نرخ
        واقعی (۹ + ۵۰) تقسیم بر ۱۱۰ یعنی حدود ۵۳٫۶٪ است.
      </>
    ),
    mode: 'ratio',
  },
  {
    caption: (
      <>
        وقتی جدول‌های متریک در دانه‌بندی‌های مختلف ساخته می‌شوند و همه از یک مبنای
        معتبر و با تعریف معیار یکسان تغذیه می‌شوند، جمع‌پذیری و حالت‌های تجمیعی
        سازگاری اعداد را حفظ می‌کنند. <Ltr>SummingMergeTree</Ltr> و{' '}
        <Ltr>AggregatingMergeTree</Ltr> در <Ltr>merge</Ltr> پس‌زمینه ردیف‌های هم‌کلید
        را با هم ترکیب می‌کنند؛ چه از جدول روزانه جمع بزنید و چه از جدول ماهانه،
        عدد نهایی یکی است. این سازگاری جای حذف تکرار و بازسازی اصلاح‌ها را نمی‌گیرد.
      </>
    ),
    mode: 'states',
  },
  {
    caption: (
      <>
        قاعدهٔ طراحی: جدول واقعی پهن با ابعاد تخت و <Ltr>LowCardinality</Ltr>،
        جدول‌های متریک جمع‌پذیر که از گزارش‌های واقعی متولد می‌شوند، و مبنای
        گزارش که آخرین وضعیت معتبر هر تراکنش را رعایت می‌کند. اصلاح و بازپخش باید
        محدودهٔ متأثر را کنترل‌شده جایگزین کند؛ هر متریکی که جمع‌پذیر نیست باید به
        اجزای جمع‌پذیر تجزیه شود.
      </>
    ),
    mode: 'states',
    highlight: 1,
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text x={28} y={28} fontSize={10.5} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
      {children}
    </text>
  )
}

function StarView() {
  return (
    <>
      <Title>مدل ستاره‌ای کلاسیک: ابعاد جدا و JOIN در هر گزارش</Title>
      <rect x={252} y={58} width={176} height={86} rx={8} strokeWidth={1.4} className={boxClass('active')} />
      <text x={340} y={84} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
        fact_tx
      </text>
      <text x={340} y={104} textAnchor="middle" fontSize={7.5} className="fill-slate-600 font-mono dark:fill-slate-300">
        tx_id, branch_id, channel_id,
      </text>
      <text x={340} y={120} textAnchor="middle" fontSize={7.5} className="fill-slate-600 font-mono dark:fill-slate-300">
        type_id, amount, tx_time
      </text>

      {[
        { label: 'dim_branch', x: 28, y: 56, detail: 'branch_id, branch_name' },
        { label: 'dim_channel', x: 480, y: 56, detail: 'channel_id, channel_name' },
        { label: 'dim_type', x: 252, y: 206, detail: 'type_id, type_name' },
      ].map((dim) => (
        <g key={dim.label}>
          <rect x={dim.x} y={dim.y} width={172} height={64} rx={8} strokeWidth={1.2} className={boxClass('warn')} />
          <text x={dim.x + 86} y={dim.y + 24} textAnchor="middle" fontSize={8.5} fontWeight={700} className="fill-slate-800 font-mono dark:fill-slate-100">
            {dim.label}
          </text>
          <text x={dim.x + 86} y={dim.y + 46} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-400">
            {dim.detail}
          </text>
        </g>
      ))}

      <path d="M 200 88 L 252 88" strokeWidth={1.5} strokeDasharray="5 4" className={edgeClass(false)} />
      <path d="M 480 88 L 428 88" strokeWidth={1.5} strokeDasharray="5 4" className={edgeClass(false)} />
      <path d="M 340 206 L 340 144" strokeWidth={1.5} strokeDasharray="5 4" className={edgeClass(false)} />
      <text x={492} y={184} fontSize={8.5} className="fill-amber-700 dark:fill-amber-300">
        هر گزارش: چند JOIN
      </text>
      <text x={32} y={204} fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
        ابعاد نرمال‌شده و کم‌حجم
      </text>
      <text x={32} y={222} fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
        اما JOIN در هر کوئری واقعی
      </text>
    </>
  )
}

function WideView({ highlight = -1 }: { highlight?: number }) {
  const rows = [
    { id: '1001', branch: 'central', name: 'Central', channel: 'card', type: 'card', amount: '120' },
    { id: '1002', branch: 'central', name: 'Central', channel: 'card', type: 'card', amount: '80' },
    { id: '1003', branch: 'central', name: 'Central', channel: 'net', type: 'net', amount: '40' },
  ]
  const widths = [54, 76, 90, 70, 62, 70]
  const xs = [32, 86, 162, 252, 322, 384]
  return (
    <>
      <Title>جدول واقعی پهن: همهٔ ابعاد کنار رویداد</Title>
      <rect x={28} y={46} width={624} height={36} rx={7} strokeWidth={1.2} className={boxClass('idle')} />
      {['tx_id', 'branch', 'branch_name', 'channel', 'tx_type', 'amount'].map((column, index) => (
        <text
          key={column}
          x={xs[index] + widths[index] / 2}
          y={69}
          textAnchor="middle"
          fontSize={7.8}
          fontWeight={700}
          className="fill-slate-600 font-mono dark:fill-slate-300"
        >
          {column}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = 86 + rowIndex * 36
        return (
          <g key={row.id}>
            <rect x={28} y={y} width={624} height={32} rx={5} strokeWidth={1} className={boxClass(highlight === 1 && rowIndex === 0 ? 'active' : 'idle')} />
            {[row.id, row.branch, row.name, row.channel, row.type, row.amount].map((value, index) => (
              <text
                key={index}
                x={xs[index] + widths[index] / 2}
                y={y + 20}
                textAnchor="middle"
                fontSize={8}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {value}
              </text>
            ))}
          </g>
        )
      })}
      <rect x={28} y={212} width={624} height={86} rx={8} strokeWidth={1.2} className={boxClass(highlight === 1 ? 'active' : 'ok')} />
      <text x={48} y={240} fontSize={9.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        branch_name با LowCardinality ذخیره می‌شود
      </text>
      <text x={48} y={264} fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        مقادیر تکراری مثل Central به شناسه‌های کوچک تبدیل می‌شوند؛ فشرده‌سازی بهتر و خواندن ارزان‌تر.
      </text>
      <text x={48} y={286} fontSize={8.5} className="fill-emerald-700 dark:fill-emerald-300">
        گزارش‌ها دیگر هیچ JOINای لازم ندارند.
      </text>
    </>
  )
}

function MvView({ highlight = -1 }: { highlight?: number }) {
  const source = [
    ['1001', '11-01', 'central', 'card', '120'],
    ['1002', '11-01', 'central', 'card', '80'],
    ['1003', '11-01', 'central', 'net', '40'],
    ['1004', '11-01', 'east', 'card', '60'],
  ]
  const target = [
    ['11-01', 'central', 'card', '200', '2'],
    ['11-01', 'central', 'net', '40', '1'],
    ['11-01', 'east', 'card', '60', '1'],
  ]
  return (
    <>
      <Title>{highlight === 1 ? 'داشبورد از جدول متریک کوچک می‌خواند' : 'Materialized View: تجمیع روی هر بلوک درج'}</Title>
      <rect x={28} y={52} width={252} height={124} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
      <text x={154} y={74} textAnchor="middle" fontSize={8.5} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx (raw)
      </text>
      {source.map((row, index) => (
        <text key={row[0]} x={40} y={96 + index * 19} fontSize={7.4} className="fill-slate-600 font-mono dark:fill-slate-300">
          {row.join('  ')}
        </text>
      ))}

      <path d="M 284 114 L 350 114" strokeWidth={1.8} strokeDasharray="5 4" className={edgeClass(true)} />
      <text x={318} y={102} textAnchor="middle" fontSize={7.5} fontWeight={700} className="fill-primary-700 dark:fill-primary-300">
        MV
      </text>
      <text x={318} y={132} textAnchor="middle" fontSize={7} className="fill-slate-500 dark:fill-slate-400">
        گروه‌بندی
      </text>

      <rect x={356} y={52} width={296} height={124} rx={8} strokeWidth={1.4} className={boxClass(highlight === 1 ? 'active' : 'ok')} />
      <text x={504} y={74} textAnchor="middle" fontSize={8.5} fontWeight={700} className="fill-slate-700 font-mono dark:fill-slate-200">
        tx_daily_metric (SummingMergeTree)
      </text>
      {target.map((row, index) => (
        <text key={`${row[1]}-${row[2]}`} x={368} y={96 + index * 19} fontSize={7.4} className="fill-slate-800 font-mono dark:fill-slate-100">
          {row.join('  ')}
        </text>
      ))}

      <rect x={28} y={198} width={624} height={62} rx={8} strokeWidth={1.2} className={boxClass(highlight === 1 ? 'active' : 'idle')} />
      <text x={46} y={224} fontSize={9.2} className="fill-slate-800 dark:fill-slate-100">
        برآورد سناریوی آموزشی: جدول پایه ≈ ۷۲۰M ردیف · جدول متریک روزانه ≈ ۹۰K ردیف
      </text>
      <text x={46} y={246} fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        گزارش گردش روزانه به تفکیک شعبه: از جدول متریک، بدون خواندن دادهٔ خام
      </text>
    </>
  )
}

function AverageView() {
  return (
    <>
      <Title>میانگین جمع‌پذیر نیست: جمع و شمارش را نگه دارید</Title>
      <rect x={28} y={54} width={286} height={118} rx={8} strokeWidth={1.4} className={boxClass('bad')} />
      <text x={46} y={80} fontSize={9.5} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        اشتباه: ذخیرهٔ avg_amount
      </text>
      <text x={46} y={106} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        روز ۱: ۲ تراکنش، میانگین ۱۰۰
      </text>
      <text x={46} y={126} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        روز ۲: ۱۰ تراکنش، میانگین ۱۰۰۰
      </text>
      <text x={46} y={150} fontSize={8.5} className="fill-rose-700 dark:fill-rose-300">
        میانگین ساده: ۵۵۰ ✗ (واقعی: ۸۵۰)
      </text>

      <rect x={338} y={54} width={314} height={118} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
      <text x={356} y={80} fontSize={9.5} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        درست: amount_sum و tx_count
      </text>
      <text x={356} y={106} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        روز ۱: sum=200, count=2
      </text>
      <text x={356} y={126} fontSize={8.5} className="fill-slate-700 dark:fill-slate-200">
        روز ۲: sum=10000, count=10
      </text>
      <text x={356} y={150} fontSize={8.5} className="fill-emerald-700 dark:fill-emerald-300">
        sum(sum) / sum(count) = ۱۰۲۰۰ / ۱۲ = ۸۵۰ ✓
      </text>

      <rect x={28} y={198} width={624} height={58} rx={8} strokeWidth={1.1} className={boxClass('idle')} />
      <text x={46} y={224} fontSize={9} className="fill-slate-700 dark:fill-slate-200">
        SELECT sum(amount_sum) / sum(tx_count) AS avg_amount
      </text>
      <text x={46} y={244} fontSize={8.3} className="fill-slate-500 dark:fill-slate-400">
        در هر دانه‌بندی و هر بازه‌ای، این نسبت درست است؛ میانگین ذخیره‌شده نه.
      </text>
    </>
  )
}

function RatioView() {
  return (
    <>
      <Title>متریک نسبتی: صورت و مخرج را جدا نگه دارید</Title>
      <rect x={28} y={52} width={624} height={96} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
      <text x={46} y={78} fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        روز ۱: ۹ موفق از ۱۰ تراکنش (۹۰٪) · روز ۲: ۵۰ موفق از ۱۰۰ تراکنش (۵۰٪)
      </text>
      <text x={46} y={104} fontSize={8.5} className="fill-rose-700 dark:fill-rose-300">
        اشتباه: میانگین دو درصد = ۷۰٪ ✗
      </text>
      <text x={46} y={126} fontSize={8.5} className="fill-emerald-700 dark:fill-emerald-300">
        درست: (۹ + ۵۰) / (۱۰ + ۱۰۰) = ۵۹ / ۱۱۰ ≈ ۵۳٫۶٪ ✓
      </text>

      <rect x={28} y={174} width={286} height={82} rx={8} strokeWidth={1.4} className={boxClass('bad')} />
      <text x={46} y={200} fontSize={9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        ذخیرهٔ success_rate
      </text>
      <text x={46} y={224} fontSize={8.3} className="fill-slate-600 font-mono dark:fill-slate-300">
        success_rate Decimal(5,4)
      </text>
      <text x={46} y={244} fontSize={8.3} className="fill-rose-700 dark:fill-rose-300">
        وزن روزها از بین می‌رود
      </text>

      <rect x={338} y={174} width={314} height={82} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
      <text x={356} y={200} fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        ذخیرهٔ success_count و total_count
      </text>
      <text x={356} y={224} fontSize={8.3} className="fill-slate-600 font-mono dark:fill-slate-300">
        sum(success_count) / sum(total_count)
      </text>
      <text x={356} y={244} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        در صورت یکسان بودن تعریف معیار درست است
      </text>
    </>
  )
}

function StatesView({ highlight = -1 }: { highlight?: number }) {
  return (
    <>
      <Title>{highlight === 1 ? 'قاعدهٔ طراحی جدول‌های متریک' : 'حالت تجمیعی: ترکیب درست در merge و کوئری'}</Title>
      <rect x={28} y={54} width={286} height={140} rx={8} strokeWidth={1.3} className={boxClass('idle')} />
      <text x={171} y={80} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        جدول روزانه
      </text>
      <text x={46} y={108} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        11-01 · central · sum=200 · cnt=2
      </text>
      <text x={46} y={128} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        11-02 · central · sum=150 · cnt=3
      </text>
      <text x={46} y={152} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        AggregatingMergeTree: state-ها
      </text>
      <text x={46} y={172} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        در merge با هم ترکیب می‌شوند
      </text>

      <path d="M 314 124 L 350 124" strokeWidth={1.6} strokeDasharray="5 4" className={edgeClass(true)} />

      <rect x={356} y={54} width={296} height={140} rx={8} strokeWidth={1.4} className={boxClass('ok')} />
      <text x={504} y={80} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        جدول ماهانه / بازهٔ بزرگ
      </text>
      <text x={374} y={108} fontSize={8.3} className="fill-slate-700 font-mono dark:fill-slate-200">
        11 · central · sum=350 · cnt=5
      </text>
      <text x={374} y={136} fontSize={8.3} className="fill-slate-600 dark:fill-slate-300">
        چه از روزانه جمع بزنید، چه از ماهانه:
      </text>
      <text x={374} y={156} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        sum(amount_sum) = 350
      </text>
      <text x={374} y={176} fontSize={8.3} className="fill-emerald-700 dark:fill-emerald-300">
        sum(tx_count) = 5
      </text>

      <rect x={28} y={220} width={624} height={64} rx={8} strokeWidth={1.2} className={boxClass(highlight === 1 ? 'active' : 'idle')} />
      <text x={46} y={246} fontSize={8.8} className="fill-slate-700 dark:fill-slate-200">
        هر جدول متریک باید جمع‌پذیر باشد و از یک گزارش واقعی متولد شود.
      </text>
      <text x={46} y={268} fontSize={8.5} className="fill-slate-500 dark:fill-slate-400">
        میانگین ← جمع و شمارش · نسبت ← صورت و مخرج · یکتاشماری/صدک ← AggregateFunction state
      </text>
    </>
  )
}

export function Clickhouse2StarMetricExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا جدول واقعی ClickHouse پهن است و جدول متریک باید جمع‌پذیر باشد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسهٔ مدل ستاره‌ای کلاسیک با جدول واقعی پهن، Materialized View و جدول متریک، و توضیح جمع‌پذیری میانگین و نسبت"
      viewBox="0 0 680 300"
      minWidth={630}
      context={
        <span>
          analytics.tx (wide fact) · tx_daily_metric (SummingMergeTree) · MV groups by
          day, branch, tx_type · گزارش از مبنای وضعیت معتبر
        </span>
      }
      footnote="اعداد نمایشی سناریوی آموزشی‌اند، نه بنچمارک؛ اصل موضوع پرهیز از JOIN، جمع‌پذیری متریک‌ها و کنترل درستی و اصلاح داده است."
    >
      {snapshot.mode === 'star' ? <StarView /> : null}
      {snapshot.mode === 'wide' ? <WideView highlight={snapshot.highlight} /> : null}
      {snapshot.mode === 'mv' ? <MvView highlight={snapshot.highlight} /> : null}
      {snapshot.mode === 'average' ? <AverageView /> : null}
      {snapshot.mode === 'ratio' ? <RatioView /> : null}
      {snapshot.mode === 'states' ? <StatesView highlight={snapshot.highlight} /> : null}
    </ExplainerFrame>
  )
}
