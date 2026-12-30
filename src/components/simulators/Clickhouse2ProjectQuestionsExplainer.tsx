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
    grain: 'شعبه، روز',
    target: 'جدول تجمیعی روزانه · < ۱ ثانیه',
    mark: 'ok' as Mark,
  },
  {
    id: 'Q2',
    question: 'تعداد و مجموع تراکنش‌ها به تفکیک کانال و نوع، یک ماه گذشته',
    grain: 'کانال، نوع، بازهٔ ماه',
    target: 'همان جدول روزانه + گروه‌بندی',
    mark: 'ok' as Mark,
  },
  {
    id: 'Q3',
    question: 'روند میانگین مبلغ تراکنش هر شعبه در بازه‌های هفتگی',
    grain: 'شعبه، هفته',
    target: 'جدول تجمیعی هفتگی (جمع و شمارش)',
    mark: 'active' as Mark,
  },
  {
    id: 'Q4',
    question: 'جست‌وجوی یک تراکنش با شناسه یا کد ملی مشتری',
    grain: 'نقطه‌ای؛ بدون تجمیع',
    target: 'جدول ثانویه ORDER BY (کد ملی، زمان)',
    mark: 'active' as Mark,
  },
  {
    id: 'Q5',
    question: 'رفتار مشتری در سه ماه گذشته، ماه‌به‌ماه',
    grain: 'کد ملی، ماه',
    target: 'جدول تجمیعی مشتری و ماه',
    mark: 'active' as Mark,
  },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        قبل از هر جدول و کوئری، پنج پرسش واقعی بانک آرین نوشته می‌شود. هر پرسش دو
        چیز را تعیین می‌کند: دانه‌بندی زمانی و ابعاد گروه‌بندی. همین دو، ساختار جدول
        را از بیرون می‌سازند.
      </>
    ),
    mode: 'overview',
    focus: -1,
  },
  {
    caption: (
      <>
        پرسش اول، پرتکرارترین داشبورد مدیریتی است: گردش هر شعبه در روز جاری و مقایسه
        با روز قبل، در کمتر از یک ثانیه. دانه‌بندی «شعبه و روز» است و همین نشان
        می‌دهد که باید یک جدول روزانهٔ کوچک داشته باشیم، نه جمع‌زدن جدول خام.
      </>
    ),
    mode: 'question',
    focus: 0,
  },
  {
    caption: (
      <>
        پرسش دوم، گزارش نظارتی ماهانه به تفکیک کانال و نوع است. دانه‌بندی‌اش در نگاه
        اول «ماه» به نظر می‌رسد، اما چون جمع روی شعبه‌ها هم‌جمع‌پذیر است، همان جدول
        روزانه با گروه‌بندی روی کانال و نوع جواب می‌دهد.
      </>
    ),
    mode: 'question',
    focus: 1,
  },
  {
    caption: (
      <>
        پرسش سوم میانگین مبلغ تراکنش هر شعبه را در بازه‌های هفتگی می‌خواهد. میانگین
        جمع‌پذیر نیست؛ پس جداول باید جمع مبلغ و تعداد تراکنش را در سطح «شعبه و هفته»
        نگه دارد تا میانگین در زمان کوئری ساخته شود.
      </>
    ),
    mode: 'question',
    focus: 2,
  },
  {
    caption: (
      <>
        پرسش چهارم جست‌وجوی نقطه‌ای یک تراکنش با شناسه یا کد ملی است؛ نه تجمیع لازم
        دارد و نه دانه‌بندی زمانی. اینجا تصمیم «جدول ثانویه» با کلید{' '}
        <Ltr>ORDER BY (national_id, tx_time)</Ltr> از دل پرسش بیرون می‌آید.
      </>
    ),
    mode: 'question',
    focus: 3,
  },
  {
    caption: (
      <>
        پرسش پنجم گزارش رفتاری مشتری در سه ماه گذشته است: تعداد و مجموع مبلغ در هر
        ماه. دانه‌بندی «کد ملی و ماه» است و چون تعداد مشتری‌ها و ماه‌ها زیاد نیست،
        یک جدول تجمیعی کوچک جواب را در چند میلی‌ثانیه می‌دهد.
      </>
    ),
    mode: 'question',
    focus: 4,
  },
  {
    caption: (
      <>
        اگر تیم قبل از نوشتن این پنج پرسش سراغ طراحی جدول برود، معمولاً یک جدول خام
        می‌سازد که نه داشبورد را سریع جواب می‌دهد و نه جست‌وجو را؛ بعد هر دو را با
        کوئری روی دادهٔ خام و کند پیدا می‌کند. پرسش‌ها نقشهٔ معماری‌اند.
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
      title="چطور پنج پرسش تحلیلی به ساختار جدول تبدیل می‌شوند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="پنج پرسش تحلیلی بانک آرین و دانه‌بندی و جدول مقصد هر کدام"
      viewBox="0 0 680 384"
      minWidth={640}
      context={
        <span>
          Q1 dashboard · Q2 monthly · Q3 weekly · Q4 lookup · Q5 customer
        </span>
      }
      footnote="اعداد و قید زمان برای ساده‌سازی روایت آمده‌اند؛ هدف دیدن مسیر «پرسش ← دانه‌بندی ← جدول» است."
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
            <path d={`M 322 ${y + 22} L 344 ${y + 22}`} strokeWidth={1.2} strokeDasharray="4 3" className={edgeClass(isFocus)} />
            <text x={354} y={y + 26} fontSize={7.2} className={textClass}>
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
          ? 'هر ردیف یک پرسش واقعی است؛ دانه‌بندی و مقصد از خود پرسش بیرون می‌آید.'
          : snapshot.mode === 'pitfall'
            ? 'طراحی قبل از پرسش: یک جدول خام که نه داشبورد را سریع می‌کند نه جست‌وجو را.'
            : `پرسش ${snapshot.focus + 1}: ${QUESTIONS[snapshot.focus].grain} ← ${QUESTIONS[snapshot.focus].target}`}
      </text>
      <text x={36} y={358} fontSize={7.8} className="fill-slate-500 dark:fill-slate-400">
        {snapshot.mode === 'pitfall'
          ? 'نتیجه: پرسش‌ها اول نوشته می‌شوند، بعد جدول‌ها و کلیدها و جدول‌های تجمیعی.'
          : 'همین پنج پرسش، جدول خام، کلید مرتب‌سازی، جدول ثانویه و جدول‌های تجمیعی را تعیین می‌کنند.'}
      </text>
    </ExplainerFrame>
  )
}
