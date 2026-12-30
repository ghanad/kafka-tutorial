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
        سه پرسش اول هر کدام به یک جدول تجمیعی نیاز داشتند؛ اما مهم‌تر از ساختنشان،
        متصل بودن هر جدول به یک پرسش مشخص است. صفحهٔ زیر چهار کاندید دارد: روزانه،
        ماهانهٔ نظارتی، هفتگی میانگین و مشتری و ماه.
      </>
    ),
    note: 'قاعده: جدول تجمیعی از پرسش واقعی ساخته می‌شود، نه از حدس.',
  },
  {
    caption: (
      <>
        جدول اول، گردش روزانهٔ شعبه و کانال: دانه‌بندی «روز، کد شعبه، کانال، نوع
        تراکنش» و تجمیع تعداد و مجموع مبلغ. موتور <Ltr>SummingMergeTree</Ltr> با
        همان دانه‌بندی به‌عنوان <Ltr>ORDER BY</Ltr> و یک <Ltr>Materialized View</Ltr>{' '}
        از جدول اصلی. تعداد ردیف‌ها چند صد هزار است در برابر ده‌ها میلیون ردیف خام،
        پس پرسش اول در حد میلی‌ثانیه جواب می‌گیرد.
      </>
    ),
    note: 'پرسش ۱: SELECT ساده از جدول روزانه ← میلی‌ثانیه.',
  },
  {
    caption: (
      <>
        تیم برای گزارش ماهانهٔ نظارتی (به تفکیک کانال و نوع) جدول دوم را هم ساخت.
        اما در عمل معلوم شد همان جدول اول با یک <Ltr>GROUP BY</Ltr> روی کانال و نوع
        و جمع روی شعبه‌ها همین گزارش را می‌دهد. دانه‌بندی روزانه ریزتر از ماهانه است
        و جمع‌پذیری اجازه می‌دهد هر بازهٔ بزرگ‌تر از همان ساختار ساخته شود.
      </>
    ),
    note: 'پرسش ۲: جدول اول + GROUP BY channel, tx_type ← جدول دوم لازم نیست.',
  },
  {
    caption: (
      <>
        دو هفته بعد تیم جدول دوم را حذف کرد، چون فقط پرسش‌هایی را جواب می‌داد که
        جدول اول پوشش می‌داد. این همان قاعدهٔ فصل ششم است: جدول تجمیعی را از پرسش
        واقعی بسازید، نه از حدس. هر جدول اضافه، هزینهٔ نوشتن، merge و نگهداری دارد.
      </>
    ),
    note: 'جدول دوم حذف شد: نگهداری بی‌استفاده، هزینهٔ خالص است.',
  },
  {
    caption: (
      <>
        جدول سوم برای روند هفتگی میانگین مبلغ هر شعبه است. چون میانگین جمع‌پذیر نیست،
        به جای ذخیرهٔ میانگین، جمع مبلغ و تعداد تراکنش ذخیره می‌شود و میانگین در زمان
        کوئری از <Ltr>sum / count</Ltr> گرفته می‌شود. اگر میانگین ذخیره می‌شد، گرفتن
        میانگین از چند هفته غلط بود، چون میانگینِ میانگین‌ها با میانگین کل برابر نیست.
      </>
    ),
    note: 'پرسش ۳: avg = sum(amount_sum) / sum(tx_count) — نه avg(avg).',
  },
  {
    caption: (
      <>
        برای پرسش چهارم هیچ جدول تجمیعی ساخته نشد. جست‌وجوی نقطه‌ای با شناسه یا کد
        ملی از جدول ثانویه با کلید کد ملی و زمان خوانده می‌شود؛ تجمیع نه لازم است و
        نه کمکی می‌کند. ساختن جدول تجمیعی برای یک جست‌وجوی نقطه‌ای فقط داده را
        تکرار می‌کند.
      </>
    ),
    note: 'پرسش ۴: جدول ثانویه (کد ملی، زمان) — بدون جدول تجمیعی.',
  },
  {
    caption: (
      <>
        پرسش پنجم در سطح مشتری و ماه است. برای آن یک جدول تجمیعی جداگانه با
        دانه‌بندی «کد ملی، ماه» ساخته شد که از جدول ثانویه با ویو پر می‌شود. چون
        تعداد مشتری‌ها و ماه‌ها زیاد نیست، این جدول کوچک است و گزارش سه‌ماههٔ رفتار
        مشتری را سریع می‌کند.
      </>
    ),
    note: 'پرسش ۵: جدول تجمیعی (national_id, month) از جدول ثانویه ← کوچک و سریع.',
  },
  {
    caption: (
      <>
        جمع‌بندی: سه جدول تجمیعی باقی مانده هر کدام یک پرسش مشخص دارند؛ جدول ماهانهٔ
        اضافه حذف شد؛ میانگین هرگز ذخیره نشد؛ و برای جست‌وجوی نقطه‌ای جدول ثانویه
        کافی است. جدول‌های تجمیعی باید پاسخ مشخصی داشته باشند، وگرنه خودشان مسئله
        می‌شوند.
      </>
    ),
    note: 'هر جدول یک پرسش · جمع و شمارش برای میانگین · حذف جدول بی‌کوئری.',
  },
]

