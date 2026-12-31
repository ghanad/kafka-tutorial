import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'raw'
  | 'file'
  | 'async-buffer'
  | 'async-wait'
  | 'kafka'
  | 'ownership'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در بازهٔ ۱۰ ثانیه‌ای، ۵۰۰ رویداد تراکنش می‌رسد؛ یعنی ۵۰ رویداد در ثانیه.
        اگر برنامه برای هر رویداد یک <Ltr>INSERT</Ltr> جدا بفرستد، ۵۰۰ درخواست
        جدا و ۵۰۰ <Ltr>part</Ltr> ساخته می‌شود. حلقهٔ <Ltr>merge</Ltr> از این
        سرعت عقب می‌ماند و جدول به سمت خطای <Ltr>Too many parts</Ltr> می‌رود.
      </>
    ),
    mode: 'raw',
  },
  {
    caption: (
      <>
        گزینهٔ اول، بارگذاری دسته‌ای از فایل است: فایل <Ltr>Parquet</Ltr> یا{' '}
        <Ltr>TabSeparated</Ltr> یک روز کامل با یک <Ltr>INSERT</Ltr> وارد تاریخچه
        می‌شود. کل 500 رویداد در یک درخواست می‌رسد و به یک <Ltr>part</Ltr> تبدیل
        می‌شود. ساده‌ترین و ارزان‌ترین گزینه است و برای گزارش‌های دوره‌ای و دادهٔ
        تاریخی بهترین انتخاب؛ به شرط آنکه تأخیر تا اجرای شبانه پذیرفتنی باشد. فایل
        تسویه هم از همین مسیر قرارداد وضعیت می‌آید، نه مستقیم به جدول گزارش.
      </>
    ),
    mode: 'file',
  },
  {
    caption: (
      <>
        الگوی دوم، درج ناهمگام است: برنامه همچنان ۵۰ <Ltr>INSERT</Ltr> ریز در ثانیه
        می‌فرستد، اما سرور آن‌ها را در حافظه جمع می‌کند و وقتی بافر به آستانهٔ
        زمانی یا حجمی رسید، یک بلوک ۵۰۰ ردیفی می‌نویسد. تولیدکننده لازم نیست
        منطق بافر داشته باشد؛ در عوض داده تا لحظهٔ تخلیهٔ بافر با تأخیر چند صد
        میلی‌ثانیه‌ای قابل مشاهده می‌شود.
      </>
    ),
    mode: 'async-buffer',
  },
  {
    caption: (
      <>
        تنظیم <Ltr>wait_for_async_insert</Ltr> رفتار پاسخ به کلاینت را تعیین می‌کند.
        با مقدار پیش‌فرض ۱، کلاینت تا تخلیهٔ بافر و نوشتن <Ltr>part</Ltr> صبر
        می‌کند و پاسخ موفق یعنی داده روی دیسک است. با مقدار ۰، پاسخ فوراً برمی‌گردد
        و اگر سرور پیش از تخلیهٔ بافر از کار بیفتد، دادهٔ داخل حافظه از دست می‌رود؛
        برای دادهٔ مالی پذیرفتنی نیست.
      </>
    ),
    mode: 'async-wait',
  },
  {
    caption: (
      <>
        گزینهٔ سوم، درج از یک جریان است: برنامه رویدادها را به تاپیک <Ltr>Kafka</Ltr>{' '}
        می‌فرستد و <Ltr>Kafka</Ltr> آن‌ها را تا مدت نگهداری نگه می‌دارد. جدول{' '}
        <Ltr>Kafka</Ltr> در <Ltr>ClickHouse</Ltr> یک بلوک 500 پیامی مصرف می‌کند و
        <Ltr>Materialized View</Ltr> آن را به یک <Ltr>part</Ltr> در جدول مقصد
        تبدیل می‌کند. مسئولیت بافر و دسته‌بندی از دوش برنامه برداشته می‌شود.{' '}
        <Ltr>CDC</Ltr> گزینهٔ رقیب <Ltr>Kafka</Ltr> نیست؛ معمولاً از همین تاپیک
        عبور می‌کند.
      </>
    ),
    mode: 'kafka',
  },
  {
    caption: (
      <>
        تصمیم طراحی مهم، مالک دسته‌بندی است. در سناریوی فرضی بانک آرین، ابتدا هر
        پنج سرویس پرداخت بافر جدا داشتند؛ نتیجه چند جریان درج مستقل و بخش‌هایی با
        اندازه‌های نامنظم بود. با انتقال مسئولیت به یک لایهٔ واحد، همهٔ رویدادها از
        یک مرز دسته‌بندی رد می‌شوند و تعداد و اندازهٔ <Ltr>part</Ltr>ها قابل
        پیش‌بینی‌تر می‌ماند.
      </>
    ),
    mode: 'ownership',
  },
  {
    caption: (
      <>
        قاعدهٔ انتخاب: اگر تأخیر روزانه کافی است، همان بارگذاری فایل و شاید «فعلاً
        کاری نکنیم» درست است؛ درج ناهمگام برای رویدادهای ریز با تحمل تأخیر کم و یک
        مالک مشخص؛ جریان <Ltr>Kafka</Ltr> برای نرخ بالا، بازپخش و چند مصرف‌کننده؛ و{' '}
        <Ltr>CDC</Ltr> برای دیدن حذف و ترتیب لاگ هسته، که معمولاً از همان{' '}
        <Ltr>Kafka</Ltr> عبور می‌کند. در همه، هدف رساندن دسته‌های درشت و کم‌تعداد به
        جدول <Ltr>MergeTree</Ltr> و حفظ یک قرارداد وضعیت روشن است.
      </>
    ),
    mode: 'rule',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={34}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

function Node({
  x,
  y,
  width,
  height,
  title,
  subtitle,
  mark = 'idle',
  mono = false,
}: {
  x: number
  y: number
  width: number
  height: number
  title: string
  subtitle?: string
  mark?: Mark
  mono?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={x + width / 2}
        y={subtitle ? y + 24 : y + height / 2 + 4}
        textAnchor="middle"
        fontSize={9.3}
        fontWeight={700}
        className={
          mono
            ? 'fill-slate-900 font-mono dark:fill-slate-100'
            : 'fill-slate-900 dark:fill-slate-100'
        }
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={x + width / 2}
          y={y + 42}
          textAnchor="middle"
          fontSize={8}
          className="fill-slate-600 dark:fill-slate-300"
        >
          {subtitle}
        </text>
      ) : null}
    </g>
  )
}

