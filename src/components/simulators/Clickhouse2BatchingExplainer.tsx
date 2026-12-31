import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'row-by-row' | 'lag' | 'brake' | 'batch' | 'concurrency' | 'sizes' | 'formats'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        راحت‌ترین راه خراب کردن یک جدول <Ltr>ClickHouse</Ltr> درج ردیف‌به‌ردیف است.
        اگر برنامه‌ای هزار بار در ثانیه یک ردیف بفرستد، در هر ثانیه هزار{' '}
        <Ltr>part</Ltr> ساخته می‌شود؛ یعنی ۳.۶ میلیون <Ltr>part</Ltr> در ساعت. در عمل merge با این
        سرعت بخش‌سازی جلو نمی‌رود.
      </>
    ),
    mode: 'row-by-row',
  },
  {
    caption: (
      <>
        حلقهٔ <Ltr>merge</Ltr> در پس‌زمینه کار می‌کند، اما هر ادغام باید چند{' '}
        <Ltr>part</Ltr> را بخواند، مرتب کند و دوباره بنویسد. وقتی سرعت ساخت بخش
        از سرعت ادغام جلو بزند، صف بخش‌های فعال پیوسته بلندتر می‌شود و هزینهٔ هر
        کوئری هم بالا می‌رود.
      </>
    ),
    mode: 'lag',
  },
  {
    caption: (
      <>
        سرور بالاخره ترمز می‌کشد و درج جدید را با خطای{' '}
        <Ltr>Too many parts</Ltr> رد می‌کند تا از خودش محافظت کند. این خطا نقص
        نیست، ترمز است؛ راه‌حل رفع علت است، نه شل کردن ترمز.
      </>
    ),
    mode: 'brake',
  },
  {
    caption: (
      <>
        راه‌حل درست، بافر و درج دسته‌ای است. اگر ۱۰۰۰ ردیف در ثانیه برسد و بافر هر
        ۶۰ ثانیه یک‌بار خالی شود، هر <Ltr>INSERT</Ltr> ۶۰٬۰۰۰ ردیف دارد: ۶۰{' '}
        <Ltr>part</Ltr> در ساعت به‌جای ۳.۶ میلیون. قاعدهٔ تجربی سناریوی بانک آرین حداقل ۱۰٬۰۰۰ ردیف
        در هر درج و ترجیحاً ۱۰۰٬۰۰۰ تا ۱٬۰۰۰٬۰۰۰ ردیف است.
      </>
    ),
    mode: 'batch',
  },
  {
    caption: (
      <>
        درج‌های هم‌زمان تا وقتی تعدادشان منطقی باشد مشکلی ندارند؛{' '}
        <Ltr>ClickHouse</Ltr> برای هرکدام <Ltr>part</Ltr> جدا می‌سازد و{' '}
        <Ltr>merge</Ltr> بعداً جمعشان می‌کند. مشکل جایی شروع می‌شود که ده‌ها یا
        صدها درج هم‌زمان روی یک جدول باز بمانند.
      </>
    ),
    mode: 'concurrency',
  },
  {
    caption: (
      <>
        دستهٔ خیلی بزرگ هم بهینه نیست: درج چند ده میلیون ردیف در یک دستور حافظهٔ
        سرور را موقتاً بالا می‌برد و اگر شکست بخورد، کل دسته باید از نو فرستاده
        شود. بازهٔ ۱۰۰٬۰۰۰ تا ۱٬۰۰۰٬۰۰۰ ردیف در این سناریو به‌عنوان
        قاعدهٔ سرانگشتی تعادل انتخاب شد، نه بهترین اندازهٔ جهانی.
      </>
    ),
    mode: 'sizes',
  },
  {
    caption: (
      <>
        اشتباه رایج دیگر، حلقه‌ای است که برای هر ردیف یک <Ltr>INSERT ... VALUES</Ltr>{' '}
        می‌فرستد. داده را در فایل با قالب <Ltr>TabSeparated</Ltr>،{' '}
        <Ltr>Parquet</Ltr> یا <Ltr>Native</Ltr> بریزید و با یک <Ltr>INSERT</Ltr>{' '}
        یا جریان <Ltr>clickhouse-client</Ltr> یک‌جا بفرستید.
      </>
    ),
    mode: 'formats',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={36}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

function PartTile({
  x,
  y,
  width,
  height,
  mark,
  label,
}: {
  x: number
  y: number
  width: number
  height: number
  mark: Mark
  label?: string
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={6}
        strokeWidth={1.1}
        className={boxClass(mark)}
      />
      {label ? (
        <text
          x={x + width / 2}
          y={y + height / 2 + 3}
          textAnchor="middle"
          fontSize={8}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          {label}
        </text>
      ) : null}
    </g>
  )
}

export function Clickhouse2BatchingExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا INSERT ردیف‌به‌ردیف به Too many parts می‌رسد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسه درج ردیف‌به‌ردیف و درج دسته‌ای، رشد صف partها، خطای Too many parts و انتخاب اندازه دسته"
      viewBox="0 0 680 370"
      minWidth={630}
      context={
        <span>
          1 row/INSERT at 1000/s → 3,600,000 parts/hour · batch 60,000 rows →
          60 parts/hour
        </span>
      }
      footnote="اعداد برای مقایسه‌اند؛ آستانه‌های Too many parts به تنظیمات سرور و نسخهٔ ClickHouse بستگی دارند."
    >
      {snapshot.mode === 'row-by-row' ? (
        <>
          <Title>1000 INSERT در ثانیه، هر کدام با یک ردیف</Title>
          {Array.from({ length: 60 }).map((_, index) => {
            const col = index % 15
            const row = Math.floor(index / 15)
            return (
              <PartTile
                key={index}
                x={42 + col * 40}
                y={64 + row * 34}
                width={30}
                height={24}
                mark={index < 12 ? 'warn' : 'idle'}
              />
            )
          })}
          <rect
            x={58}
            y={252}
            width={260}
            height={72}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={188}
            y={278}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-amber-800 dark:fill-amber-200"
          >
            هر INSERT جدا = یک part جدا
          </text>
          <text
            x={188}
            y={302}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            1,000 parts / second
          </text>
          <rect
            x={356}
            y={252}
            width={266}
            height={72}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={489}
            y={278}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-rose-800 dark:fill-rose-200"
          >
            در یک ساعت، ۳.۶ میلیون part
          </text>
          <text
            x={489}
            y={302}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            1,000 × 3,600 = 3,600,000
          </text>
          <text
            x={340}
            y={348}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر خانه نمایندهٔ انبوهی از partهای کوچک است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'lag' ? (
        <>
          <Title>وقتی سرعت ساخت part از سرعت merge جلو می‌زند</Title>
          <rect
            x={32}
            y={62}
            width={294}
            height={190}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={88}
            fontSize={9.5}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            INSERTها — صف partهای فعال
          </text>
          {Array.from({ length: 36 }).map((_, index) => {
            const col = index % 9
            const row = Math.floor(index / 9)
            return (
              <PartTile
                key={index}
                x={48 + col * 29}
                y={104 + row * 30}
                width={22}
                height={21}
                mark={index < 16 ? 'warn' : 'idle'}
              />
            )
          })}
          <text
            x={179}
            y={238}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-amber-700 font-mono dark:fill-amber-300"
          >
            active parts: growing...
          </text>

          <path
            d="M336 156 L380 156"
            fill="none"
            strokeWidth={2}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <polygon points="380,150 392,156 380,162" className="fill-primary-500 dark:fill-primary-400" />

          <rect
            x={400}
            y={62}
            width={248}
            height={190}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={524}
            y={88}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            حلقهٔ merge پس‌زمینه
          </text>
          <text
            x={524}
            y={122}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            k parts را می‌خواند، مرتب می‌کند،
          </text>
          <text
            x={524}
            y={146}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            یک part بزرگ‌تر می‌نویسد
          </text>
          <text
            x={524}
            y={184}
            textAnchor="middle"
            fontSize={9}
            className="fill-primary-700 font-mono dark:fill-primary-300"
          >
            read + sort + write
          </text>
          <text
            x={524}
            y={214}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ظرفیت ادغام محدود است
          </text>
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            وقتی نرخ ساخت بخش بیشتر از نرخ ادغام باشد، صف بخش‌های فعال بلند می‌شود
            و هر کوئری باید بخش بیشتری بخواند.
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            نتیجه: مصرف دیسک، حافظه و زمان کوئری بالا می‌رود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'brake' ? (
        <>
          <Title>ترمز سرور: رد کردن INSERT وقتی بخش‌ها از حد بگذرند</Title>
          <rect
            x={50}
            y={62}
            width={200}
            height={70}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={150}
            y={90}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            INSERT ... VALUES
          </text>
          <text
            x={150}
            y={112}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-amber-700 dark:fill-amber-300"
          >
            درخواست درج تازه
          </text>
          <path
            d="M254 97 L330 97"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <rect
            x={334}
            y={58}
            width={304}
            height={78}
            rx={9}
            strokeWidth={1.6}
            className={boxClass('bad')}
          />
          <text
            x={486}
            y={84}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            Too many parts
          </text>
          <text
            x={486}
            y={108}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            Merges are processing significantly slower
          </text>
          <text
            x={486}
            y={124}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            than inserts
          </text>
          <rect
            x={90}
            y={174}
            width={500}
            height={92}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={204}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            این خطا دفاع از سرور است، نه باگ ClickHouse
          </text>
          <text
            x={340}
            y={232}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            درست: اندازهٔ دسته و نرخ درج را اصلاح کنید
          </text>
          <text
            x={340}
            y={252}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            غلط: فقط آستانه‌ها را بالا ببرید تا بوق ادامه دهد
          </text>
          <text
            x={340}
            y={312}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اگر درج‌ها ریز باشند، هر بار که ترمز شل شود دوباره چند ثانیه بعد به مرز
            می‌رسید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'batch' ? (
        <>
          <Title>بافر در سمت تولیدکننده و یک INSERT درشت هر ۶۰ ثانیه</Title>
          <rect
            x={26}
            y={86}
            width={150}
            height={92}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('idle')}
          />
          <text
            x={101}
            y={114}
            textAnchor="middle"
            fontSize={9}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            تولیدکننده
          </text>
          <text
            x={101}
            y={138}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            1000 rows/s
          </text>
          <text
            x={101}
            y={160}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-500 dark:fill-slate-400"
          >
            تراکنش‌های ریز
          </text>

          <path
            d="M180 132 L212 132"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <polygon points="212,126 224,132 212,138" className="fill-primary-500 dark:fill-primary-400" />

          <rect
            x={228}
            y={74}
            width={196}
            height={116}
            rx={9}
            strokeWidth={1.5}
            className={boxClass('active')}
          />
          <text
            x={326}
            y={102}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            بافر
          </text>
          <text
            x={326}
            y={126}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ۶۰ ثانیه × ۱۰۰۰ ردیف
          </text>
          <text
            x={326}
            y={154}
            textAnchor="middle"
            fontSize={10}
            className="fill-primary-700 font-mono dark:fill-primary-300"
          >
            60,000 rows
          </text>
          <text
            x={326}
            y={176}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-500 dark:fill-slate-400"
          >
            یک دسته آمادهٔ ارسال
          </text>

          <path
            d="M428 132 L462 132"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <polygon points="462,126 474,132 462,138" className="fill-primary-500 dark:fill-primary-400" />

          <rect
            x={478}
            y={82}
            width={174}
            height={100}
            rx={9}
            strokeWidth={1.5}
            className={boxClass('ok')}
          />
          <text
            x={565}
            y={110}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            یک INSERT
          </text>
          <text
            x={565}
            y={136}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            یک part درشت
          </text>
          <text
            x={565}
            y={162}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-emerald-700 font-mono dark:fill-emerald-300"
          >
            60 parts / hour
          </text>

          <rect
            x={60}
            y={226}
            width={560}
            height={86}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={254}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            ۳.۶ میلیون part در ساعت → ۶۰ part در ساعت
          </text>
          <text
            x={340}
            y={280}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            بافر می‌تواند در سرویس میانی یا در سمت تولیدکننده باشد؛ برای رویدادهای
            ریز، لایهٔ میانی را جدی بگیرید.
          </text>
          <text
            x={340}
            y={302}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            در فصل پنجم این بافر را با جدول Kafka و Materialized View می‌بینیم.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'concurrency' ? (
        <>
          <Title>درج‌های هم‌زمان: منطقی بله، صدها هم‌زمان نه</Title>
          <rect
            x={30}
            y={62}
            width={294}
            height={204}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={177}
            y={90}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            ۴ درج هم‌زمان
          </text>
          {Array.from({ length: 4 }).map((_, index) => (
            <PartTile
              key={index}
              x={52 + index * 64}
              y={110}
              width={54}
              height={42}
              mark="ok"
              label={`p${index + 1}`}
            />
          ))}
          <text
            x={177}
            y={184}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            هر درج part خودش را دارد؛
          </text>
          <text
            x={177}
            y={206}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            merge بعداً آن‌ها را جمع می‌کند.
          </text>
          <text
            x={177}
            y={242}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            تعداد منطقی: قابل مدیریت
          </text>

          <rect
            x={356}
            y={62}
            width={294}
            height={204}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={503}
            y={90}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            ۱۰۰ درج هم‌زمان
          </text>
          {Array.from({ length: 50 }).map((_, index) => {
            const col = index % 10
            const row = Math.floor(index / 10)
            return (
              <PartTile
                key={index}
                x={376 + col * 25}
                y={106 + row * 20}
                width={18}
                height={14}
                mark={index < 25 ? 'warn' : 'idle'}
              />
            )
          })}
          <text
            x={503}
            y={232}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            فشار روی درج، merge و دیسک
          </text>
          <text
            x={503}
            y={252}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-amber-700 dark:fill-amber-300"
          >
            خطر نزدیک شدن به مرز Too many parts
          </text>

          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هم‌زمانی بد نیست؛ هم‌زمانی کنترل‌نشده بد است. تعداد writerها را محدود
            و دسته‌ها را درشت نگه دارید.
          </text>
          <text
            x={340}
            y={338}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            تعداد درج‌های هم‌زمان روی یک جدول باید چندتای محدودی باشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'sizes' ? (
        <>
          <Title>اندازهٔ دسته: نه خیلی ریز، نه خیلی درشت</Title>
          <line
            x1={54}
            y1={190}
            x2={626}
            y2={190}
            strokeWidth={1.5}
            className="stroke-slate-300 dark:stroke-slate-700"
          />
          <rect
            x={48}
            y={86}
            width={178}
            height={78}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={137}
            y={114}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            خیلی ریز
          </text>
          <text
            x={137}
            y={138}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            هزاران part، فشار merge
          </text>

          <rect
            x={238}
            y={74}
            width={204}
            height={102}
            rx={9}
            strokeWidth={1.6}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={102}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            نقطهٔ شیرین سناریو
          </text>
          <text
            x={340}
            y={130}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            100k — 1M rows
          </text>
          <text
            x={340}
            y={156}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            دسته‌های درشت و قابل مدیریت
          </text>

          <rect
            x={454}
            y={86}
            width={178}
            height={78}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={543}
            y={114}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            خیلی درشت
          </text>
          <text
            x={543}
            y={138}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            حافظه بالا، retry کل دسته
          </text>

          <text
            x={54}
            y={222}
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            10k
          </text>
          <text
            x={310}
            y={222}
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            1M
          </text>
          <text
            x={558}
            y={222}
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            50M
          </text>

          <text
            x={340}
            y={276}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            درج ده‌ها میلیون ردیف در یک دستور، حافظهٔ سرور را موقتاً بالا می‌برد؛
          </text>
          <text
            x={340}
            y={302}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            اگر دستور شکست بخورد، باید کل دسته را دوباره فرستاد.
          </text>
          <text
            x={340}
            y={338}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            قاعدهٔ سرانگشتی تیم بانک: حداقل ۱۰٬۰۰۰ ردیف، ترجیحاً ۱۰۰٬۰۰۰ تا
            ۱٬۰۰۰٬۰۰۰.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'formats' ? (
        <>
          <Title>از حلقهٔ INSERT به یک ارسال دسته‌ای</Title>
          <rect
            x={34}
            y={66}
            width={286}
            height={166}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={177}
            y={94}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            الگوی آزمایشی، فاجعهٔ تولید
          </text>
          <text
            x={54}
            y={126}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            for row in rows:
          </text>
          <text
            x={68}
            y={150}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            INSERT INTO tx VALUES (...)
          </text>
          <text
            x={54}
            y={178}
            fontSize={8.5}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            → 1 INSERT = 1 part
          </text>
          <text
            x={54}
            y={206}
            fontSize={8.5}
            className="fill-rose-700 dark:fill-rose-300"
          >
            هر ردیف یک بخش تازه می‌سازد
          </text>

          <rect
            x={352}
            y={66}
            width={294}
            height={166}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={499}
            y={94}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            یک فایل، یک INSERT
          </text>
          <text
            x={370}
            y={126}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            INSERT INTO tx
          </text>
          <text
            x={370}
            y={148}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            FORMAT Native &lt; batch.native
          </text>
          <text
            x={370}
            y={178}
            fontSize={8.5}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            TabSeparated · Parquet · Native
          </text>
          <text
            x={370}
            y={206}
            fontSize={8.5}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            جریان تک‌دستوری از فایل یا clickhouse-client
          </text>

          <text
            x={340}
            y={274}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            قالب بومی Native کمترین تبدیل را دارد؛ TabSeparated و Parquet هم
            گزینه‌های رایج ورودی دسته‌ای‌اند.
          </text>
          <text
            x={340}
            y={310}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            اگر داده از یک جریان ریز می‌آید، اول آن را در بافر جمع کنید، بعد فایل
            یا دستهٔ درشت بفرستید.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
