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
        داده از سه مسیر می‌آید: تراکنش‌های خرده‌فروشی از سرویس پرداخت به{' '}
        <Ltr>Kafka</Ltr>، تراکنش‌های اینترنت بانک از <Ltr>PostgreSQL</Ltr> با{' '}
        <Ltr>CDC</Ltr> و <Ltr>Debezium</Ltr> به <Ltr>Kafka</Ltr>، و دادهٔ تاریخی و
        تسویهٔ شبانه از فایل‌های شبانه. هر سه باید به یک نقطه برسند: جدول‌های مقصد.
      </>
    ),
  },
  {
    caption: (
      <>
        معماری یکدست: یک تاپیک <Ltr>Kafka</Ltr> با فرمت <Ltr>JSON</Ltr> که دو منبع
        جریانی در آن می‌نویسند. تاپیک شش پارتیشن دارد و دو نمونهٔ{' '}
        <Ltr>ClickHouse</Ltr> داریم؛ هر نمونه سه پارتیشن را موازی می‌خواند. تعداد
        پارتیشن با تعداد مصرف‌کننده‌ها هماهنگ است تا نه مصرف‌کنندهٔ بیکار بماند و نه
        یکی دو پارتیشن را با تأخیر بخواند.
      </>
    ),
  },
  {
    caption: (
      <>
        روی تاپیک یک جدول با موتور <Ltr>Kafka</Ltr> و گروه مصرف‌کنندهٔ مشخص ساخته
        می‌شود. این جدول خودش صف نیست؛ مصرف‌کننده‌ای است که هر بار بلوکی از پیام‌ها را
        می‌خواند. هماهنگی شش پارتیشن با دو نمونه، هم <Ltr>lag</Ltr> را پایین نگه
        می‌دارد و هم اندازهٔ بلوک نوشته‌شده را در حد مناسب نگه می‌دارد.
      </>
    ),
  },
  {
    caption: (
      <>
        روی جریان خام، <Ltr>Materialized View</Ltr>ها داده را به مقصدها می‌ریزند.
        چون یک بلوک روی <Ltr>Kafka</Ltr> به هر دو مقصد نوشته می‌شود، مسیر جدول اصلی
        و جدول ثانویه مستقل‌اند و کندی یکی روی دیگری اثر ندارد.
      </>
    ),
  },
  {
    caption: (
      <>
        تضمین مسیر «حداقل یک بار» است، پس پیام ممکن است دوباره برسد. فرض کنید همان
        تراکنش با <Ltr>tx_id = 8842</Ltr> دو بار در ورودی ظاهر شود. اگر مستقیم به
        جدول تجمیعی برود، جمع مبلغ دو بار شمرده می‌شود و گزارش مالی غلط می‌شود.
      </>
    ),
  },
  {
    caption: (
      <>
        راه‌حل: جریان خام اول به یک جدول میانی با موتور{' '}
        <Ltr>ReplacingMergeTree</Ltr> و کلید <Ltr>tx_id</Ltr> و ستون نسخه می‌رود.
        نسخه‌های تکراری یک کلید در <Ltr>merge</Ltr> روی هم می‌افتند و یکی می‌ماند؛
        تا قبل از merge هم ویو بعدی با <Ltr>FINAL</Ltr> نسخهٔ حذف‌شده را می‌خواند.
      </>
    ),
  },
  {
    caption: (
      <>
        ویوی بعدی از نسخهٔ حذف‌شدهٔ جدول میانی به جدول اصلی و جدول ثانویه می‌ریزد.
        حالا تکرار در ورودی به تجمیع نهایی نمی‌رسد و درست بودن اعداد مالی تضمین
        می‌شود. هزینه‌اش یک لایهٔ بیشتر و کمی تأخیر است، که برای گزارش مالی
        پذیرفتنی است.
      </>
    ),
  },
  {
    caption: (
      <>
        مسیر فایل‌های شبانه و دادهٔ تاریخی جداست و مستقیم با بارگذاری دسته‌ای به
        همان جدول‌ها می‌ریزد. تیم محدودیت گذاشت که فایل‌های کمتر از یک آستانه پیش
        از درج با هم ترکیب شوند تا یک درج چند تکهٔ کوچک نسازیم؛ همان قاعدهٔ درج
        دسته‌ای: بخش‌های درشت، ادغام کم.
      </>
    ),
  },
  {
    caption: (
      <>
        نتیجهٔ عملیاتی: تاپیک هماهنگ با مصرف‌کننده‌ها، دو مقصد مستقل، یک لایهٔ حذف
        تکرار و یک مسیر دسته‌ای جدا. پایش <Ltr>lag</Ltr> و جدول خطا در فصل بعد
        تکمیل می‌شود. این معماری ساده است چون همهٔ تصمیم‌ها یک هدف دارند: دادهٔ درست
        و به‌موقع در جدول‌ها.
      </>
    ),
  },
]

