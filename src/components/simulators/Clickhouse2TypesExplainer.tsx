import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'float'
  | 'decimal'
  | 'narrow'
  | 'time'
  | 'lowcard'
  | 'fixed'
  | 'contract'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        اولین جدول تراکنش‌ها را ساده گرفتند و مبلغ را <Ltr>Float64</Ltr> گذاشتند.
        بعد جمع گردش روزانه با دفتر کل سه سنت اختلاف داشت و یک هفته طول کشید تا
        بفهمند علت دقت اعشاری است، نه خطای منطق.
      </>
    ),
    mode: 'float',
  },
  {
    caption: (
      <>
        قانون اول: مبلغ را هرگز <Ltr>Float</Ltr> نگیرید. <Ltr>Decimal(18, 2)</Ltr>{' '}
        دقیق است و جمع آن با دقت نهایی سازگار می‌ماند. <Ltr>Float32</Ltr> یا{' '}
        <Ltr>Float64</Ltr> فقط برای محاسبات تقریبی مثل درصد و آماره مناسب‌اند.
      </>
    ),
    mode: 'decimal',
  },
  {
    caption: (
      <>
        اعداد صحیح را باریک بگیرید. اگر شناسهٔ شعبه حداکثر یک عدد کوچک است،{' '}
        <Ltr>UInt16</Ltr> کافی است نه <Ltr>UInt64</Ltr>. هر چه ستون باریک‌تر باشد،
        دیسک کمتری خوانده می‌شود و فشرده‌سازی بهتر جواب می‌دهد.
      </>
    ),
    mode: 'narrow',
  },
  {
    caption: (
      <>
        برای زمان، نوع را با دقت مورد نیاز انتخاب کنید: <Ltr>Date</Ltr> برای
        تاریخ بدون ساعت، <Ltr>DateTime</Ltr> وقتی دقت ثانیه کافی است و{' '}
        <Ltr>DateTime64</Ltr> اگر میلی‌ثانیه یا میکروثانیه لازم دارید.
      </>
    ),
    mode: 'time',
  },
  {
    caption: (
      <>
        ستون‌هایی مثل نوع تراکنش یا وضعیت چند مقدار معدود دارند؛{' '}
        <Ltr>LowCardinality</Ltr> یک دیکشنری داخلی می‌سازد و به جای رشتهٔ کامل،
        شناسهٔ کوتاه ذخیره می‌کند. اما اگر تعداد مقادیر یکتا زیاد است، دیکشنری
        بزرگ خودش هزینه می‌شود؛ پس <Ltr>LowCardinality</Ltr> نگذارید.
      </>
    ),
    mode: 'lowcard',
  },
  {
    caption: (
      <>
        رشته‌های با طول ثابت مثل کد ملی یا شماره کارت می‌توانند{' '}
        <Ltr>FixedString</Ltr> باشند، اما <Ltr>FixedString</Ltr> فضای ثابت مصرف
        می‌کند و روی مقدارهای کوتاه اسراف است. برای بیشتر موارد{' '}
        <Ltr>String</Ltr> انتخاب سالم‌تری است، چون <Ltr>ClickHouse</Ltr> رشته‌ها
        را فشرده و کارآمد نگه می‌دارد.
      </>
    ),
    mode: 'fixed',
  },
  {
    caption: (
      <>
        نوع داده فقط برچسب نیست، قرارداد است: مبلغ <Ltr>Decimal</Ltr> را عددی
        بفرستید نه رشته با کاما؛ و برای <Ltr>DateTime</Ltr> از ابتدا تصمیم بگیرید
        زمان را <Ltr>UTC</Ltr> ذخیره می‌کنید یا محلی. تغییر این تصمیم بعد از
        میلیاردها ردیف پروژه‌ای جداگانه است.
      </>
    ),
    mode: 'contract',
  },
]

function OptionCard({
  x,
  y,
  width,
  height,
  title,
  lines,
  mark,
}: {
  x: number
  y: number
  width: number
  height: number
  title: string
  lines: string[]
  mark: 'idle' | 'active' | 'ok' | 'warn' | 'bad' | 'muted'
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={9}
        strokeWidth={1.3}
        className={boxClass(mark)}
      />
      <text
        x={x + width / 2}
        y={y + 26}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {title}
      </text>
      {lines.map((line, index) => (
        <text
          key={line}
          x={x + width / 2}
          y={y + 48 + index * 18}
          textAnchor="middle"
          fontSize={9}
          className="fill-slate-600 dark:fill-slate-300"
        >
          {line}
        </text>
      ))}
    </g>
  )
}

