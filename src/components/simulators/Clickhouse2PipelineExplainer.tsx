import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface Snapshot {
  caption: ReactNode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        سه منبع داریم: رویدادهای کانال‌ها، تغییرات هستهٔ تراکنش با <Ltr>CDC</Ltr>، و
        فایل تسویهٔ شبانه. فایل تسویه منبع مستقل تراکنش نیست؛ اصلاح یا بازپخش وضعیت
        معتبر همان تراکنش‌هاست. هر سه با یک قرارداد نسخه‌دار شامل{' '}
        <Ltr>tx_id</Ltr>، <Ltr>revision</Ltr>، وضعیت و <Ltr>source</Ltr> وارد
        می‌شوند.
      </>
    ),
  },
  {
    caption: (
      <>
        تاپیک <Ltr>tx_events</Ltr> با شش پارتیشن و گروه مصرف‌کنندهٔ{' '}
        <Ltr>clickhouse-tx</Ltr>. در سناریوی بانک آرین دو نمونهٔ{' '}
        <Ltr>ClickHouse</Ltr> هر کدام با سه مصرف‌کننده کار می‌کنند، اما این برابری
        قانون نیست: یک مصرف‌کننده می‌تواند چند پارتیشن بخواند. با شش پارتیشن و چهار
        مصرف‌کننده هم لزوماً دو پارتیشن بی‌مصرف نمی‌مانند و <Ltr>lag</Ltr> به ظرفیت
        و توزیع بار بستگی دارد.
      </>
    ),
  },
  {
    caption: (
      <>
        جدول موتور <Ltr>Kafka</Ltr> (<Ltr>tx_queue</Ltr>) انبار داده نیست؛ هر بار
        بلوکی از پیام‌ها را می‌خواند و ویوی <Ltr>mv_tx_events</Ltr> همان بلوک‌های
        تازه را در تاریخچه append می‌کند. این ویو تکرار بین درج‌های جدا را حذف
        نمی‌کند و اصلاح گذشته را به مقصدها پس نمی‌برد؛ کندی یا خطای آن هم روی مسیر
        درج مشترک اثر می‌گذارد.
      </>
    ),
  },
  {
    caption: (
      <>
        تاریخچهٔ <Ltr>tx_events</Ltr> افزودنی است و همهٔ رویدادها را با هویت رویداد
        جدا از هویت تراکنش و نسخهٔ وضعیت نگه می‌دارد. پارتیشن‌بندی روی زمان ورود
        تغییرناپذیر است و کلید <Ltr>(tx_id, revision)</Ltr> نسخه‌های یک تراکنش را
        کنار هم می‌گذارد. این جدول منبع حسابرسی، بازپخش و بازسازی است؛ نه یک جدول
        گزارش.
      </>
    ),
  },
  {
    caption: (
      <>
        اگر همان پیام دوباره برسد، <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> و محتوای
        یکسان دارد و بی‌اثر است. اگر تراکنش مستقل دیگری با همان مبلغ برسد،{' '}
        <Ltr>tx_id</Ltr> متفاوت دارد و باید جداگانه حساب شود؛ پس یکتاشماری شناسه‌ها
        جمع مبلغ را در برابر تکرار مقاوم نمی‌کند و <Ltr>SummingMergeTree</Ltr> یا{' '}
        <Ltr>AggregatingMergeTree</Ltr> هم به‌خودی‌خود مسئله را حل نمی‌کند.
      </>
    ),
  },
  {
    caption: (
      <>
        نسخهٔ بالاتر همان <Ltr>tx_id</Ltr> جای نسخهٔ قبلی را در «آخرین وضعیت» می‌گیرد
        و نسخهٔ قدیمی که دیر می‌رسد نتیجه را عوض نمی‌کند. اگر دو ردیف با همان{' '}
        <Ltr>tx_id</Ltr> و همان <Ltr>revision</Ltr> محتوای متفاوت داشتند، تعارض است
        و باید قرنطینه و هشدار شود؛ انتخاب خودکار یکی از آن‌ها نتیجه را غیرقابل‌پیش‌بینی
        می‌کند.
      </>
    ),
  },
  {
    caption: (
      <>
        جدول وضعیت و جدول‌های تجمیعی با «بازسازی کنترل‌شده» از تاریخچه ساخته می‌شوند:
        آخرین وضعیت معتبر هر <Ltr>tx_id</Ltr> استخراج می‌شود، نتیجه در جدول
        staging آماده می‌شود و محدوده‌های متأثر جایگزین می‌شوند. اگر اصلاحی روز یا
        شعبه را عوض کند، هم محدودهٔ قدیم و هم محدودهٔ جدید بازسازی می‌شود؛ جمع مجدد
        روی نتایج قبلی انجام نمی‌دهیم.
      </>
    ),
  },
  {
    caption: (
      <>
        نتیجه در سه مقصد تحلیلی می‌نشیند: جدول وضعیت <Ltr>tx_state</Ltr>، جدول
        تجمیعی روزانه و جدول مشتری و ماه؛ جدول نازک مشتری هم با{' '}
        <Ltr>customer_id</Ltr> از وضعیت بازسازی می‌شود. این‌ها مقصدهای مستقل از
        ویوی ورودی نیستند؛ همه به تاریخچه وابسته‌اند و زمان‌بندی merge شرط درستی
        گزارش‌ها نیست.
      </>
    ),
  },
  {
    caption: (
      <>
        فایل تسویه و <Ltr>Backfill</Ltr> هم با همان قرارداد و از همان تاریخچه وارد
        می‌شوند؛ یا از تاپیک یا با درج دسته‌ای در <Ltr>tx_events</Ltr>، و بعد
        بازسازی محدوده‌های متأثر را تریگر می‌کنند. مسیر مستقیم به{' '}
        <Ltr>analytics.tx</Ltr> یا جدول‌های گزارش را حذف کردیم چون هم اصلاح را جدا
        می‌کرد و هم تکرار را دور می‌زد.
      </>
    ),
  },
  {
    caption: (
      <>
        مثال عددی سناریو: تراکنش A موفق ۱۰۰، تکرار همان پیام، تراکنش مستقل B برابر
        ۱۰۰، اصلاح A به ۱۲۰، و ابطال A؛ جمع گزارش موفق به‌ترتیب ۱۰۰، ۱۰۰، ۲۰۰، ۲۲۰
        و ۱۰۰ می‌شود. رسیدن دیررس نسخهٔ قدیمی یا بازپخش فایل تسویه هم این نتیجه را
        عوض نمی‌کند. این مثال جای آزمون اجرای کد را نمی‌گیرد.
      </>
    ),
  },
]