function Arrow({
  fromX,
  toX,
  y,
  active = true,
}: {
  fromX: number
  toX: number
  y: number
  active?: boolean
}) {
  return (
    <g>
      <path
        d={`M${fromX} ${y} L${toX} ${y}`}
        fill="none"
        strokeWidth={active ? 2 : 1.2}
        strokeDasharray={active ? undefined : '5 3'}
        className={edgeClass(active)}
      />
      <polygon
        points={`${toX},${y - 5} ${toX + 9},${y} ${toX},${y + 5}`}
        className={
          active
            ? 'fill-primary-500 dark:fill-primary-400'
            : 'fill-slate-300 dark:fill-slate-700'
        }
      />
    </g>
  )
}

function PartGrid({
  count,
  mark,
  label,
}: {
  count: number
  mark: Mark
  label: string
}) {
  const visible = Math.min(count, 24)
  return (
    <g>
      <text
        x={524}
        y={204}
        textAnchor="middle"
        fontSize={8.5}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {label}
      </text>
      {Array.from({ length: visible }, (_, index) => {
        const column = index % 8
        const row = Math.floor(index / 8)
        return (
          <rect
            key={index}
            x={448 + column * 21}
            y={214 + row * 19}
            width={15}
            height={13}
            rx={3}
            strokeWidth={1}
            className={boxClass(mark)}
          />
        )
      })}
      {count > 24 ? (
        <text
          x={632}
          y={262}
          textAnchor="middle"
          fontSize={8}
          className="fill-slate-500 dark:fill-slate-400"
        >
          ×{count - 24}
        </text>
      ) : null}
    </g>
  )
}