function PanelTitle({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={44}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

export function Clickhouse2TypesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="کدام نوع داده هم دقیق است و هم ارزان؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسه نوع‌های داده در ClickHouse: Float در برابر Decimal، عرض اعداد صحیح، انواع زمان، LowCardinality و FixedString"
      viewBox="0 0 680 340"
      minWidth={620}
      context={
        <span>
          amount Decimal(18,2) · branch UInt16 · type LowCardinality(String) ·
          ts DateTime
        </span>
      }
      footnote="اندازه‌ها و نتیجه‌ها نمونه‌اند؛ نوع دقیق را بر اساس بازهٔ واقعی داده و دقت مورد نیاز انتخاب کنید."
    >
      {snapshot.mode === 'float' ? (
        <>
          <PanelTitle>جدول تراکنش‌ها — مبلغ Float64</PanelTitle>
          <rect
            x={32}
            y={62}
            width={300}
            height={86}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={86}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            SELECT sum(amount) -- Float64
          </text>
          <text
            x={48}
            y={108}
            fontSize={11}
            fontWeight={700}
            className="fill-amber-800 font-mono dark:fill-amber-200"
          >
            0.1 + 0.2 = 0.30000000000000004
          </text>
          <text
            x={48}
            y={130}
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            دقت اعشاری، نه خطای منطق
          </text>

          <OptionCard
            x={360}
            y={62}
            width={288}
            height={86}
            title="گردش روزانه"
            lines={['گزارش: 10,482,931.27', 'دفتر کل: 10,482,931.24']}
            mark="bad"
          />
          <rect
            x={140}
            y={178}
            width={400}
            height={62}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={202}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-rose-800 font-mono dark:fill-rose-200"
          >
            difference = 0.03
          </text>
          <text
            x={340}
            y={224}
            textAnchor="middle"
            fontSize={9}
            className="fill-rose-700 dark:fill-rose-300"
          >
            یک هفته برای پیدا کردن علت
          </text>
        </>
      ) : null}

      {snapshot.mode === 'decimal' ? (
        <>
          <PanelTitle>همان ستون با Decimal(18, 2)</PanelTitle>
          <OptionCard
            x={32}
            y={66}
            width={300}
            height={92}
            title="Decimal(18,2)"
            lines={['0.10 + 0.20 = 0.30', 'دقیق و سازگار با دقت نهایی']}
            mark="ok"
          />
          <OptionCard
            x={360}
            y={66}
            width={288}
            height={92}
            title="Float32 / Float64"
            lines={['درصد · آماره · تخمین', 'نه مبلغ و موجودی']}
            mark="warn"
          />
          <path
            d="M332 112 L356 112"
            fill="none"
            strokeDasharray="4 3"
            strokeWidth={1.6}
            className={edgeClass(true)}
          />
          <rect
            x={120}
            y={196}
            width={440}
            height={64}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={220}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 font-mono dark:fill-emerald-200"
          >
            report = ledger · difference = 0
          </text>
          <text
            x={340}
            y={242}
            textAnchor="middle"
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            قانون اول: مبلغ هرگز Float نباشد
          </text>
        </>
      ) : null}

      {snapshot.mode === 'narrow' ? (
        <>
          <PanelTitle>شناسهٔ شعبه — UInt16 در برابر UInt64</PanelTitle>
          <text
            x={32}
            y={92}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UInt16
          </text>
          <rect
            x={128}
            y={72}
            width={64}
            height={30}
            rx={5}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={160}
            y={91}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            2 bytes
          </text>
          <text
            x={32}
            y={144}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UInt64
          </text>
          <rect
            x={128}
            y={124}
            width={256}
            height={30}
            rx={5}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={256}
            y={143}
            textAnchor="middle"
            fontSize={9}
            className="fill-amber-800 font-mono dark:fill-amber-200"
          >
            8 bytes
          </text>
          <rect
            x={32}
            y={194}
            width={616}
            height={88}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('idle')}
          />
          <text
            x={48}
            y={220}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            روی یک میلیارد ردیف
          </text>
          <text
            x={48}
            y={244}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UInt16: 2 GB
          </text>
          <text
            x={300}
            y={244}
            fontSize={10}
            className="fill-amber-700 font-mono dark:fill-amber-300"
          >
            UInt64: 8 GB
          </text>
          <text
            x={48}
            y={266}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ستون باریک‌تر یعنی دیسک کمتر، خواندن کمتر و فشرده‌سازی بهتر.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'time' ? (
        <>
          <PanelTitle>انتخاب نوع زمان بر اساس دقت مورد نیاز</PanelTitle>
          <OptionCard
            x={32}
            y={70}
            width={196}
            height={118}
            title="Date"
            lines={['فقط تاریخ بدون ساعت', 'مثل روز تراکنش']}
            mark="active"
          />
          <OptionCard
            x={242}
            y={70}
            width={196}
            height={118}
            title="DateTime"
            lines={['دقت ثانیه', 'کافی برای بیشتر گزارش‌ها']}
            mark="active"
          />
          <OptionCard
            x={452}
            y={70}
            width={196}
            height={118}
            title="DateTime64"
            lines={['میلی‌ثانیه / میکروثانیه', 'وقتی دقت بالاتر لازم است']}
            mark="active"
          />
          <rect
            x={80}
            y={224}
            width={520}
            height={62}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={248}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-700 dark:fill-slate-200"
          >
            دقت بیشتر یعنی فضای بیشتر؛ همان دقتی را بگیرید که کوئری‌ها لازم دارند.
          </text>
          <text
            x={340}
            y={270}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            Date · DateTime · DateTime64(3)
          </text>
        </>
      ) : null}

      {snapshot.mode === 'lowcard' ? (
        <>
          <PanelTitle>ستون type — دیکشنری LowCardinality</PanelTitle>
          <rect
            x={32}
            y={64}
            width={260}
            height={220}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('idle')}
          />
          <text
            x={48}
            y={88}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            dictionary
          </text>
          {['card', 'net', 'transfer'].map((value, index) => (
            <g key={value}>
              <rect
                x={48}
                y={102 + index * 42}
                width={228}
                height={32}
                rx={6}
                strokeWidth={1.2}
                className={boxClass('active')}
              />
              <text
                x={162}
                y={122 + index * 42}
                textAnchor="middle"
                fontSize={9.5}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {`${index + 1} -> ${value}`}
              </text>
            </g>
          ))}
          <text
            x={48}
            y={262}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر مقدار فقط یک بار ذخیره می‌شود
          </text>

          <rect
            x={316}
            y={64}
            width={332}
            height={104}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={332}
            y={88}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ستون نوع تراکنش
          </text>
          <text
            x={332}
            y={112}
            fontSize={9}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            card · net · transfer · card · net
          </text>
          <text
            x={332}
            y={136}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            شناسه‌های کوتاه 1 · 2 · 3 · 1 · 2
          </text>
          <text
            x={332}
            y={156}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            مقادیر یکتا کم‌اند: LowCardinality کمک می‌کند
          </text>

          <rect
            x={316}
            y={180}
            width={332}
            height={104}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={332}
            y={204}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ستون با مقادیر یکتای زیاد
          </text>
          <text
            x={332}
            y={228}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            مثلاً شناسهٔ مشتری یا شمارهٔ کارت
          </text>
          <text
            x={332}
            y={250}
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            دیکشنری بزرگ خودش هزینه می‌شود
          </text>
          <text
            x={332}
            y={270}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            cardinality high → no LowCardinality
          </text>
        </>
      ) : null}

      {snapshot.mode === 'fixed' ? (
        <>
          <PanelTitle>رشته با طول ثابت — FixedString در برابر String</PanelTitle>
          <OptionCard
            x={32}
            y={64}
            width={300}
            height={108}
            title="FixedString(10)"
            lines={['دقیقاً ۱۰ بایت برای هر ردیف', 'روی مقدار کوتاه اسراف است']}
            mark="warn"
          />
          <OptionCard
            x={360}
            y={64}
            width={288}
            height={108}
            title="String"
            lines={['فشرده و کارآمد', 'انتخاب سالم‌تر برای بیشتر موارد']}
            mark="ok"
          />
          <rect
            x={32}
            y={196}
            width={616}
            height={82}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('idle')}
          />
          <text
            x={48}
            y={220}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            نمونه: کد ملی یا شمارهٔ کارت
          </text>
          <text
            x={48}
            y={244}
            fontSize={9.5}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            FixedString(10): value &quot;42&quot; → 10 bytes
          </text>
          <text
            x={48}
            y={264}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            فقط وقتی FixedString بگیرید که طول واقعاً ثابت و همیشه پر است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'contract' ? (
        <>
          <PanelTitle>نوع داده = قرارداد با برنامه و آیندهٔ جدول</PanelTitle>
          <OptionCard
            x={32}
            y={68}
            width={300}
            height={102}
            title="amount Decimal(18,2)"
            lines={['از برنامه عددی بفرستید', 'نه رشته‌ای مثل "1,200.50"']}
            mark="active"
          />
          <OptionCard
            x={360}
            y={68}
            width={288}
            height={102}
            title="ts DateTime"
            lines={['از ابتدا UTC یا محلی؟', 'تصمیم را ثبت کنید']}
            mark="active"
          />
          <rect
            x={110}
            y={198}
            width={460}
            height={66}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={222}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            تغییر تصمیم بعد از میلیاردها ردیف
          </text>
          <text
            x={340}
            y={244}
            textAnchor="middle"
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            یک پروژهٔ جداگانه است، نه یک تنظیم کوچک
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
