import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'column' | 'bitmap' | 'compress' | 'sentinel' | 'split' | 'limit' | 'alter'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const VALUES: (string | null)[] = [
  '2024-11-02',
  null,
  '2024-11-05',
  null,
  null,
  null,
  null,
  '2024-11-09',
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ستون «زمان بسته شدن پرونده» را در نظر بگیرید: <Ltr>Nullable(DateTime)</Ltr>{' '}
        که در بیشتر ردیف‌ها خالی است. در <Ltr>PostgreSQL</Ltr> این عادی است، اما در{' '}
        <Ltr>ClickHouse</Ltr> پشت صحنه چیز دیگری هم ساخته می‌شود.
      </>
    ),
    mode: 'column',
  },
  {
    caption: (
      <>
        برای هر ردیف یک بیت در یک بیت‌نقشهٔ جداگانه نگه داشته می‌شود که می‌گوید مقدار{' '}
        <Ltr>null</Ltr> است یا نه. در این ۸ ردیف، ۶ بیت صفر و ۲ بیت یک داریم؛
        خواندن ستون یعنی خواندن داده به‌علاوهٔ همین بیت‌نقشه.
      </>
    ),
    mode: 'bitmap',
  },
  {
    caption: (
      <>
        خواندن این ستون یعنی پردازش داده به‌علاوهٔ بیت‌نقشه، و فشرده‌سازی هم ممکن است
        بدتر شود چون الگوی سادهٔ ستون اصلی را به هم می‌زند. اندازهٔ این هزینه را روی
        جدول خودتان بسنجید؛ روی ستونی که در هر کوئری خوانده می‌شود، این تصمیم اهمیت
        بیشتری دارد.
      </>
    ),
    mode: 'compress',
  },
  {
    caption: (
      <>
        راه اول: مقدار پیش‌فرض معنادار. اگر ستون «کد خطای تراکنش» است و بیشتر
        تراکنش‌ها موفق‌اند، به جای <Ltr>NULL</Ltr> از صفر یا رشتهٔ خالی استفاده
        کنید و در گزارش‌ها صفر را «بدون خطا» تفسیر کنید.
      </>
    ),
    mode: 'sentinel',
  },
  {
    caption: (
      <>
        راه دوم: وقتی ستون واقعاً حالت «هنوز رخ نداده» را از «مقدار مشخص» جدا می‌کند،
        آن را به دو ستون ساده تبدیل کنید: یک <Ltr>DateTime</Ltr> با مقدار نشانه و یک
        پرچم بولی «بسته شده». در سناریوی بانک آرین همین کار انجام شد؛ اینکه این طرح
        چقدر بهتر است باید با اندازه‌گیری روی بار واقعی سنجیده شود.
      </>
    ),
    mode: 'split',
  },
  {
    caption: (
      <>
        راه سوم: اگر واقعاً <Ltr>Nullable</Ltr> لازم است، فقط روی ستون‌های کم‌حجم و
        کم‌تکرار بگذارید. ستون <Ltr>Nullable</Ltr> روی جدولی که میلیاردها ردیف دارد
        و در هر کوئری خوانده می‌شود، هزینهٔ واقعی دارد.
      </>
    ),
    mode: 'limit',
  },
  {
    caption: (
      <>
        نکتهٔ مهاجرت: <Ltr>ALTER</Ltr> برای تغییر نوع ستون ممکن است داده را بازنویسی
        کند و روی جدول بزرگ سنگین است. پس تصمیم دربارهٔ <Ltr>Nullable</Ltr> را در
        طراحی اولیه بگیرید، نه بعد از انبار شدن داده.
      </>
    ),
    mode: 'alter',
  },
]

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

