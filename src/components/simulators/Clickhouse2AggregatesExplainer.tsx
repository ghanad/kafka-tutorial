import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface Snapshot {
  caption: ReactNode
  note: string
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول‌های تجمیعی از پرسش‌ها و قرارداد گزارش ساخته می‌شوند، نه از حدس. صفحهٔ
        زیر چهار کاندید را نشان می‌دهد: روزانهٔ شعبه، ماهانهٔ نظارتی، هفتگی میانگین و
        مشتری و ماه. سرنوشت هر کدام یک تصمیم معماری جداست.
      </>
    ),
    note: 'قاعده: هر جدول باید یک پرسش مشخص و یک دلیل هزینه‌ای روشن داشته باشد.',
  },
  {
    caption: (
      <>
        جدول اول، گردش روزانهٔ شعبه و کانال: دانه‌بندی «روز، کد شعبه، کانال، نوع
        تراکنش» و تجمیع تعداد و مجموع مبلغ. موتور <Ltr>SummingMergeTree</Ltr> با
        همان دانه‌بندی در <Ltr>ORDER BY</Ltr> به کار می‌رود، اما جدول از{' '}
        <Ltr>tx_state</Ltr> با بازسازی کنترل‌شده و فقط وضعیت <Ltr>success</Ltr> پر
        می‌شود؛ نه با یک ویوی افزایشی روی ورودی خام. موتور فقط ردیف‌های هم‌کلید را
        فشرده می‌کند و تضمین درستی اعداد از قرارداد و بازسازی می‌آید. تخمین «چند صد
        هزار ردیف در برابر ده‌ها میلیون ردیف خام» فرض سناریو است و باید با حجم واقعی
        سنجیده شود.
      </>
    ),
    note: 'پرسش ۱ و ۲: جدول روزانه از tx_state بازسازی می‌شود؛ جمع و شمارش برای بازه‌های بزرگ‌تر کافی است.',
  },
  {
    caption: (
      <>
        برای گزارش ماهانهٔ نظارتی به تفکیک کانال و نوع، تیم ابتدا یک جدول دوم
        ماهانه ساخت. اما همان جدول روزانه با <Ltr>WHERE</Ltr> روی بازه و{' '}
        <Ltr>GROUP BY</Ltr> روی کانال و نوع و جمع کردن شعبه‌ها همین گزارش را می‌دهد؛
        چون جمع و شمارش جمع‌پذیرند و مرز روز در <Ltr>Asia/Tehran</Ltr> یکی است.
        ماهانه پیش‌فرض نیست؛ فقط با شاهد هزینه یا زمان پاسخ توجیه دارد.
      </>
    ),
    note: 'پرسش ۲: جدول روزانه + GROUP BY channel, tx_type ← جدول ماهانه لازم نیست.',
  },
  {
    caption: (
      <>
        جدول ماهانهٔ نظارتی حذف شد، چون فقط پرسش‌هایی را جواب می‌داد که جدول اول
        پوشش می‌داد و در عوض هزینهٔ نوشتن، ذخیره، <Ltr>merge</Ltr>، بازسازی و
        نگهداری داشت. این همان قاعدهٔ فصل ششم است: هر جدول اضافه باید کوئری مشخصی
        داشته باشد که از جدول‌های موجود خوانده نمی‌شود.
      </>
    ),
    note: 'حذف جدول دوم: حذف هزینهٔ خالص نگهداری بی‌استفاده.',
  },
  {
    caption: (
      <>
        برای پرسش سوم، میانگین وزنی هفتگی مبلغ هر شعبه لازم است:{' '}
        <Ltr>sum(amount_sum) / sum(tx_count)</Ltr>. میانگین جمع‌پذیر نیست؛ اگر میانگین
        را ذخیره کنیم، گرفتن میانگین از چند هفته غلط می‌شود چون میانگین میانگین‌ها با
        میانگین کل برابر نیست. جمع و شمارش روزانه این میانگین را بدون جدول جدید
        می‌سازد، به شرط آنکه تعریف هفته و تقویم یکی باشد.
      </>
    ),
    note: 'پرسش ۳: میانگین وزنی = sum(amount_sum) / sum(tx_count)؛ نه avg(avg).',
  },
  {
    caption: (
      <>
        تصمیم دربارهٔ جدول هفتگی: فعلاً نسازیم. جدول روزانه جمع و شمارش را دارد و
        میانگین وزنی هر هفته را می‌دهد؛ جدول هفتگی فقط وقتی توجیه دارد که اندازه‌گیری
        نشان دهد خواندن روزانه برای این گزارش مرتب از هدف زمان پاسخ یا سقف هزینه
        عبور می‌کند، یا نگهداری روزانه گران‌تر از ساخت و بازسازی هفتگی است. در آن
        صورت هم جدول هفتگی باید از دادهٔ روزانه ساخته شود و تعریف هفته‌اش یکی باشد.
      </>
    ),
    note: 'پرسش ۳: جدول هفتگی به تعویق افتاد؛ محرک بازنگری، شاهد هزینه یا نقض هدف زمانی است.',
  },
  {
    caption: (
      <>
        برای پرسش چهارم جدول تجمیعی ساخته نشد. جست‌وجوی نقطه‌ای یک تراکنش با{' '}
        <Ltr>tx_id</Ltr> در هستهٔ تراکنش <Ltr>PostgreSQL</Ltr> انجام می‌شود؛ اگر روزی
        اندازه‌گیری نیاز تحلیلی جدا نشان داد، جدول نازک <Ltr>tx_by_id</Ltr> بررسی
        می‌شود. جست‌وجوی مشتری هم با ترجمهٔ کد ملی به <Ltr>customer_id</Ltr> در
        سامانهٔ هویت انجام می‌شود و برای دسترسی تحلیلی می‌تواند جدول نازک{' '}
        <Ltr>tx_by_customer</Ltr> با کلید <Ltr>(customer_id, tx_time)</Ltr> داشته
        باشد. تجمیع برای جست‌وجوی نقطه‌ای معنا ندارد و کد ملی در تحلیل تکثیر نمی‌شود.
      </>
    ),
    note: 'پرسش ۴: tx_id در هستهٔ تراکنش · مشتری با customer_id و جدول نازک در صورت نیاز · بدون جدول تجمیعی.',
  },
  {
    caption: (
      <>
        پرسش پنجم، رفتار مشتری در سه ماه کامل گذشته به تفکیک ماه، از جدول تجمیعی
        کوچک «مشتری و ماه» خوانده می‌شود. این جدول با شناسهٔ داخلی{' '}
        <Ltr>customer_id</Ltr> ساخته می‌شود، نه کد ملی؛ از <Ltr>tx_state</Ltr> و فقط
        با وضعیت <Ltr>success</Ltr> به‌صورت کنترل‌شده بازسازی می‌شود و اگر اصلاحی
        مشتری، ماه یا وضعیت را عوض کند، محدودهٔ قدیم و جدید بازسازی می‌شود. چون
        تعداد مشتری‌ها و ماه‌ها محدود است، جدول کوچک می‌ماند.
      </>
    ),
    note: 'پرسش ۵: customer_monthly_agg با customer_id از tx_state؛ بازسازی کنترل‌شده.',
  },
  {
    caption: (
      <>
        جمع‌بندی: دو جدول تجمیعی می‌مانند؛ روزانهٔ شعبه، کانال و نوع برای پرسش‌های ۱
        تا ۳، و جدول کوچک مشتری و ماه با <Ltr>customer_id</Ltr> برای پرسش ۵. جدول
        ماهانهٔ نظارتی رد شد و جدول هفتگی فعلاً به تعویق افتاد. هر دو جدول از
        تاریخچه/وضعیت بازسازی کنترل‌شده می‌شوند و کوئری‌ها همیشه{' '}
        <Ltr>GROUP BY</Ltr> و <Ltr>sum</Ltr> دارند تا ردیف‌های ادغام‌نشده را درست
        جمع کنند.
      </>
    ),
    note: 'هر جدول یک پرسش · جمع و شمارش برای میانگین · بازسازی کنترل‌شده از تاریخچه.',
  },
]

