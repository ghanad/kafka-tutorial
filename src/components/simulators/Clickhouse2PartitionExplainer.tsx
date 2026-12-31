import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'months' | 'prune' | 'drop' | 'count' | 'badkey' | 'ttl'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const MONTHS = [
  { id: '2024-11', rows: '118M' },
  { id: '2024-12', rows: '124M' },
  { id: '2025-01', rows: '121M' },
  { id: '2025-02', rows: '119M' },
  { id: '2025-03', rows: '126M' },
  { id: '2025-04', rows: '122M' },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        <Ltr>PARTITION BY toYYYYMM(ingested_at)</Ltr> داده را فیزیکی تقسیم می‌کند: هر ماه
        یک پوشهٔ جدا روی دیسک با partهای خودش. این جدول آموزشی شش ماه داده دارد، از{' '}
        <Ltr>2024-11</Ltr> تا <Ltr>2025-04</Ltr>. پارتیشن روی زمان ورود تغییرناپذیر
        است، نه تاریخ کسب‌وکاری که ممکن است اصلاح شود.
      </>
    ),
    mode: 'months',
  },
  {
    caption: (
      <>
        کوئری روی بازهٔ <Ltr>ingested_at</Ltr> از <Ltr>2025-02-10</Ltr> تا{' '}
        <Ltr>2025-02-20</Ltr> فقط پوشهٔ <Ltr>2025-02</Ltr> را باز می‌کند؛ پنج پوشهٔ
        دیگر حتی باز نمی‌شوند. این pruning فقط وقتی کار می‌کند که فیلتر روی خود کلید
        پارتیشن باشد؛ اگر گزارش فقط <Ltr>tx_date</Ltr> را فیلتر کند، همهٔ
        پارتیشن‌های داخل نگهداری باید دیده شوند.
      </>
    ),
    mode: 'prune',
  },
  {
    caption: (
      <>
        مزیت اصلی مدیریت داده است: حذف دادهٔ قدیمی با جدا کردن پوشه‌ها انجام
        می‌شود، بدون پیمایش ردیف‌ها. برای حذف دادهٔ سه ماه اول کافی است همان سه
        پارتیشن جدا حذف شوند، نه میلیاردها ردیف یکی‌یکی. در پایگاه دادهٔ ردیفی حذف
        این حجم معمولاً بسیار سنگین‌تر است.
      </>
    ),
    mode: 'drop',
  },
  {
    caption: (
      <>
        تعداد پارتیشن‌ها را کم نگه دارید. پارتیشن‌بندی روزانه در سه سال حدود{' '}
        <Ltr>1095</Ltr> پوشه می‌سازد، در حالی که پارتیشن ماهانه فقط{' '}
        <Ltr>36</Ltr> پوشه است. هر پارتیشن حداقل یک part دارد و باز کردن فایل‌ها و
        mergeها هزینه دارند.
      </>
    ),
    mode: 'count',
  },
  {
    caption: (
      <>
        کلید پارتیشن را از ستونی با کاردینالیتی کم انتخاب کنید که طبیعی با زمان
        توزیع شود. اگر بر اساس شناسهٔ مشتری پارتیشن‌بندی کنید، تعداد پارتیشن‌ها
        منفجر می‌شود. اگر ستون زمانی مناسب ندارید، پارتیشن‌بندی را نگذارید تا یک
        پارتیشن پیش‌فرض بماند؛ و اگر زمان کسب‌وکار قابل اصلاح است، زمان ورود
        تغییرناپذیر مبنای امن‌تری است.
      </>
    ),
    mode: 'badkey',
  },
  {
    caption: (
      <>
        در ترکیب با <Ltr>TTL</Ltr>، پارتیشن معنای بیشتری پیدا می‌کند: اگر ستون و
        واحد پارتیشن با <Ltr>TTL</Ltr> هم‌راستا باشد، حذف خودکار دادهٔ قدیمی‌تر
        کارآمدتر است. ولی <Ltr>TTL</Ltr> در پس‌زمینه اعمال می‌شود و زمان دقیق حذف
        را تضمین نمی‌کند؛ برای حذف زمان‌بندی‌شده باید <Ltr>DROP PARTITION</Ltr> یا
        بازبینی نگهداری را هم در نظر گرفت.
      </>
    ),
    mode: 'ttl',
  },
]