export function Clickhouse2NullableExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا Nullable در ClickHouse گران است و جایگزینش چیست؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ستون Nullable و بیت‌نقشهٔ جداگانهٔ آن، مقایسه با مقدار پیش‌فرض و ستون بولی جداگانه و هزینهٔ ALTER"
      viewBox="0 0 680 340"
      minWidth={620}
      context={
        <span>
          closed_at Nullable(DateTime) · 8 rows · 6 nulls · null bitmap 1 bit/row
        </span>
      }
      footnote="اندازه‌ها ساده‌سازی شده‌اند؛ ذخیره‌سازی دقیق بیت‌نقشه به پیاده‌سازی و بلوک بستگی دارد ولی هزینهٔ خواندن و فشرده‌سازی همین منطق را دارد."
    >
      {snapshot.mode === 'column' || snapshot.mode === 'bitmap' || snapshot.mode === 'compress' ? (
        <>
          <PanelTitle>
            {snapshot.mode === 'compress'
              ? 'خواندن و فشرده‌سازی: داده + بیت‌نقشه'
              : 'ستون closed_at با ۸ ردیف'}
          </PanelTitle>
          <text
            x={32}
            y={78}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            row
          </text>
          <text
            x={180}
            y={78}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            closed_at
          </text>
          {VALUES.map((value, index) => {
            const y = 90 + index * 26
            const isNull = value === null
            return (
              <g key={index}>
                <rect
                  x={32}
                  y={y}
                  width={70}
                  height={22}
                  rx={4}
                  strokeWidth={1}
                  className={boxClass('idle')}
                />
                <text
                  x={67}
                  y={y + 15}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-600 font-mono dark:fill-slate-300"
                >
                  {index + 1}
                </text>
                <rect
                  x={110}
                  y={y}
                  width={140}
                  height={22}
                  rx={4}
                  strokeWidth={1.1}
                  className={boxClass(isNull ? 'muted' : 'active')}
                />
                <text
                  x={180}
                  y={y + 15}
                  textAnchor="middle"
                  fontSize={8.5}
                  className={
                    isNull
                      ? 'fill-slate-500 font-mono dark:fill-slate-400'
                      : 'fill-slate-800 font-mono dark:fill-slate-100'
                  }
                >
                  {isNull ? 'NULL' : value}
                </text>
              </g>
            )
          })}

          {snapshot.mode !== 'column' ? (
            <>
              <rect
                x={300}
                y={90}
                width={348}
                height={108}
                rx={9}
                strokeWidth={1.3}
                className={boxClass('warn')}
              />
              <text
                x={316}
                y={112}
                fontSize={9.5}
                fontWeight={700}
                className="fill-amber-800 dark:fill-amber-200"
              >
                null bitmap — 1 bit per row
              </text>
              {VALUES.map((_, index) => (
                <g key={index}>
                  <rect
                    x={318 + index * 38}
                    y={126}
                    width={32}
                    height={30}
                    rx={4}
                    strokeWidth={1.1}
                    className={boxClass(VALUES[index] === null ? 'warn' : 'idle')}
                  />
                  <text
                    x={334 + index * 38}
                    y={146}
                    textAnchor="middle"
                    fontSize={9}
                    className="fill-slate-800 font-mono dark:fill-slate-100"
                  >
                    {VALUES[index] === null ? '0' : '1'}
                  </text>
                </g>
              ))}
              <text
                x={316}
                y={180}
                fontSize={9}
                className="fill-slate-600 dark:fill-slate-300"
              >
                0 = null · 1 = has value
              </text>
              <text
                x={316}
                y={214}
                fontSize={9}
                className="fill-slate-500 dark:fill-slate-400"
              >
                ستون داده از این بیت‌ها جداست
              </text>
              <path
                d="M250 144 L296 144"
                fill="none"
                strokeDasharray="4 3"
                strokeWidth={1.6}
                className={edgeClass(true)}
              />
            </>
          ) : null}

          {snapshot.mode === 'compress' ? (
            <>
              <rect
                x={300}
                y={220}
                width={166}
                height={70}
                rx={8}
                strokeWidth={1.3}
                className={boxClass('bad')}
              />
              <text
                x={383}
                y={244}
                textAnchor="middle"
                fontSize={9.5}
                className="fill-rose-800 dark:fill-rose-200"
              >
                خواندن داده
              </text>
              <text
                x={383}
                y={266}
                textAnchor="middle"
                fontSize={9}
                className="fill-rose-700 font-mono dark:fill-rose-300"
              >
                values + bitmap
              </text>
              <rect
                x={482}
                y={220}
                width={166}
                height={70}
                rx={8}
                strokeWidth={1.3}
                className={boxClass('bad')}
              />
              <text
                x={565}
                y={244}
                textAnchor="middle"
                fontSize={9.5}
                className="fill-rose-800 dark:fill-rose-200"
              >
                فشرده‌سازی
              </text>
              <text
                x={565}
                y={266}
                textAnchor="middle"
                fontSize={9}
                className="fill-rose-700 dark:fill-rose-300"
              >
                معمولاً بدتر می‌شود
              </text>
            </>
          ) : null}
        </>
      ) : null}

      {snapshot.mode === 'sentinel' ? (
        <>
          <PanelTitle>راه اول: مقدار پیش‌فرض معنادار</PanelTitle>
          <rect
            x={32}
            y={66}
            width={290}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={92}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            error_code Nullable(UInt16)
          </text>
          <text
            x={48}
            y={120}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            NULL · NULL · 17 · NULL · 42
          </text>
          <text
            x={48}
            y={148}
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            بیت‌نقشه + داده جدا
          </text>

          <path
            d="M326 122 L350 122"
            fill="none"
            strokeDasharray="4 3"
            strokeWidth={1.8}
            className={edgeClass(true)}
          />

          <rect
            x={358}
            y={66}
            width={290}
            height={112}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={374}
            y={92}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            error_code UInt16
          </text>
          <text
            x={374}
            y={120}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            0 · 0 · 17 · 0 · 42
          </text>
          <text
            x={374}
            y={148}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            0 در گزارش = بدون خطا
          </text>

          <rect
            x={90}
            y={218}
            width={500}
            height={58}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={242}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-700 dark:fill-slate-200"
          >
            اگر ستون همیشه مقدار دارد، Nullable اصلاً لازم ندارد؛
          </text>
          <text
            x={340}
            y={262}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            و اگر خالی بودن معنا دارد، یک مقدار نشانه صریح انتخاب کنید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'split' ? (
        <>
          <PanelTitle>راه دوم: شکستن ستون به DateTime نشانه + ستون بولی</PanelTitle>
          <rect
            x={32}
            y={68}
            width={288}
            height={130}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={48}
            y={94}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            closed_at DateTime
          </text>
          <text
            x={48}
            y={120}
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            2024-11-02 · 1970-01-01 · ... · 2024-11-09
          </text>
          <text
            x={48}
            y={144}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            صفر یعنی هنوز بسته نشده
          </text>
          <text
            x={48}
            y={172}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            بدون بیت‌نقشه
          </text>

          <rect
            x={342}
            y={68}
            width={306}
            height={130}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={358}
            y={94}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            is_closed UInt8
          </text>
          <text
            x={358}
            y={122}
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            1 · 0 · 1 · 0 · 0 · 0 · 0 · 1
          </text>
          <text
            x={358}
            y={148}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            وضعیت صریح، خواندن سبک‌تر
          </text>
          <text
            x={358}
            y={172}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            دو ستون ساده در برابر یک Nullable
          </text>

          <rect
            x={130}
            y={232}
            width={420}
            height={62}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={256}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-700 dark:fill-slate-200"
          >
            مثال بانک: «تا این لحظه بسته نشده» سه حالت ندارد؛
          </text>
          <text
            x={340}
            y={276}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            یک نشانه به‌اضافهٔ یک پرچم بولی کافی است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'limit' ? (
        <>
          <PanelTitle>Nullable فقط جایی که واقعاً لازم است</PanelTitle>
          <rect
            x={32}
            y={68}
            width={300}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={94}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ستون پرتکرار در هر کوئری
          </text>
          <text
            x={48}
            y={122}
            fontSize={9}
            className="fill-amber-800 dark:fill-amber-200"
          >
            میلیاردها ردیف · خواندن هر بار
          </text>
          <text
            x={48}
            y={146}
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            هزینهٔ واقعی هر کوئری
          </text>

          <rect
            x={348}
            y={68}
            width={300}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={364}
            y={94}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ستون کم‌حجم و کم‌تکرار
          </text>
          <text
            x={364}
            y={122}
            fontSize={9}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            گاهی خوانده می‌شود · ردیف کم
          </text>
          <text
            x={364}
            y={146}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            اینجا Nullable هزینهٔ کمتری دارد
          </text>

          <text
            x={340}
            y={230}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            سؤال درست: «آیا این ستون در مسیر داغ کوئری‌هاست؟»
          </text>
          <text
            x={340}
            y={256}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:text-slate-400"
          >
            اگر بله، مقدار نشانه یا ستون بولی را ترجیح دهید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'alter' ? (
        <>
          <PanelTitle>تغییر نوع بعد از انبار داده</PanelTitle>
          <rect
            x={32}
            y={70}
            width={200}
            height={92}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={132}
            y={106}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            Nullable(DateTime)
          </text>
          <text
            x={132}
            y={132}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            جدول بزرگ موجود
          </text>

          <path
            d="M236 116 L292 116"
            fill="none"
            strokeDasharray="4 3"
            strokeWidth={1.8}
            className={edgeClass(true)}
          />
          <text
            x={264}
            y={106}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            ALTER
          </text>

          <rect
            x={296}
            y={70}
            width={344}
            height={92}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={468}
            y={100}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            بازنویسی داده‌ها
          </text>
          <text
            x={468}
            y={126}
            textAnchor="middle"
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            روی جدول بزرگ: سنگین و زمان‌بر
          </text>
          <text
            x={468}
            y={146}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            بهتر است تصمیم در طراحی اولیه گرفته شود
          </text>

          <rect
            x={140}
            y={212}
            width={400}
            height={62}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={236}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-700 dark:fill-slate-200"
          >
            نوع ستون را از روز اول با نیاز واقعی انتخاب کنید؛
          </text>
          <text
            x={340}
            y={256}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            اصلاح بعدی همیشه ممکن است، اما رایگان نیست.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