const CARDS = [
  {
    title: '۱) روزانه · شعبه، کانال، نوع',
    grain: 'ORDER BY (day, branch, channel, tx_type)',
    engine: 'SummingMergeTree · count + sum(amount)',
    source: 'MV از جدول اصلی ← پرسش ۱ و ۲',
  },
  {
    title: '۲) ماهانهٔ نظارتی (حذف شد)',
    grain: 'ORDER BY (month, channel, tx_type)',
    engine: 'SummingMergeTree · فقط حدس تیم',
    source: 'پرسش‌ها را جدول ۱ هم جواب می‌داد',
  },
  {
    title: '۳) هفتگی · شعبه، هفته',
    grain: 'ORDER BY (week, branch)',
    engine: 'SummingMergeTree · sum(amount) + count',
    source: 'میانگین در زمان کوئری ← پرسش ۳',
  },
  {
    title: '۴) مشتری · کد ملی، ماه',
    grain: 'ORDER BY (national_id, month)',
    engine: 'SummingMergeTree · count + sum(amount)',
    source: 'MV از جدول ثانویه ← پرسش ۵',
  },
]

function cardMark(index: number, step: number): Mark {
  if (step === 0 || step === 7) return step === 7 ? 'ok' : 'idle'
  if (step === 1) return index === 0 ? 'active' : 'muted'
  if (step === 2) return index === 0 ? 'active' : index === 1 ? 'warn' : 'muted'
  if (step === 3) return index === 0 ? 'ok' : index === 1 ? 'bad' : 'muted'
  if (step === 4) return index === 2 ? 'active' : 'muted'
  if (step === 5) return 'muted'
  if (step === 6) return index === 3 ? 'active' : 'muted'
  return 'idle'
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
          SummingMergeTree · Materialized View روی جدول اصلی · جدول ثانویهٔ national_id
        </span>
      }
      footnote="نام جدول‌ها و همگام‌سازی ویوها ساده‌سازی شده‌اند؛ نکتهٔ اصلی تناظر هر جدول با یک پرسش و حذف جدول بی‌استفاده است."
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
              <text x={x + 224} y={y + 22} fontSize={7.4} fontWeight={700} className={step === 3 ? 'fill-rose-700 dark:fill-rose-300' : 'fill-amber-700 dark:fill-amber-300'}>
                {step === 3 ? 'حذف شد' : 'لازم نیست'}
              </text>
            ) : null}
            {index === 2 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-amber-700 dark:fill-amber-300'}>
                avg = sum(amount) / sum(count) · avg(avg) غلط است
              </text>
            ) : null}
            {index === 3 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-500 dark:fill-slate-400'}>
                منبع: ویو روی جدول ثانویه · تعداد ردیف کم
              </text>
            ) : null}
            {index === 0 ? (
              <text x={x + 14} y={y + 104} fontSize={7} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-emerald-700 dark:fill-emerald-300'}>
                صدها هزار ردیف در برابر ده‌ها میلیون ردیف خام
              </text>
            ) : null}
          </g>
        )
      })}

      <rect x={20} y={300} width={640} height={48} rx={8} strokeWidth={step === 4 ? 1.5 : 1} className={boxClass(step === 4 ? 'warn' : step === 5 ? 'bad' : 'idle')} />
      <text x={36} y={320} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        {step === 4 ? (
          <>ذخیرهٔ میانگین: avg(هفته‌ها) ≠ avg(کل بازه)</>
        ) : step === 5 ? (
          <>پرسش ۴ نقطه‌ای است: تجمیع برای آن معنا ندارد.</>
        ) : (
          <>دانه‌بندی جدول‌ها: روز ← هفته ← ماه؛ هر سطحی که پرسش بخواهد، از ریزتر ساخته می‌شود.</>
        )}
      </text>
      <text x={36} y={337} fontSize={7.5} className="fill-slate-600 dark:fill-slate-300">
        {step === 4
          ? 'برای میانگین، جمع مبلغ و تعداد تراکنش را ذخیره کن و میانگین را در زمان کوئری بگیر.'
          : step === 5
            ? 'برای جست‌وجوی نقطه‌ای، جدول ثانویهٔ ORDER BY (national_id, tx_time) کافی است.'
            : 'جدول دوم نظارتی حذف شد چون جدول روزانه با GROUP BY روی کانال و نوع همان گزارش را می‌دهد.'}
      </text>

      <rect x={20} y={358} width={640} height={46} rx={8} strokeWidth={1} className={boxClass('idle')} />
      <text x={36} y={377} fontSize={8.2} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        {snapshot.note}
      </text>
      <text x={36} y={393} fontSize={7.4} className="fill-slate-500 dark:fill-slate-400">
        جدول تجمیعی که کوئری‌ای ندارد، فقط هزینهٔ نوشتن و merge و نگهداری دارد.
      </text>
    </ExplainerFrame>
  )
}
