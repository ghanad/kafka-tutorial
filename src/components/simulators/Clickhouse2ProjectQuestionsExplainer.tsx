import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'overview' | 'question' | 'pitfall'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  focus: number
}

const QUESTIONS = [
  {
    id: 'Q1',
    question: 'گردش تراکنش هر شعبه در روز جاری و مقایسه با روز قبل',
    grain: 'شعبه، روز · امروز ناقص',
    target: 'تجمیعی روزانه؛ دیروز کامل جدا برچسب می‌خورد',
    mark: 'ok' as Mark,
  },
  {
    id: 'Q2',
    question: 'تعداد و مجموع تراکنش‌ها به تفکیک کانال و نوع، ماه گذشته',
    grain: 'کانال، نوع، ماه کامل',
    target: 'همان جدول روزانه با بازهٔ صریح',
    mark: 'ok' as Mark,
  },
  {
    id: 'Q3',
    question: 'روند میانگین مبلغ تراکنش هر شعبه در بازه‌های هفتگی',
    grain: 'شعبه، هفته',
    target: 'از جدول روزانه؛ جدول هفتگی به‌تعویق',
    mark: 'active' as Mark,
  },
  {
    id: 'Q4',
    question: 'جست‌وجوی یک تراکنش با tx_id یا کد ملی مشتری',
    grain: 'نقطه‌ای؛ دو مسیر جدا',
    target: 'tx_id: هستهٔ تراکنش · مشتری: customer_id',
    mark: 'active' as Mark,
  },
  {
    id: 'Q5',
    question: 'رفتار مشتری در سه ماه گذشته، ماه‌به‌ماه',
    grain: 'customer_id، ماه',
    target: 'تجمیعی مشتری و ماه؛ سه ماه کامل',
    mark: 'active' as Mark,
  },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        قبل از هر جدول و کوئری، قرارداد گزارش و پنج پرسش واقعی بانک آرین نوشته
        می‌شود: گزارش موفق یعنی «آخرین وضعیت معتبر هر تراکنش» با وضعیت{' '}
        <Ltr>success</Ltr> و مرز روز در <Ltr>Asia/Tehran</Ltr>. این یک فرض سیاستی
        بانک است، نه قانون عمومی.
      </>
    ),
    mode: 'overview',
    focus: -1,
  },
  {
    caption: (
      <>
        پرسش اول پرتکرارترین داشبورد مدیریتی است: گردش هر شعبه در روز جاری و مقایسه
        با روز قبل، با هدف فرضی کمتر از یک ثانیه. روز جاری ناقص است و روز قبل کامل؛
        بانک این دو را جدا برچسب می‌زند و جدول تجمیعی روزانه را برای آن می‌سازد.
        اگر مقایسهٔ هم‌ساعت لازم شد، دانه‌بندی ساعتی یا کوئری جداگانه تصمیم جدیدی
        است.
      </>
    ),
    mode: 'question',
    focus: 0,
  },
  {
    caption: (
      <>
        پرسش دوم گزارش نظارتی ماهانه به تفکیک کانال و نوع است. «ماه گذشته» باید
        صریح تعریف شود (مثلاً ماه کامل تقویمی قبل در <Ltr>Asia/Tehran</Ltr>). چون
        جمع و شمارش جمع‌پذیرند، همان جدول روزانه با گروه‌بندی روی کانال و نوع جواب
        می‌دهد.
      </>
    ),
    mode: 'question',
    focus: 1,
  },
  {
    caption: (
      <>
        پرسش سوم میانگین وزنی مبلغ تراکنش هر شعبه در هفته‌های تقویمی است، با شروع
        هفتهٔ صریح. جمع و شمارش روزانه از قبل برای میانگین وزنی هفته کافی است، پس
        جدول هفتگی پیش‌فرض نیست و فعلاً به تعویق می‌افتد؛ فقط با شاهد هزینه یا نقض
        هدف زمانی بازنگری می‌شود.
      </>
    ),
    mode: 'question',
    focus: 2,
  },
  {
    caption: (
      <>
        پرسش چهارم دو الگوی متفاوت دارد. جست‌وجوی <Ltr>tx_id</Ltr> به هستهٔ تراکنش{' '}
        <Ltr>PostgreSQL</Ltr> می‌رود که مرجع و ایندکس‌شده است؛ جست‌وجوی مشتری با
        کد ملی در سامانهٔ هویت به <Ltr>customer_id</Ltr> ترجمه می‌شود و کد ملی در
        تحلیل تکثیر نمی‌شود. اینجا نه تجمیع لازم است و نه یک کلید برای هر دو مسیر.
      </>
    ),
    mode: 'question',
    focus: 3,
  },
  {
    caption: (
      <>
        پرسش پنجم گزارش رفتاری مشتری در سه ماه کامل گذشته است: تعداد و جمع مبلغ
        تراکنش‌های موفق به تفکیک ماه، با شناسهٔ داخلی <Ltr>customer_id</Ltr>. چون
        مشتری‌ها و ماه‌ها محدودند، یک جدول تجمیعی کوچک مشتری و ماه از جدول وضعیت
        بازسازی می‌شود.
      </>
    ),
    mode: 'question',
    focus: 4,
  },
  {
    caption: (
      <>
        اگر تیم قبل از روشن شدن پرسش‌ها و قرارداد پاسخ سراغ طراحی جدول برود، معمولاً
        جدولی می‌سازد که نه داشبورد را سریع جواب می‌دهد و نه جست‌وجو را؛ یا با زنجیرهٔ
        <Ltr>ReplacingMergeTree</Ltr> و <Ltr>FINAL</Ltr> دنبال حذف تکرار می‌رود که
        اصلاح گذشته و تکرار بین درج‌های جدا را تضمین نمی‌کند.
      </>
    ),
    mode: 'pitfall',
    focus: -1,
  },
]