const CARDS = [
  {
    title: '۱) روزانه · شعبه، کانال، نوع',
    grain: 'ORDER BY (day, branch, channel, tx_type)',
    engine: 'SummingMergeTree · count + sum(amount)',
    source: 'بازسازی از tx_state · پرسش ۱ تا ۳',
  },
  {
    title: '۲) ماهانهٔ نظارتی (رد شد)',
    grain: 'ORDER BY (month, channel, tx_type)',
    engine: 'SummingMergeTree · بدون مصرف‌کنندهٔ مستقل',
    source: 'همان گزارش از جدول روزانه ساخته می‌شود',
  },
  {
    title: '۳) هفتگی · شعبه، هفته (به تعویق)',
    grain: 'ORDER BY (week, branch)',
    engine: 'SummingMergeTree · sum + count',
    source: 'میانگین وزنی فعلاً از جدول روزانه',
  },
  {
    title: '۴) مشتری · customer_id، ماه',
    grain: 'ORDER BY (customer_id, month)',
    engine: 'SummingMergeTree · count + sum(amount)',
    source: 'بازسازی از tx_state · پرسش ۵',
  },
]

function cardMark(index: number, step: number): Mark {
  if (step === 0) return 'idle'
  if (step === 1) return index === 0 ? 'active' : 'muted'
  if (step === 2) return index === 0 ? 'active' : index === 1 ? 'warn' : 'muted'
  if (step === 3) return index === 0 ? 'ok' : index === 1 ? 'bad' : 'muted'
  if (step === 4) return index === 2 ? 'active' : 'muted'
  if (step === 5) return index === 2 ? 'warn' : 'muted'
  if (step === 6) return 'muted'
  if (step === 7) return index === 3 ? 'active' : 'muted'
  return index === 0 || index === 3 ? 'ok' : 'muted'
}