const SOURCES = [
  ['سرویس پرداخت', 'تراکنش‌های خرده‌فروشی → Kafka'],
  ['PostgreSQL + Debezium', 'تراکنش‌های اینترنت بانک → CDC'],
  ['فایل‌های شبانه', 'دادهٔ تاریخی و تسویه'],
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

  const isDedupe = step === 5 || step === 6
  const isBatch = step === 7
  const isSources = step === 0
  const isKafka = step === 1 || step === 2 || step === 3
  const isReplay = step === 4

  const sourceMark = (index: number): Mark => (isSources ? 'active' : index === 2 && isBatch ? 'ok' : 'muted')
  const kafkaMark: Mark = isKafka ? 'active' : 'idle'
  const consumerMark: Mark = isKafka ? 'active' : 'idle'
  const dedupeMark: Mark = isReplay ? 'warn' : isDedupe ? 'ok' : 'muted'
  const targetMark: Mark = isDedupe || isBatch || step === 8 ? 'ok' : step === 3 ? 'active' : 'idle'

  return (
    <ExplainerFrame
      title="یک جریان داده چطور با تکرار کنار می‌آید و به دو جدول می‌رسد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مسیر سه منبع داده به تاپیک کافکا، دو نمونهٔ ClickHouse، جدول میانی حذف تکرار و دو جدول مقصد"
      viewBox="0 0 680 420"
      minWidth={640}
      context={
        <span>
          Kafka topic tx_events (6 partitions, JSON) · group clickhouse-tx · ReplacingMergeTree(version) ORDER BY tx_id
        </span>
      }
      footnote="تعداد پارتیشن‌ها و اندازهٔ بلوک‌ها برای روایت ساده شده‌اند؛ اصل، تناظر تصمیم‌ها با تضمین تحویل است."
    >
      <defs>
        <marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" className="fill-primary-500 dark:fill-primary-400" />
        </marker>
      </defs>

      {SOURCES.map(([title, detail], index) => (
        <g key={title}>
          <rect x={20 + index * 216} y={16} width={204} height={42} rx={7} strokeWidth={sourceMark(index) === 'muted' ? 0.9 : 1.3} className={boxClass(sourceMark(index))} />
          <text x={32 + index * 216} y={34} fontSize={8.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
            {title}
          </text>
          <text x={32 + index * 216} y={48} fontSize={6.9} className="fill-slate-500 dark:fill-slate-400">
            {detail}
          </text>
          <Arrow x1={122 + index * 216} y1={58} x2={122 + index * 216} y2={72} active={isSources || index < 2} />
        </g>
      ))}

      <rect x={120} y={75} width={440} height={42} rx={8} strokeWidth={1.3} className={boxClass(kafkaMark)} />
      <text x={136} y={93} fontSize={8.6} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        Kafka · یک تاپیک JSON · ۶ پارتیشن
      </text>
      <text x={136} y={108} fontSize={7} className="fill-slate-600 dark:fill-slate-300">
        سرویس پرداخت و Debezium هر دو اینجا می‌نویسند؛ فایل‌ها مستقیم بارگذاری می‌شوند.
      </text>
      {Array.from({ length: 6 }).map((_, index) => (
        <g key={index}>
          <rect
            x={414 + index * 23}
            y={99}
            width={18}
            height={10}
            rx={2}
            strokeWidth={0.8}
            className={boxClass(isKafka ? 'active' : 'idle')}
          />
          <text x={423 + index * 23} y={106.5} textAnchor="middle" fontSize={5.4} className="fill-slate-600 dark:fill-slate-300">
            P{index}
          </text>
        </g>
      ))}

      <Arrow x1={340} y1={117} x2={340} y2={132} active={isKafka} />

      <rect x={96} y={135} width={226} height={40} rx={7} strokeWidth={1.2} className={boxClass(consumerMark)} />
      <text x={110} y={152} fontSize={8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        ClickHouse 1 · Kafka engine
      </text>
      <text x={110} y={166} fontSize={7} className="fill-slate-600 dark:fill-slate-300">
        P0–P2 · group clickhouse-tx
      </text>

      <rect x={358} y={135} width={226} height={40} rx={7} strokeWidth={1.2} className={boxClass(consumerMark)} />
      <text x={372} y={152} fontSize={8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        ClickHouse 2 · Kafka engine
      </text>
      <text x={372} y={166} fontSize={7} className="fill-slate-600 dark:fill-slate-300">
        P3–P5 · group clickhouse-tx
      </text>

      <Arrow x1={210} y1={175} x2={268} y2={189} active={step >= 2} />
      <Arrow x1={470} y1={175} x2={412} y2={189} active={step >= 2} />

      <rect x={150} y={192} width={380} height={46} rx={8} strokeWidth={isReplay ? 1.6 : 1.2} className={boxClass(dedupeMark)} />
      <text x={166} y={211} fontSize={8.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول میانی · ReplacingMergeTree(version)
      </text>
      <text x={166} y={226} fontSize={7.2} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY tx_id · نسخهٔ قدیمی‌تر در merge کنار می‌رود
      </text>
      {isReplay ? (
        <text x={448} y={211} fontSize={10} fontWeight={700} className="fill-rose-700 font-mono dark:fill-rose-300">
          tx_id 8842 ×۲
        </text>
      ) : isDedupe ? (
        <text x={456} y={211} fontSize={8.5} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
          نسخهٔ حذف‌شده
        </text>
      ) : (
        <text x={456} y={211} fontSize={8} className="fill-slate-500 dark:fill-slate-400">
          لایهٔ حذف تکرار
        </text>
      )}

      <Arrow x1={250} y1={238} x2={180} y2={255} active={step >= 5} />
      <Arrow x1={430} y1={238} x2={500} y2={255} active={step >= 5} />

      <rect x={50} y={258} width={276} height={48} rx={8} strokeWidth={targetMark === 'ok' ? 1.5 : 1.1} className={boxClass(targetMark)} />
      <text x={64} y={276} fontSize={8.4} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول اصلی · گزارش‌ها
      </text>
      <text x={64} y={292} fontSize={7.1} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (branch, tx_day, tx_time)
      </text>

      <rect x={354} y={258} width={276} height={48} rx={8} strokeWidth={targetMark === 'ok' ? 1.5 : 1.1} className={boxClass(targetMark)} />
      <text x={368} y={276} fontSize={8.4} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول ثانویهٔ نازک · جست‌وجو
      </text>
      <text x={368} y={292} fontSize={7.1} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (national_id, tx_time)
      </text>

      <rect x={20} y={330} width={640} height={34} rx={7} strokeWidth={isBatch ? 1.5 : 1} className={boxClass(isBatch ? 'ok' : 'idle')} />
      <text x={34} y={351} fontSize={7.8} className="fill-slate-700 dark:fill-slate-200">
        مسیر شبانه: ترکیب فایل‌های کوچک‌تر از آستانه ← یک INSERT دسته‌ای ← بخش‌های درشت و ادغام کم (مستقیم به مقصدها)
      </text>

      <rect x={20} y={374} width={640} height={34} rx={7} strokeWidth={1} className={boxClass(isReplay ? 'warn' : 'idle')} />
      <text x={34} y={395} fontSize={7.8} className="fill-slate-700 dark:fill-slate-200">
        {isReplay
          ? 'پیام دوباره رسید: اگر نسخه‌های تکراری پیش از تجمیع حذف نشوند، جمع مبلغ دو بار شمرده می‌شود.'
          : step === 8
            ? 'پایش lag و جدول خطا + تأخیر کوتاه لایهٔ حذف تکرار؛ درستی اعداد مالی مهم‌تر از پیچیدگی یک لایهٔ بیشتر است.'
            : 'تکرار در ورودی با کلید tx_id و ستون نسخه در جدول میانی خنثی می‌شود؛ مسیر دو مقصد مستقل می‌ماند.'}
      </text>
    </ExplainerFrame>
  )
}