const SOURCES = [
  ['رویدادهای کانال', 'به Kafka · قرارداد نسخه‌دار'],
  ['CDC هستهٔ PostgreSQL', 'Debezium → Kafka · همان قرارداد'],
  ['فایل تسویهٔ شبانه', 'اصلاح/بازپخش → همان تاریخچه'],
]

function Arrow({ x1, y1, x2, y2, active }: { x1: number; y1: number; x2: number; y2: number; active: boolean }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={active ? 1.7 : 1}
      strokeDasharray="5 4"
      markerEnd="url(#arrow)"
      className={edgeClass(active)}
    />
  )
}

export function Clickhouse2PipelineExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  const isSources = step === 0
  const isKafka = step === 1
  const isQueue = step === 2
  const isHistory = step === 3 || step === 4
  const isConflict = step === 5
  const isRebuild = step === 6
  const isServing = step === 7
  const isBatch = step === 8
  const isSummary = step === 9

  const sourceMark = (index: number): Mark => (isSources ? 'active' : isBatch && index === 2 ? 'ok' : 'muted')
  const kafkaMark: Mark = isKafka ? 'active' : isQueue ? 'idle' : 'muted'
  const queueMark: Mark = isQueue ? 'active' : isHistory ? 'idle' : 'muted'
  const historyMark: Mark = isHistory ? 'active' : isConflict ? 'warn' : isRebuild || isSummary ? 'ok' : 'muted'
  const latestMark: Mark = isConflict ? 'warn' : isRebuild ? 'active' : isSummary ? 'ok' : 'muted'
  const servingMark: Mark = isServing || isRebuild ? 'ok' : isSummary ? 'ok' : 'muted'
  const batchMark: Mark = isBatch ? 'active' : 'muted'

  return (
    <ExplainerFrame
      title="یک جریان سه‌منبعی چطور به تاریخچه، آخرین وضعیت و جدول‌های قابل اتکا می‌رسد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مسیر سه منبع داده به Kafka، تاریخچهٔ tx_events، استخراج آخرین وضعیت، بازسازی کنترل‌شده و جدول‌های گزارش"
      viewBox="0 0 680 458"
      minWidth={640}
      context={
        <span>
          Kafka tx_events (6 partitions, JSON) · group clickhouse-tx · tx_events append-only · latest state by revision · controlled rebuild
        </span>
      }
      footnote="تعداد پارتیشن‌ها و نمونه‌ها فرض سناریوی آموزشی است؛ اصل، قرارداد یکسان، تاریخچهٔ کامل و بازسازی کنترل‌شده است."
    >
      <defs>
        <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" className="fill-primary-500 dark:fill-primary-400" />
        </marker>
      </defs>

      {SOURCES.map(([title, detail], index) => {
        const x = 20 + index * 216
        return (
          <g key={title}>
            <rect x={x} y={16} width={204} height={42} rx={7} strokeWidth={sourceMark(index) === 'muted' ? 0.9 : 1.3} className={boxClass(sourceMark(index))} />
            <text x={x + 12} y={34} fontSize={8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
              {title}
            </text>
            <text x={x + 12} y={48} fontSize={6.6} className="fill-slate-500 dark:fill-slate-400">
              {detail}
            </text>
            {index < 2 ? (
              <Arrow x1={x + 102} y1={58} x2={x + 102} y2={72} active={isSources || isBatch} />
            ) : (
              <Arrow x1={x + 102} y1={58} x2={x + 102} y2={330} active={isSources || isBatch} />
            )}
          </g>
        )
      })}

      <rect x={100} y={75} width={480} height={40} rx={8} strokeWidth={isKafka ? 1.5 : 1.1} className={boxClass(kafkaMark)} />
      <text x={114} y={93} fontSize={8.3} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        Kafka · tx_events · ۶ پارتیشن · JSONEachRow
      </text>
      <text x={114} y={108} fontSize={6.6} className="fill-slate-600 dark:fill-slate-300">
        گروه clickhouse-tx · مصرف‌کننده می‌تواند چند پارتیشن بخواند؛ برابری تعداد قانون نیست
      </text>
      {Array.from({ length: 6 }).map((_, index) => (
        <g key={index}>
          <rect x={538} y={84 + index * 4} width={30} height={3} rx={1} className={boxClass(isKafka ? 'active' : 'idle')} />
        </g>
      ))}

      <Arrow x1={230} y1={115} x2={230} y2={130} active={isQueue || isKafka} />
      <Arrow x1={450} y1={115} x2={450} y2={130} active={isRebuild || isServing} />

      <rect x={36} y={133} width={290} height={44} rx={8} strokeWidth={isQueue ? 1.5 : 1.1} className={boxClass(queueMark)} />
      <text x={50} y={151} fontSize={8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        Kafka engine · tx_queue → MV mv_tx_events
      </text>
      <text x={50} y={166} fontSize={6.6} className="fill-slate-600 dark:fill-slate-300">
        فقط append بلوک‌های تازه به تاریخچه · بدون حذف تکرار بین INSERTها
      </text>

      <Arrow x1={180} y1={177} x2={180} y2={193} active={isHistory || isQueue} />

      <rect x={36} y={196} width={290} height={48} rx={8} strokeWidth={isHistory ? 1.5 : isConflict ? 1.3 : 1.1} className={boxClass(historyMark)} />
      <text x={50} y={214} fontSize={8.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        تاریخچهٔ افزودنی · tx_events
      </text>
      <text x={50} y={230} fontSize={6.7} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (tx_id, revision) · PARTITION BY toYYYYMM(ingested_at)
      </text>
      <text x={50} y={241} fontSize={6.3} className="fill-slate-500 dark:fill-slate-400">
        همهٔ نسخه‌ها و رویدادها برای حسابرسی، بازپخش و بازسازی
      </text>

      <rect x={346} y={133} width={298} height={111} rx={8} strokeWidth={isConflict ? 1.5 : isRebuild || isSummary ? 1.5 : 1.1} className={boxClass(latestMark)} />
      <text x={360} y={151} fontSize={8.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        آخرین وضعیت معتبر + کنترل تعارض
      </text>
      <text x={360} y={168} fontSize={6.6} className="fill-slate-600 dark:fill-slate-300">
        ردیف با بیشترین revision برای هر tx_id؛ نسخهٔ قدیمی دیررس بی‌اثر
      </text>
      <text x={360} y={183} fontSize={6.6} className="fill-slate-600 dark:fill-slate-300">
        همان (tx_id, revision) با محتوای متفاوت ← تعارض و قرنطینه
      </text>
      <text x={360} y={198} fontSize={6.6} className="fill-slate-600 dark:fill-slate-300">
        وضعیت deleted/reversed در تاریخچه می‌ماند، در گزارش موفق نمی‌آید
      </text>
      <text x={360} y={218} fontSize={6.6} fontWeight={700} className="fill-primary-700 dark:fill-primary-300">
        بازسازی کنترل‌شده: محدودهٔ قدیم و جدید ← staging ← جایگزینی
      </text>
      <text x={360} y={232} fontSize={6.3} className="fill-slate-500 dark:fill-slate-400">
        جمع مجدد روی نتایج قبلی انجام نمی‌شود؛ زمان merge شرط درستی نیست
      </text>

      <Arrow x1={181} y1={244} x2={181} y2={272} active={isRebuild || isHistory} />
      <Arrow x1={495} y1={244} x2={495} y2={272} active={isRebuild || isServing} />

      {['tx_state · وضعیت', 'tx_daily_agg · روزانه', 'customer_monthly_agg'].map((title, index) => {
        const x = 20 + index * 216
        return (
          <g key={title}>
            <rect x={x} y={275} width={204} height={42} rx={7} strokeWidth={servingMark === 'ok' ? 1.4 : 1} className={boxClass(servingMark)} />
            <text x={x + 12} y={293} fontSize={7.7} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
              {title}
            </text>
            <text x={x + 12} y={307} fontSize={6.4} className="fill-slate-600 dark:fill-slate-300">
              {index === 0
                ? 'بازسازی‌شده · گزارش و جزئیات'
                : index === 1
                  ? 'فقط موفق · پرسش ۱ تا ۳'
                  : 'customer_id · پرسش ۵'}
            </text>
          </g>
        )
      })}

      <rect x={20} y={328} width={640} height={38} rx={8} strokeWidth={isBatch ? 1.5 : 1} className={boxClass(batchMark)} />
      <text x={34} y={345} fontSize={7.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        فایل تسویه و Backfill: همان قرارداد → تاریخچه (درج دسته‌ای یا Kafka) → بازسازی محدوده‌های متأثر
      </text>
      <text x={34} y={359} fontSize={6.5} className="fill-slate-600 dark:fill-slate-300">
        فایل‌های کوچک قبل از درج ترکیب می‌شوند · مسیر مستقیم به جدول‌های گزارش حذف شد · تطبیق با تعریف یکسان
      </text>

      <rect x={20} y={374} width={640} height={68} rx={8} strokeWidth={isSummary ? 1.5 : 1} className={boxClass(isSummary ? 'ok' : 'idle')} />
      <text x={34} y={392} fontSize={7.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        {isSummary
          ? 'مثال عددی: A موفق ۱۰۰ ← تکرار همان پیام ← B مستقل ۱۰۰ ← اصلاح A به ۱۲۰ ← ابطال A'
          : isConflict
            ? 'نسخه‌های مساوی با محتوای متفاوت تعارض‌اند؛ انتخاب خودکار ممنوع.'
            : isHistory
              ? 'تاریخچه همهٔ نسخه‌ها را نگه می‌دارد؛ جدول وضعیت جایگزین تاریخچهٔ حسابرسی نیست.'
              : 'قاعدهٔ واحد: تاریخچهٔ کامل، آخرین وضعیت با نسخهٔ قطعی، بازسازی کنترل‌شدهٔ محدوده‌های متأثر.'}
      </text>
      <text x={34} y={408} fontSize={6.8} className="fill-slate-600 dark:fill-slate-300">
        {isSummary
          ? 'جمع گزارش موفق به‌ترتیب: ۱۰۰ ← ۱۰۰ ← ۲۰۰ ← ۲۲۰ ← ۱۰۰ · نسخهٔ قدیمی دیررس یا بازپخش فایل نتیجه را عوض نمی‌کند.'
          : isBatch
            ? 'فایل تسویه اصلاح/بازپخش است، نه تراکنش مستقل؛ بدون عبور از تاریخچه وارد جدول گزارش نمی‌شود.'
            : 'یک مصرف‌کننده می‌تواند چند پارتیشن بخواند؛ lag به ظرفیت، توزیع بار و وضعیت مصرف بستگی دارد.'}
      </text>
      <text x={34} y={426} fontSize={6.5} className="fill-slate-500 dark:fill-slate-400">
        {isSummary
          ? 'این مثال مستقل از ابزار است و جای آزمون اجرای کد را نمی‌گیرد.'
          : 'مالکیت: هستهٔ تراکنش مرجع وضعیت/نسخه · تسویه قرارداد اصلاح · پلتفرم داده تاریخچه/بازسازی/تطبیق · کسب‌وکار سیاست گزارش'}
      </text>
    </ExplainerFrame>
  )
}