export function Clickhouse2AggregatesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="کدام جدول تجمیعی واقعاً لازم است؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="چهار کاندید جدول تجمیعی بانک آرین و وضعیت هر کدام نسبت به پنج پرسش"
      viewBox="0 0 680 420"
      minWidth={640}
      context={
        <span>
          بازسازی کنترل‌شده از tx_state · customer_id · روزانه برای پرسش ۱ تا ۳ · مشتری و ماه برای پرسش ۵
        </span>
      }
      footnote="اعداد و نام جدول‌ها برای آموزش ساده شده‌اند؛ اصل، تناظر هر جدول با یک پرسش، حذف جدول بی‌استفاده و بازسازی از تاریخچه است."
    >
      {CARDS.map((card, index) => {
        const col = index % 2
        const row = Math.floor(index / 2)
        const x = 20 + col * 326
        const y = 20 + row * 136
        const mark = cardMark(index, step)
        const dim = mark === 'muted'
        return (
          <g key={card.title}>
            <rect x={x} y={y} width={314} height={120} rx={9} strokeWidth={mark === 'bad' ? 1.6 : mark === 'muted' ? 0.9 : 1.3} className={boxClass(mark)} />
            <text x={x + 14} y={y + 22} fontSize={8.8} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : mark === 'bad' ? 'fill-rose-800 dark:fill-rose-200' : 'fill-slate-800 dark:fill-slate-100'}>
              {card.title}
            </text>
            <text x={x + 14} y={y + 44} fontSize={7.1} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-primary-700 font-mono dark:fill-primary-300'}>
              {card.grain}
            </text>
            <text x={x + 14} y={y + 64} fontSize={7.1} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}>
              {card.engine}
            </text>
            <text x={x + 14} y={y + 84} fontSize={7.1} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}>
              {card.source}
            </text>
            {index === 1 && step >= 2 ? (
              <text x={x + 214} y={y + 22} fontSize={7.4} fontWeight={700} className={step === 3 ? 'fill-rose-700 dark:fill-rose-300' : 'fill-amber-700 dark:fill-amber-300'}>
                {step === 3 ? 'حذف شد' : 'لازم نیست'}
              </text>
            ) : null}
            {index === 2 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-amber-700 dark:fill-amber-300'}>
                avg = sum(amount_sum) / sum(tx_count) · avg(avg) غلط است
              </text>
            ) : null}
            {index === 3 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-500 dark:fill-slate-400'}>
                کد ملی در تحلیل نیست · شناسهٔ داخلی مشتری
              </text>
            ) : null}
            {index === 0 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-emerald-700 dark:fill-emerald-300'}>
                بازسازی کنترل‌شده از tx_state · فقط موفق
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={300} width={640} height={48} rx={8} strokeWidth={step === 4 || step === 5 ? 1.5 : 1} className={boxClass(step === 5 ? 'warn' : step === 4 ? 'active' : 'idle')} />
      <text x={36} y={320} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        {step === 4 ? (
          <>ذخیرهٔ میانگین: avg(هفته‌ها) ≠ avg(کل بازه)</>
        ) : step === 5 ? (
          <>جدول هفتگی پیش‌فرض نیست؛ فعلاً از جدول روزانه بساز.</>
        ) : step === 6 ? (
          <>پرسش ۴ نقطه‌ای است: تجمیع برای آن معنا ندارد.</>
        ) : (
          <>دانه‌بندی جدول‌ها: روز ← هفته ← ماه؛ هر سطحی که پرسش بخواهد، از ریزتر ساخته می‌شود.</>
        )}
      </text>
      <text x={36} y={337} fontSize={7.5} className="fill-slate-600 dark:fill-slate-300">
        {step === 4
          ? 'برای میانگین، جمع مبلغ و تعداد تراکنش را ذخیره کن و میانگین را در زمان کوئری بگیر.'
          : step === 5
            ? 'جدول هفتگی فقط با شاهد هزینه یا نقض هدف زمانی توجیه دارد و باید از دادهٔ روزانه ساخته شود.'
            : step === 6
              ? 'جست‌وجوی tx_id در هستهٔ تراکنش؛ مشتری با customer_id و در صورت نیاز جدول نازک tx_by_customer.'
              : 'جدول ماهانهٔ نظارتی رد شد چون جدول روزانه با GROUP BY روی کانال و نوع همان گزارش را می‌دهد.'}
      </text>

      <rect x={20} y={358} width={640} height={46} rx={8} strokeWidth={1} className={boxClass('idle')} />
      <text x={36} y={377} fontSize={8.2} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {snapshot.note}
      </text>
      <text x={36} y={393} fontSize={7.4} className="fill-slate-500 dark:fill-slate-400">
        SummingMergeTree فقط ردیف‌های هم‌کلید را فشرده می‌کند؛ درستی از بازسازی کنترل‌شده و GROUP BY در کوئری می‌آید.
      </text>
    </ExplainerFrame>
  )
}
