import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'schema' | 'access' | 'partition' | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  focus: number
}

const COLUMNS = [
  ['tx_id', 'UInt64'],
  ['tx_time', 'DateTime'],
  ['branch', 'LowCardinality'],
  ['channel', 'LowCardinality'],
  ['tx_type', 'LowCardinality'],
  ['amount', 'Decimal(18,2)'],
  ['national_id', 'String'],
  ['status', 'LowCardinality'],
]

const ACCESS = [
  { label: 'شعبه + روز + زمان', detail: 'پرسش ۱ تا ۳' },
  { label: 'شناسه تراکنش', detail: 'جست‌وجوی نقطه‌ای' },
  { label: 'کد ملی + زمان', detail: 'پرسش ۴ و ۵' },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ستون‌های جدول خام از پنج پرسش بیرون می‌آیند: شناسه و زمان تراکنش، کد شعبه،
        کانال، نوع، مبلغ، کد ملی و وضعیت. مبلغ <Ltr>Decimal(18,2)</Ltr> است نه{' '}
        <Ltr>Float</Ltr>، چون جمع میلیون‌ها رقم اعشار در گزارش مالی باید دقیق باشد؛
        و کد شعبه، کانال، نوع و وضعیت <Ltr>LowCardinality</Ltr> هستند چون مقادیر
        یکتای کمی دارند.
      </>
    ),
    mode: 'schema',
    focus: -1,
  },
  {
    caption: (
      <>
        دسترسی اول، گزارش‌های شعبه و روز است. جدول اصلی با{' '}
        <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> ساخته می‌شود تا این سه پرسش
        اول روی پیشوند کلید مرتب‌سازی بنشینند و موتور بتواند بخش‌های زیادی را کنار
        بگذارد. هیچ ستونی هم <Ltr>Nullable</Ltr> نیست؛ برای «ندارد» از صفر یا رشتهٔ
        خالی و تفسیر آن استفاده می‌کنیم.
      </>
    ),
    mode: 'access',
    focus: 0,
  },
  {
    caption: (
      <>
        دسترسی دوم با فیلتر کد ملی یا شناسه تراکنش است که پیشوند{' '}
        <Ltr>ORDER BY</Ltr> جدول اصلی نیست. جست‌وجوی نقطه‌ای روی این جدول باید
        بخش‌های زیادی را بخواند، چون داده بر اساس شعبه و زمان مرتب شده است. اینجا
        دقیقاً همان دلیلی است که یک کلید مرتب‌سازی نمی‌تواند دو نوع دسترسی متضاد را
        هم‌زمان کامل پوشش دهد.
      </>
    ),
    mode: 'access',
    focus: 1,
  },
  {
    caption: (
      <>
        تصمیم تیم بانک آرین: یک جدول ثانویهٔ نازک با{' '}
        <Ltr>ORDER BY (national_id, tx_time)</Ltr> که از همان جریان ورودی تغذیه
        می‌شود. «نازک» یعنی فقط ستون‌های لازم برای جست‌وجو و پرسش مشتری را دارد، نه
        کپی کامل جدول. تکرار داده در <Ltr>ClickHouse</Ltr> پذیرفتنی است و اینجا
        بهتر از کند کردن همهٔ پرسش‌ها با یک کلید اشتباه است.
      </>
    ),
    mode: 'access',
    focus: 2,
  },
  {
    caption: (
      <>
        پارتیشن‌بندی روی ستون روز تراکنش و به تفکیک ماه است:{' '}
        <Ltr>PARTITION BY toYYYYMM(tx_day)</Ltr>. گزارش بازهٔ کوتاه فقط پارتیشن‌های
        لازم را باز می‌کند و مزیت بلندمدت این است که دادهٔ قدیمی با حذف پارتیشن،
        ارزان‌ترین شکل پاک می‌شود. اما پارتیشن نه اندازهٔ بخش‌ها را کنترل می‌کند و نه
        ترتیب داده را.
      </>
    ),
    mode: 'partition',
    focus: 0,
  },
  {
    caption: (
      <>
        دو سطح <Ltr>partition</Ltr> و <Ltr>part</Ltr> را قاطی نکنید: پارتیشن پوشهٔ
        مدیریتی روی دیسک است و بخش‌ها واحدهای واقعی خواندن و ادغام‌اند. اگر درج‌ها
        ریزدانه باشند، تعداد <Ltr>part</Ltr>ها بالا می‌رود حتی وقتی تعداد پارتیشن‌ها
        کم است؛ این را در فصل‌های قبل دیدیم و در چک‌لیست این پروژه هم برمی‌گردد.
      </>
    ),
    mode: 'partition',
    focus: 1,
  },
  {
    caption: (
      <>
        جمع‌بندی تصمیم جدول: جدول اصلی با کلید شعبه و روز و زمان برای سه پرسش گزارش،
        جدول ثانویهٔ نازک با کلید کد ملی و زمان برای جست‌وجو و رفتار مشتری، پارتیشن
        ماهانه برای مدیریت هزینه و حذف داده، و بدون <Ltr>Nullable</Ltr> و با{' '}
        <Ltr>Decimal</Ltr> برای صحت مالی.
      </>
    ),
    mode: 'rule',
    focus: -1,
  },
]