export function Clickhouse2ProjectQuestionsExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چطور پنج پرسش تحلیلی و قرارداد گزارش به ساختار جدول تبدیل می‌شوند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="پنج پرسش تحلیلی بانک آرین، قرارداد پاسخ، دانه‌بندی و مقصد هر کدام"
      viewBox="0 0 680 384"
      minWidth={640}
      context={
        <span>
          Q1 dashboard · Q2 monthly · Q3 weekly (deferred) · Q4 lookup · Q5 customer
        </span>
      }
      footnote="هدف‌های زمانی و اعداد این سناریوی آموزشی فرض‌اند؛ اصل، دیدن مسیر «پرسش ← قرارداد پاسخ ← جدول» است."
    >
      <text x={24} y={28} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        پرسش
      </text>
      <text x={330} y={28} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        دانه‌بندی
      </text>
      <text x={474} y={28} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        مقصد در معماری
      </text>

      {QUESTIONS.map((item, index) => {
        const isFocus = snapshot.mode === 'question' && snapshot.focus === index
        const isPitfall = snapshot.mode === 'pitfall'
        const mark: Mark = isPitfall ? 'bad' : isFocus ? 'active' : snapshot.mode === 'overview' ? 'idle' : 'muted'
        const textClass = isPitfall
          ? 'fill-rose-800 dark:fill-rose-200'
          : isFocus
            ? 'fill-slate-900 dark:fill-slate-50'
            : 'fill-slate-500 dark:fill-slate-400'
        const y = 40 + index * 54
        return (
          <g key={item.id}>
            <rect x={20} y={y} width={640} height={44} rx={8} strokeWidth={isFocus ? 1.6 : 1} className={boxClass(mark)} />
            <text x={34} y={y + 27} fontSize={10.5} fontWeight={700} className={`font-mono ${textClass}`}>
              {item.id}
            </text>
            <text x={76} y={y + 19} fontSize={8} className={textClass}>
              {item.question}
            </text>
            <text x={76} y={y + 34} fontSize={7.4} className={isFocus ? 'fill-primary-700 dark:fill-primary-300' : 'fill-slate-400 dark:fill-slate-500'}>
              {item.grain}
            </text>
            <path d={`M 318 ${y + 22} L 340 ${y + 22}`} strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(isFocus)} />
            <text x={350} y={y + 26} fontSize={7.2} className={textClass}>
              {item.target}
            </text>
          </g>
        )
      })}

      <rect x={20} y={320} width={640} height={48} rx={8} strokeWidth={1.1} className={boxClass(snapshot.mode === 'pitfall' ? 'bad' : 'idle')} />
      <text
        x={36}
        y={340}
        fontSize={8.3}
        fontWeight={700}
        className={snapshot.mode === 'pitfall' ? 'fill-rose-800 dark:fill-rose-200' : 'fill-slate-700 dark:fill-slate-200'}
      >
        {snapshot.mode === 'overview'
          ? 'هر ردیف یک پرسش واقعی است؛ قرارداد پاسخ و دانه‌بندی از خود پرسش بیرون می‌آید.'
          : snapshot.mode === 'pitfall'
            ? 'طراحی قبل از پرسش و قرارداد: یک جدول خام که نه داشبورد را سریع می‌کند نه جست‌وجو را.'
            : `پرسش ${snapshot.focus + 1}: ${QUESTIONS[snapshot.focus].grain} ← ${QUESTIONS[snapshot.focus].target}`}
      </text>
      <text x={36} y={358} fontSize={7.8} className="fill-slate-500 dark:fill-slate-400">
        {snapshot.mode === 'pitfall'
          ? 'نتیجه: اول پرسش‌ها و قرارداد گزارش، بعد جدول‌ها و کلیدها و جدول‌های تجمیعی.'
          : 'همین پنج پرسش و قرارداد گزارش، تاریخچه، جدول وضعیت، جدول‌های تجمیعی و مسیرهای جست‌وجو را تعیین می‌کنند.'}
      </text>
    </ExplainerFrame>
  )
}