function Pipeline({
  sourceTitle,
  sourceSubtitle,
  middleTitle,
  middleSubtitle,
  middleMark = 'idle',
  middleMono = false,
  sourceMark = 'idle',
  partsMark,
  partsCount,
  partsLabel,
  note,
  noteMark = 'idle',
}: {
  sourceTitle: string
  sourceSubtitle?: string
  middleTitle: string
  middleSubtitle?: string
  middleMark?: Mark
  middleMono?: boolean
  sourceMark?: Mark
  partsMark: Mark
  partsCount: number
  partsLabel: string
  note: string
  noteMark?: Mark
}) {
  return (
    <>
      <Title>مسیر رویدادها تا ساخت part</Title>
      <Node
        x={24}
        y={70}
        width={150}
        height={62}
        title={sourceTitle}
        subtitle={sourceSubtitle}
        mark={sourceMark}
      />
      <Arrow fromX={174} toX={212} y={101} />
      <Node
        x={212}
        y={70}
        width={186}
        height={62}
        title={middleTitle}
        subtitle={middleSubtitle}
        mark={middleMark}
        mono={middleMono}
      />
      <Arrow fromX={398} toX={436} y={101} />
      <Node
        x={436}
        y={70}
        width={216}
        height={62}
        title="MergeTree"
        subtitle="جدول مقصد"
        mark="active"
      />
      <PartGrid count={partsCount} mark={partsMark} label={partsLabel} />
      <rect
        x={34}
        y={292}
        width={612}
        height={56}
        rx={9}
        strokeWidth={1.3}
        className={boxClass(noteMark)}
      />
      <text
        x={340}
        y={325}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-700 dark:fill-slate-200"
      >
        {note}
      </text>
    </>
  )
}