function monthMark(snapshot: Snapshot, index: number): Mark {
  if (snapshot.mode === 'months') return 'idle'
  if (snapshot.mode === 'prune') return index === 3 ? 'active' : 'muted'
  if (snapshot.mode === 'drop') return index < 3 ? 'bad' : 'ok'
  if (snapshot.mode === 'ttl') return index < 2 ? 'muted' : 'ok'
  return 'idle'
}

export function Clickhouse2PartitionExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const showGrid =
    snapshot.mode === 'months' ||
    snapshot.mode === 'prune' ||
    snapshot.mode === 'drop' ||
    snapshot.mode === 'ttl'

  return (
    <ExplainerFrame
      title="چرا PARTITION BY ابزار مدیریت داده است، نه سرعت کوئری؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="پوشه‌های ماهانهٔ پارتیشن روی دیسک، حذف بازه‌ای پارتیشن‌ها، مقایسه پارتیشن روزانه و ماهانه و هم‌راستایی با TTL"
      viewBox="0 0 680 360"
      minWidth={620}
      context={
        <span>
          PARTITION BY toYYYYMM(ingested_at) · 6 monthly partitions · DROP PARTITION ·
          TTL
        </span>
      }
      footnote="نام پوشه‌ها و تعداد ردیف‌ها نمونه‌اند؛ ClickHouse نام پوشه را از شناسهٔ پارتیشن می‌سازد."
    >
      {showGrid ? (
        <>
          <text
            x={32}
            y={42}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            /var/lib/clickhouse/.../tx/ — پوشه به‌ازای هر ماه
          </text>
          {MONTHS.map((month, index) => {
            const col = index % 3
            const row = Math.floor(index / 3)
            const x = 40 + col * 204
            const y = 62 + row * 118
            const mark = monthMark(snapshot, index)
            return (
              <g key={month.id}>
                <rect
                  x={x}
                  y={y}
                  width={188}
                  height={94}
                  rx={9}
                  strokeWidth={1.4}
                  className={boxClass(mark)}
                />
                <text
                  x={x + 94}
                  y={y + 28}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  className={
                    mark === 'muted'
                      ? 'fill-slate-400 font-mono dark:fill-slate-500'
                      : 'fill-slate-900 font-mono dark:fill-slate-100'
                  }
                >
                  {month.id}
                </text>
                <text
                  x={x + 94}
                  y={y + 52}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-600 font-mono dark:fill-slate-300"
                >
                  {month.rows} rows
                </text>
                <text
                  x={x + 94}
                  y={y + 74}
                  textAnchor="middle"
                  fontSize={8.5}
                  className={
                    mark === 'bad'
                      ? 'fill-rose-700 dark:fill-rose-300'
                      : mark === 'active'
                        ? 'fill-primary-700 dark:fill-primary-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                  }
                >
                  {snapshot.mode === 'prune'
                    ? mark === 'active'
                      ? 'opened'
                      : 'not opened'
                    : snapshot.mode === 'drop'
                      ? mark === 'bad'
                        ? 'DROPPED'
                        : 'kept'
                      : snapshot.mode === 'ttl'
                        ? mark === 'muted'
                          ? 'expired -> drop'
                          : 'inside TTL'
                        : 'part files'}
                </text>
              </g>
            )
          })}

          {snapshot.mode === 'prune' ? (
            <text
              x={340}
              y={318}
              textAnchor="middle"
              fontSize={9.5}
              className="fill-slate-600 dark:fill-slate-300"
            >
              WHERE ingested_at BETWEEN &apos;2025-02-10&apos; AND &apos;2025-02-20&apos;
            </text>
          ) : null}
          {snapshot.mode === 'drop' ? (
            <>
              <path
                d="M232 206 L232 232"
                fill="none"
                strokeDasharray="4 3"
                strokeWidth={1.6}
                className={edgeClass(true)}
              />
              <text
                x={340}
                y={322}
                textAnchor="middle"
                fontSize={9.5}
                className="fill-rose-700 font-mono dark:fill-rose-300"
              >
                ALTER TABLE analytics.tx DROP PARTITION 202411
              </text>
              <text
                x={340}
                y={342}
                textAnchor="middle"
                fontSize={9}
                className="fill-slate-500 dark:fill-slate-400"
              >
                برای هر ماه یک دستور DROP PARTITION
              </text>
            </>
          ) : null}
          {snapshot.mode === 'ttl' ? (
            <>
              <line
                x1={34}
                y1={288}
                x2={646}
                y2={288}
                strokeWidth={1.2}
                strokeDasharray="5 4"
                className="stroke-slate-400 dark:stroke-slate-600"
              />
              <text
                x={340}
                y={310}
                textAnchor="middle"
                fontSize={9.5}
                className="fill-slate-600 dark:fill-slate-300"
              >
                TTL ingested_at + INTERVAL 18 MONTH روی مرز ماه می‌افتد
              </text>
              <text
                x={340}
                y={334}
                textAnchor="middle"
                fontSize={9}
                className="fill-emerald-700 dark:fill-emerald-300"
              >
                پارتیشن ماهانه با TTL هم‌راستا است
              </text>
            </>
          ) : null}
        </>
      ) : null}

      {snapshot.mode === 'count' ? (
        <>
          <text
            x={32}
            y={44}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            تعداد پارتیشن در ۳ سال داده
          </text>
          <rect
            x={32}
            y={66}
            width={616}
            height={110}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={94}
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            پارتیشن روزانه
          </text>
          <text
            x={48}
            y={120}
            fontSize={9.5}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            365 days × 3 years = 1095 partitions
          </text>
          {Array.from({ length: 36 }).map((_, index) => (
            <rect
              key={index}
              x={48 + index * 16}
              y={136}
              width={10}
              height={22}
              rx={2}
              strokeWidth={0.9}
              className={boxClass('warn')}
            />
          ))}
          <text
            x={630}
            y={152}
            textAnchor="end"
            fontSize={8}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر خانه = ۳۰ پوشه
          </text>

          <rect
            x={32}
            y={194}
            width={616}
            height={110}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={48}
            y={222}
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            پارتیشن ماهانه
          </text>
          <text
            x={48}
            y={248}
            fontSize={9.5}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            12 months × 3 years = 36 partitions
          </text>
          {Array.from({ length: 36 }).map((_, index) => (
            <rect
              key={index}
              x={48 + index * 16}
              y={264}
              width={10}
              height={22}
              rx={2}
              strokeWidth={0.9}
              className={boxClass('ok')}
            />
          ))}
          <text
            x={340}
            y={334}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ماهانه یا هفتگی معمولاً تعادل خوبی است؛ روزانه خیلی ریز است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'badkey' ? (
        <>
          <text
            x={32}
            y={44}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            انتخاب کلید پارتیشن
          </text>
          <rect
            x={32}
            y={68}
            width={300}
            height={152}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={48}
            y={96}
            fontSize={10}
            fontWeight={700}
            className="fill-amber-800 dark:fill-amber-200"
          >
            PARTITION BY customer_id
          </text>
          <text
            x={48}
            y={124}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            میلیون‌ها پوشه بر اساس هر مشتری
          </text>
          <text
            x={48}
            y={150}
            fontSize={9}
            className="fill-amber-700 dark:fill-amber-300"
          >
            تعداد پارتیشن‌ها منفجر می‌شود
          </text>
          <text
            x={48}
            y={182}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            too many parts · merge دردسر
          </text>

          <rect
            x={348}
            y={68}
            width={300}
            height={152}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={364}
            y={96}
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            PARTITION BY toYYYYMM(ingested_at)
          </text>
          <text
            x={364}
            y={124}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            توزیع طبیعی با گذر زمان
          </text>
          <text
            x={364}
            y={150}
            fontSize={9}
            className="fill-emerald-700 dark:fill-emerald-300"
          >
            تعداد محدود و قابل مدیریت
          </text>
          <text
            x={364}
            y={182}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            بدون ستون زمانی: پارتیشن نگذارید
          </text>

          <text
            x={340}
            y={272}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            سرعت اصلی از ORDER BY و گرنول‌ها می‌آید؛ پارتیشن فقط با فیلتر روی
          </text>
          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            کلید خودش prune می‌کند؛ مزیت اصلی‌اش مدیریت داده و حذف سریع است.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