export function Clickhouse2RawTableExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  const mainMark: Mark =
    snapshot.mode === 'schema'
      ? 'idle'
      : snapshot.mode === 'access'
        ? snapshot.focus === 0
          ? 'ok'
          : snapshot.focus === 1
            ? 'bad'
            : 'muted'
        : snapshot.mode === 'rule'
          ? 'ok'
          : 'idle'

  const secondaryMark: Mark =
    snapshot.mode === 'access' && snapshot.focus === 2
      ? 'ok'
      : snapshot.mode === 'schema'
        ? 'idle'
        : snapshot.mode === 'rule'
          ? 'ok'
          : 'muted'

  return (
    <ExplainerFrame
      title="چرا یک ORDER BY نمی‌تواند هر سه دسترسی را پوشش دهد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ساختار جدول خام تراکنش‌ها، سه الگوی دسترسی، جدول اصلی و ثانویه و پارتیشن ماهانه"
      viewBox="0 0 680 410"
      minWidth={640}
      context={
        <span>
          tx (ORDER BY branch, tx_day, tx_time) · tx_by_national_id (ORDER BY national_id, tx_time) · PARTITION BY toYYYYMM(tx_day)
        </span>
      }
      footnote="داده‌ها و تعداد پارتیشن‌ها ساده‌سازی شده‌اند؛ هدف دیدن تناظر هر کلید با نوع دسترسی است."
    >
      <text x={20} y={18} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        جدول خام تراکنش‌ها — ستون‌ها از پنج پرسش
      </text>
      {COLUMNS.map(([name, type], index) => {
        const row = Math.floor(index / 4)
        const col = index % 4
        const x = 20 + col * 162
        const y = 26 + row * 28
        const active = snapshot.mode === 'schema' || snapshot.mode === 'rule'
        return (
          <g key={name}>
            <rect x={x} y={y} width={154} height={22} rx={5} strokeWidth={0.9} className={boxClass(active ? 'active' : 'muted')} />
            <text x={x + 8} y={y + 9.5} fontSize={6.9} className={`font-mono ${active ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-500 dark:fill-slate-400'}`}>
              {name}
            </text>
            <text x={x + 8} y={y + 18} fontSize={6.2} className={active ? 'fill-primary-700 dark:fill-primary-300' : 'fill-slate-400 dark:fill-slate-500'}>
              {type}
            </text>
          </g>
        )
      })}

      <text x={20} y={112} fontSize={8.5} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        سه نوع دسترسی
      </text>
      {ACCESS.map((item, index) => {
        const focused = snapshot.mode === 'access' && snapshot.focus === index
        const mark: Mark = snapshot.mode === 'schema' ? 'muted' : focused ? (index === 1 ? 'bad' : 'ok') : 'muted'
        return (
          <g key={item.label}>
            <rect x={20 + index * 218} y={122} width={206} height={42} rx={7} strokeWidth={focused ? 1.5 : 1} className={boxClass(mark)} />
            <text x={34 + index * 218} y={140} fontSize={8.2} fontWeight={700} className={focused ? 'fill-slate-900 dark:fill-slate-50' : 'fill-slate-500 dark:fill-slate-400'}>
              {item.label}
            </text>
            <text x={34 + index * 218} y={155} fontSize={7.2} className={focused ? 'fill-slate-600 dark:fill-slate-300' : 'fill-slate-400 dark:fill-slate-500'}>
              {item.detail}
            </text>
            <path
              d={`M ${123 + index * 218} 164 L ${123 + index * 218} 186 L ${index === 0 ? 156 : index === 1 ? 420 : 420} 186`}
              strokeWidth={focused ? 1.5 : 1}
              strokeDasharray="4 3"
              className={edgeClass(focused)}
            />
          </g>
        )
      })}

      <rect x={20} y={190} width={300} height={78} rx={8} strokeWidth={mainMark === 'ok' || mainMark === 'bad' ? 1.5 : 1} className={boxClass(mainMark)} />
      <text x={34} y={210} fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول اصلی · MergeTree
      </text>
      <text x={34} y={228} fontSize={7.4} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (branch, tx_day, tx_time)
      </text>
      <text x={34} y={246} fontSize={7.2} className="fill-slate-600 dark:fill-slate-300">
        پرسش ۱ تا ۳: فیلتر شعبه و زمان روی پیشوند کلید
      </text>
      <text x={34} y={260} fontSize={7.2} className={snapshot.mode === 'access' && snapshot.focus === 1 ? 'fill-rose-700 dark:fill-rose-300' : 'fill-slate-500 dark:fill-slate-400'}>
        {snapshot.mode === 'access' && snapshot.focus === 1 ? 'کد ملی پیشوند نیست: خواندن بخش‌های زیاد' : 'پارتیشن ماهانه · بدون Nullable'}
      </text>

      <rect x={340} y={190} width={320} height={78} rx={8} strokeWidth={secondaryMark === 'ok' ? 1.5 : 1} className={boxClass(secondaryMark)} />
      <text x={354} y={210} fontSize={8.8} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        جدول ثانویهٔ نازک
      </text>
      <text x={354} y={228} fontSize={7.4} className="fill-primary-700 font-mono dark:fill-primary-300">
        ORDER BY (national_id, tx_time)
      </text>
      <text x={354} y={246} fontSize={7.2} className="fill-slate-600 dark:fill-slate-300">
        جست‌وجو با کد ملی و پرسش رفتار مشتری
      </text>
      <text x={354} y={260} fontSize={7.2} className="fill-slate-500 dark:fill-slate-400">
        فقط ستون‌های لازم · از همان جریان ورودی تغذیه می‌شود
      </text>

      <rect
        x={20}
        y={284}
        width={640}
        height={54}
        rx={8}
        strokeWidth={snapshot.mode === 'partition' ? 1.5 : 1}
        className={boxClass(snapshot.mode === 'partition' ? (snapshot.focus === 1 ? 'warn' : 'active') : snapshot.mode === 'rule' ? 'idle' : 'muted')}
      />
      <text x={34} y={304} fontSize={8.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        PARTITION BY toYYYYMM(tx_day)
      </text>
      <text x={34} y={322} fontSize={7.4} className="fill-slate-600 dark:fill-slate-300">
        گزارش کوتاه فقط پارتیشن لازم را باز می‌کند · حذف دادهٔ قدیمی با DROP PARTITION ارزان است
      </text>
      <text x={470} y={304} fontSize={7.5} className="fill-amber-700 dark:fill-amber-300">
        partition ≠ part
      </text>
      <text x={470} y={320} fontSize={7} className="fill-slate-500 dark:fill-slate-400">
        پارتیشن ابزار مدیریت است، نه کنترل اندازهٔ بخش
      </text>

      <rect x={20} y={352} width={640} height={42} rx={8} strokeWidth={1} className={boxClass('idle')} />
      <text x={34} y={370} fontSize={8.2} className="fill-slate-700 dark:fill-slate-200">
        {snapshot.mode === 'schema'
          ? 'Decimal برای مبلغ، LowCardinality برای ابعاد کم‌تنوع، بدون Nullable.'
          : snapshot.mode === 'access'
            ? snapshot.focus === 0
              ? 'پیشوند ORDER BY با فیلتر شعبه و روز هم‌راستاست.'
              : snapshot.focus === 1
                ? 'جست‌وجوی کد ملی با کلید جدول اصلی هم‌خوان نیست.'
                : 'جدول نازک دوم، مسئلهٔ کلید را بدون کند کردن همه‌چیز حل می‌کند.'
            : snapshot.mode === 'partition'
              ? snapshot.focus === 0
                ? 'مزیت روزمره: باز کردن پارتیشن‌های لازم. مزیت بلندمدت: حذف ارزان دادهٔ قدیمی.'
                : 'تعداد زیاد بخش‌های کوچک مسئلهٔ merge است، نه تعداد پارتیشن‌ها.'
              : 'جمع‌بندی: کلید اصلی برای گزارش‌ها، جدول نازک برای جست‌وجو، پارتیشن ماهانه برای نگهداری.'}
      </text>
      <text x={34} y={385} fontSize={7.2} className="fill-slate-500 dark:fill-slate-400">
        تکرار داده در ClickHouse پذیرفتنی است؛ بهتر از کند شدن همهٔ پرسش‌ها با یک کلید.
      </text>
    </ExplainerFrame>
  )
}