export function Clickhouse2IngestionPatternsExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="داده با چه الگویی به ClickHouse می‌رسد و چه کسی دسته‌بندی را انجام می‌دهد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسهٔ بارگذاری دسته‌ای از فایل، درج ناهمگام و درج از Kafka و مسئولیت دسته‌بندی"
      viewBox="0 0 680 380"
      minWidth={630}
      context={
        <span>
          500 events / 10s · MergeTree parts · INSERT FROM FILE · async_insert ·
          Kafka topic + Materialized View
        </span>
      }
      footnote="تعداد بخش‌ها در هر الگو برای بازهٔ ۱۰ ثانیه‌ای و یک جدول مقصد ساده در نظر گرفته شده است."
    >
      {snapshot.mode === 'raw' ? (
        <Pipeline
          sourceTitle="برنامهٔ پرداخت"
          sourceSubtitle="۵۰ رویداد در ثانیه"
          middleTitle="۵۰۰ INSERT جدا"
          middleSubtitle="یک ردیف در هر درخواست"
          middleMark="bad"
          partsMark="bad"
          partsCount={500}
          partsLabel="۵۰۰ part در ۱۰ ثانیه"
          note="درج ردیف‌به‌ردیف، هر رویداد را به یک بخش مستقل تبدیل می‌کند."
          noteMark="bad"
        />
      ) : null}

      {snapshot.mode === 'file' ? (
        <Pipeline
          sourceTitle="فایل Parquet"
          sourceSubtitle="دادهٔ تسویهٔ پایان روز"
          middleTitle="یک INSERT از فایل"
          middleSubtitle="دستهٔ کامل در یک درخواست"
          middleMark="ok"
          middleMono={false}
          partsMark="ok"
          partsCount={1}
          partsLabel="۱ part برای کل بار"
          note="ساده‌ترین و ارزان‌ترین الگو؛ داده بعد از پایان بارگذاری قابل مشاهده است."
          noteMark="ok"
        />
      ) : null}

      {snapshot.mode === 'async-buffer' ? (
        <>
          <Title>درج ناهمگام — بافر سمت سرور</Title>
          <Node
            x={24}
            y={64}
            width={150}
            height={58}
            title="برنامهٔ پرداخت"
            subtitle="۵۰ INSERT ریز در ثانیه"
          />
          <Arrow fromX={174} toX={212} y={93} />
          <Node
            x={212}
            y={58}
            width={186}
            height={78}
            title="بافر async_insert"
            subtitle="جمع کردن در حافظه"
            mark="warn"
            mono
          />
          <text
            x={305}
            y={124}
            textAnchor="middle"
            fontSize={7.8}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            ۵۰۰ ردیف · سپس تخلیه
          </text>
          <Arrow fromX={398} toX={436} y={93} />
          <Node
            x={436}
            y={64}
            width={216}
            height={58}
            title="MergeTree"
            subtitle="یک بلوک واحد"
            mark="active"
          />
          <PartGrid count={1} mark="ok" label="۱ part بعد از تخلیه" />
          <rect
            x={34}
            y={292}
            width={612}
            height={56}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            تولیدکننده بافر ندارد؛ سرور درج‌های کوچک را جمع می‌کند.
          </text>
          <text
            x={340}
            y={336}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            داده چند صد میلی‌ثانیه بعد از ارسال قابل مشاهده می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'async-wait' ? (
        <>
          <Title>wait_for_async_insert — پاسخ چه زمانی برمی‌گردد؟</Title>
          <Node
            x={24}
            y={62}
            width={196}
            height={86}
            title="wait_for_async_insert = 1"
            subtitle="پاسخ بعد از نوشتن part"
            mark="ok"
          />
          <Node
            x={240}
            y={62}
            width={196}
            height={86}
            title="wait_for_async_insert = 0"
            subtitle="پاسخ فوری، پیش از تخلیه"
            mark="warn"
          />
          <Arrow fromX={220} toX={238} y={105} active={false} />
          <Node
            x={452}
            y={62}
            width={200}
            height={86}
            title="بافر حافظه"
            subtitle="ریسک از دست رفتن داده"
            mark="bad"
          />
          <Arrow fromX={436} toX={450} y={105} />
          <rect
            x={34}
            y={196}
            width={612}
            height={68}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={226}
            textAnchor="middle"
            fontSize={9}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            با مقدار پیش‌فرض ۱، پاسخ موفق یعنی داده روی دیسک نوشته شده است.
          </text>
          <text
            x={340}
            y={246}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            با مقدار ۰، سرور پیش از تخلیهٔ بافر پاسخ می‌دهد؛ برای دادهٔ مالی مناسب نیست.
          </text>
          <text
            x={340}
            y={316}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            async_insert بافر را سمت سرور می‌سازد، نه در کد برنامه.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'kafka' ? (
        <>
          <Title>درج از صف — Kafka تا MergeTree</Title>
          <Node
            x={24}
            y={70}
            width={132}
            height={62}
            title="Producer"
            subtitle="رویدادهای تراکنش"
          />
          <Arrow fromX={156} toX={188} y={101} />
          <Node
            x={188}
            y={70}
            width={166}
            height={62}
            title="Kafka topic"
            subtitle="نگهداری موقت پیام‌ها"
            mark="active"
            mono
          />
          <Arrow fromX={354} toX={386} y={101} />
          <Node
            x={386}
            y={70}
            width={122}
            height={62}
            title="Kafka table"
            subtitle="مصرف‌کننده"
            mark="warn"
            mono
          />
          <Arrow fromX={508} toX={540} y={101} />
          <Node
            x={540}
            y={70}
            width={112}
            height={62}
            title="MV"
            subtitle="به جدول مقصد"
            mark="ok"
            mono
          />
          <text
            x={432}
            y={162}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر بلوک خوانده‌شده از Kafka در یک part در MergeTree نوشته می‌شود.
          </text>
          <PartGrid count={1} mark="ok" label="۱ part برای هر بلوک ۵۰۰ پیامی" />
          <rect
            x={34}
            y={292}
            width={612}
            height={44}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={319}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-700 dark:fill-slate-200"
          >
            بافر و دسته‌بندی به Kafka و جدول Kafka منتقل می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'ownership' ? (
        <>
          <Title>مالک دسته‌بندی — قبل و بعد از انتقال مسئولیت</Title>
          <text
            x={170}
            y={64}
            textAnchor="middle"
            fontSize={8.8}
            fontWeight={700}
            className="fill-rose-700 dark:fill-rose-300"
          >
            قبل: پنج سرویس، پنج بافر جدا
          </text>
          {['پرداخت', 'تسویه', 'کارت', 'موبایل', 'شعبه'].map((service, index) => {
            const y = 76 + index * 38
            return (
              <g key={service}>
                <rect
                  x={28}
                  y={y}
                  width={106}
                  height={30}
                  rx={7}
                  strokeWidth={1.2}
                  className={boxClass('bad')}
                />
                <text
                  x={81}
                  y={y + 19}
                  textAnchor="middle"
                  fontSize={8.3}
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  سرویس {service}
                </text>
                <Arrow fromX={134} toX={276} y={y + 15} active={false} />
              </g>
            )
          })}
          <rect
            x={278}
            y={86}
            width={136}
            height={192}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={346}
            y={168}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            بخش‌های نامنظم
          </text>
          <text
            x={346}
            y={188}
            textAnchor="middle"
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تعداد part از کنترل خارج
          </text>
          <Arrow fromX={414} toX={456} y={182} />
          <rect
            x={458}
            y={86}
            width={188}
            height={192}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={552}
            y={128}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            بعد: یک مرز دسته‌بندی
          </text>
          <text
            x={552}
            y={158}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            همهٔ سرویس‌ها → یک تاپیک Kafka
          </text>
          <text
            x={552}
            y={180}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            یک مصرف‌کننده و یک مسیر MV
          </text>
          <text
            x={552}
            y={210}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            تعداد و اندازهٔ part قابل پیش‌بینی
          </text>
          <text
            x={552}
            y={240}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            عیب‌یابی در یک نقطه
          </text>
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هر چه منطق دسته‌بندی به منبع نزدیک‌تر باشد، جدول تمیزتر می‌ماند؛ اما باید یک مالک واحد داشته باشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>کدام گزینه برای کدام نیاز؟</Title>
          {[
            [
              'فایل دسته‌ای (یا فعلاً کاری نکنیم)',
              'دادهٔ دوره‌ای و گزارش شبانه؛ تأخیر تا اجرای بعدی کافی است',
              'ok',
            ],
            [
              'async_insert',
              'رویداد ریز، تحمل تأخیر کم، یک مالک دسته‌بندی؛ بدون حذف/ترتیب',
              'warn',
            ],
            [
              'Kafka + MV',
              'نرخ بالا، بازپخش از offset، چند مصرف‌کننده و جداسازی تولیدکننده',
              'active',
            ],
            [
              'CDC (اغلب از Kafka)',
              'دیدن حذف و ترتیب لاگ هسته؛ revision از منبع، نه lsn تنها',
              'warn',
            ],
          ].map(([name, description, mark], index) => {
            const y = 52 + index * 70
            return (
              <g key={name}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={60}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(mark as Mark)}
                />
                <text
                  x={48}
                  y={y + 24}
                  fontSize={9.3}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {name}
                </text>
                <text
                  x={48}
                  y={y + 45}
                  fontSize={8.3}
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {description}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={352}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            انتخاب بر اساس تازگی، بازپخش، اصلاح، حذف، ترتیب و هزینه است؛ نه سلیقهٔ تیم.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
