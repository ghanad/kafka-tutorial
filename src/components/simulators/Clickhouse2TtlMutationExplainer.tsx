import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'ttl-grid'
  | 'ttl-dropped'
  | 'column-ttl'
  | 'mutation-rewrite'
  | 'mutation-queue'
  | 'append-design'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        <Ltr>TTL</Ltr> ساده و استوار است: با <Ltr>TTL created_at + INTERVAL 18 MONTH</Ltr>{' '}
        به جدول می‌گویید دادهٔ قدیمی‌تر از هجده ماه خودکار حذف شود. با تاریخ فرضی{' '}
        <Ltr>2025-07-01</Ltr>، مرز انقضا <Ltr>2024-01-01</Ltr> است؛ پنج پارتیشن
        قدیمی‌تر از این مرز منقضی شده‌اند و پارتیشن <Ltr>2024-01</Ltr> هنوز داخل
        بازه است. این کار در حلقهٔ پس‌زمینه و هم‌گام با <Ltr>merge</Ltr> انجام
        می‌شود، نه در لحظهٔ ساعت.
      </>
    ),
    mode: 'ttl-grid',
  },
  {
    caption: (
      <>
        وقتی واحد پارتیشن با سیاست <Ltr>TTL</Ltr> هم‌راستا باشد، حذف عملاً حذف
        پارتیشن یا <Ltr>part</Ltr> تمام‌شده است: ارزان و بدون اسکن ردیف‌به‌ردیف.
        بعد از این پاس پس‌زمینه فقط پارتیشن <Ltr>2024-01</Ltr> می‌ماند. تیم بانک
        آرین <Ltr>TTL</Ltr> را برای همهٔ جدول‌های لاگ الزامی کرد و پایش «حجم دیسک
        بر حسب ماه» را به داشبورد افزود.
      </>
    ),
    mode: 'ttl-dropped',
  },
  {
    caption: (
      <>
        برای ستون‌ها هم می‌توانید <Ltr>TTL</Ltr> جدا تعریف کنید: مثلاً ستون جزئیات
        کامل تراکنش فقط سه ماه بماند و بعد به مقدار پیش‌فرض برگردد، در حالی که
        ردیف و ستون‌های سبک مثل مبلغ و تاریخ همچنان باقی می‌مانند. این کار حجم
        ستون‌های حجیم را کم می‌کند بدون اینکه تاریخچهٔ تراکنش را از دست بدهید.
      </>
    ),
    mode: 'column-ttl',
  },
  {
    caption: (
      <>
        در نقطهٔ مقابل، <Ltr>mutation</Ltr> است: تغییر دادهٔ موجود با{' '}
        <Ltr>ALTER TABLE ... DELETE</Ltr> یا <Ltr>UPDATE ... WHERE</Ltr>. مکانیزم
        آن این است که بخش‌های مربوط بازنویسی می‌شوند؛ حتی برای تغییر یک ردیف، کل{' '}
        <Ltr>part</Ltr>هایی که آن ردیف در آن‌هاست دوباره نوشته می‌شوند. روی جدول
        چندصد گیگابایتی با بخش‌های بزرگ، این یعنی ساعت‌ها کار دیسک و مصرف منابع.
      </>
    ),
    mode: 'mutation-rewrite',
  },
  {
    caption: (
      <>
        <Ltr>mutation</Ltr> یک کار پس‌زمینهٔ صف‌بندی‌شده است؛ نه یک دستور آنی. جدول{' '}
        <Ltr>system.mutations</Ltr> وضعیت پیشرفت، تعداد بخش‌های باقی‌مانده و خطای
        احتمالی را نشان می‌دهد. وقتی کسی از تیم یک <Ltr>mutation</Ltr> سنگین اجرا
        کرده و فراموش کرده، همین جدول است که شما را نجات می‌دهد.
      </>
    ),
    mode: 'mutation-queue',
  },
  {
    caption: (
      <>
        الگوی درست تغییر داده در <Ltr>ClickHouse</Ltr> «نسخهٔ جدید بنویس» است: به‌جای
        <Ltr>UPDATE</Ltr>، رویداد جدیدی با نسخهٔ بالاتر درج کنید و تمیزکاری را به{' '}
        <Ltr>ReplacingMergeTree</Ltr> بسپارید. اگر گزارش باید وضعیت لحظه‌ای را نشان
        دهد، این منطق را در لایهٔ کوئری یا یک جدول تجمیعی به‌روز نگه دارید، نه با
        <Ltr>UPDATE</Ltr> روی دادهٔ خام.
      </>
    ),
    mode: 'append-design',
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

const MONTHS = ['2023-08', '2023-09', '2023-10', '2023-11', '2023-12', '2024-01']

function monthMark(month: string, dropped: boolean): Mark {
  const expired = month !== '2024-01'
  if (dropped) return 'muted'
  return expired ? 'warn' : 'ok'
}

export function Clickhouse2TtlMutationExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا TTL ارزان است و mutation برای یک ردیف گران تمام می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="حذف خودکار پارتیشن‌های منقضی با TTL، TTL ستونی، بازنویسی کل partها در mutation، صف mutationها و الگوی درج نسخهٔ جدید"
      viewBox="0 0 680 370"
      minWidth={630}
      context={
        <span>
          TTL created_at + INTERVAL 18 MONTH · cutoff 2024-01-01 · partition
          monthly · ALTER TABLE ... DELETE/UPDATE
        </span>
      }
      footnote="TTL و mutation هر دو پس‌زمینه‌ای‌اند؛ زمان دقیق اجرا به merges و بار سرور بستگی دارد."
    >
      {snapshot.mode === 'ttl-grid' || snapshot.mode === 'ttl-dropped' ? (
        <>
          <Title>
            {snapshot.mode === 'ttl-grid'
              ? 'پارتیشن‌های ماهانه و مرز انقضای TTL'
              : 'بعد از پاس پس‌زمینه: فقط پارتیشن داخل TTL مانده است'}
          </Title>
          <line
            x1={30}
            y1={156}
            x2={650}
            y2={156}
            strokeWidth={1.2}
            strokeDasharray="5 4"
            className="stroke-slate-400 dark:stroke-slate-600"
          />
          <text
            x={500}
            y={146}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            cutoff = 2024-01-01
          </text>
          {MONTHS.map((month, index) => {
            const col = index % 3
            const row = Math.floor(index / 3)
            const x = 40 + col * 204
            const y = 62 + row * 106
            const dropped = snapshot.mode === 'ttl-dropped'
            const mark = monthMark(month, dropped)
            const expired = month !== '2024-01'
            return (
              <g key={month}>
                <rect
                  x={x}
                  y={y}
                  width={188}
                  height={80}
                  rx={9}
                  strokeWidth={1.4}
                  strokeDasharray={dropped && expired ? '6 4' : undefined}
                  className={boxClass(mark)}
                />
                <text
                  x={x + 94}
                  y={y + 28}
                  textAnchor="middle"
                  fontSize={10}
                  fontWeight={700}
                  className={
                    dropped && expired
                      ? 'fill-slate-400 font-mono dark:fill-slate-500'
                      : 'fill-slate-900 font-mono dark:fill-slate-100'
                  }
                >
                  {month}
                </text>
                <text
                  x={x + 94}
                  y={y + 52}
                  textAnchor="middle"
                  fontSize={8.5}
                  className={
                    expired
                      ? dropped
                        ? 'fill-slate-400 dark:fill-slate-500'
                        : 'fill-amber-700 dark:fill-amber-300'
                      : 'fill-emerald-700 dark:fill-emerald-300'
                  }
                >
                  {expired
                    ? dropped
                      ? 'DROPPED — خارج از TTL'
                      : 'منقضی — منتظر merge'
                    : 'داخل TTL — نگه داشته می‌شود'}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={294}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            {snapshot.mode === 'ttl-grid'
              ? 'حذف با merge جلو می‌رود؛ TTL وعدهٔ حذف آنی در همان ثانیه را نمی‌دهد.'
              : 'حذف پارتیشن‌های تمام‌شده، ارزان‌ترین شکل پاک‌سازی داده در ClickHouse است.'}
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            پارتیشن ماهانه + TTL ماهانه = هم‌راستایی مدیریت داده
          </text>
        </>
      ) : null}

      {snapshot.mode === 'column-ttl' ? (
        <>
          <Title>TTL ستونی: جزئیات کامل بعد از سه ماه به پیش‌فرض برمی‌گردد</Title>
          <rect
            x={30}
            y={54}
            width={620}
            height={112}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('idle')}
          />
          <text
            x={48}
            y={80}
            fontSize={9}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            قبل از سه ماه — ردیف کامل
          </text>
          <text
            x={48}
            y={108}
            fontSize={8.8}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            tx_id=9823411 · amount=125000 · details=&apos;transfer to account ...&apos;
          </text>
          <text
            x={48}
            y={136}
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            details String TTL created_at + INTERVAL 3 MONTH
          </text>

          <path
            d="M340 172 L340 198"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <rect
            x={30}
            y={204}
            width={620}
            height={110}
            rx={9}
            strokeWidth={1.5}
            className={boxClass('ok')}
          />
          <text
            x={48}
            y={230}
            fontSize={9}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            بعد از سه ماه — فقط ستون details خالی شده است
          </text>
          <text
            x={48}
            y={260}
            fontSize={8.8}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            tx_id=9823411 · amount=125000 · details=&apos;&apos;
          </text>
          <text
            x={48}
            y={290}
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ردیف و ستون‌های سبک باقی می‌مانند؛ فقط مقدار ستون سنگین صفر/خالی
            می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'mutation-rewrite' ? (
        <>
          <Title>mutation برای تغییر یک ردیف، کل partها را بازنویسی می‌کند</Title>
          <rect
            x={140}
            y={52}
            width={400}
            height={34}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={74}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ALTER TABLE tx DELETE WHERE tx_id = 9823411
          </text>
          {[0, 1, 2, 3].map((index) => {
            const x = 38 + index * 156
            return (
              <g key={index}>
                <rect
                  x={x}
                  y={108}
                  width={140}
                  height={76}
                  rx={8}
                  strokeWidth={1.3}
                  className={boxClass(index === 1 ? 'warn' : 'idle')}
                />
                <text
                  x={x + 70}
                  y={134}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  part_{index + 1}
                </text>
                <text
                  x={x + 70}
                  y={156}
                  textAnchor="middle"
                  fontSize={8.5}
                  className="fill-slate-600 font-mono dark:fill-slate-300"
                >
                  100 GB · 24M rows
                </text>
                <text
                  x={x + 70}
                  y={174}
                  textAnchor="middle"
                  fontSize={8}
                  className={
                    index === 1
                      ? 'fill-amber-700 dark:fill-amber-300'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }
                >
                  {index === 1 ? 'ردیف هدف اینجاست' : 'بازنویسی می‌شود'}
                </text>
              </g>
            )
          })}
          <path
            d="M340 194 L340 222"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <rect
            x={58}
            y={228}
            width={564}
            height={74}
            rx={9}
            strokeWidth={1.5}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={254}
            textAnchor="middle"
            fontSize={9.8}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            ۴ part جدید نوشته می‌شود · حدود 400 GB خواندن و نوشتن
          </text>
          <text
            x={340}
            y={282}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-700 dark:fill-slate-200"
          >
            نه یک ردیف کوچک: mutation ابزار نادر است، نه ابزار روزمره.
          </text>
          <text
            x={340}
            y={338}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر mutation باید ثبت و توجیه شود؛ فاصلهٔ کم بین mutationها علامت هشدار
            طراحی است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'mutation-queue' ? (
        <>
          <Title>system.mutations — کار بازنویسی در صف پس‌زمینه</Title>
          <rect
            x={30}
            y={58}
            width={620}
            height={40}
            rx={7}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          {['mutation_id', 'command', 'parts_to_do', 'is_done'].map((header, index) => (
            <text
              key={header}
              x={[50, 150, 390, 510][index]}
              y={83}
              fontSize={8.5}
              fontWeight={700}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              {header}
            </text>
          ))}
          <rect
            x={30}
            y={108}
            width={620}
            height={48}
            rx={7}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          {['mutation_42', 'DELETE WHERE tx_id = 9823411', '3', '0'].map((cell, index) => (
            <text
              key={index}
              x={[50, 150, 390, 510][index]}
              y={137}
              fontSize={8.4}
              className="fill-slate-800 font-mono dark:fill-slate-100"
            >
              {cell}
            </text>
          ))}
          <rect
            x={30}
            y={170}
            width={620}
            height={62}
            rx={8}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={48}
            y={196}
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            پیشرفت mutation_42: سه بخش از چهار بخش بازنویسی شده
          </text>
          <rect
            x={48}
            y={208}
            width={584}
            height={12}
            rx={4}
            className="fill-slate-200 dark:fill-slate-700"
          />
          <rect
            x={48}
            y={208}
            width={438}
            height={12}
            rx={4}
            className="fill-amber-500 dark:fill-amber-400"
          />
          <text
            x={340}
            y={270}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تا وقتی is_done برابر ۰ است، کار در جریان است؛ latest_fail_reason خطا را
            نشان می‌دهد.
          </text>
          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            mutationهای سنگین می‌توانند ساعت‌ها صف را مشغول کنند و بار دیسک بسازند.
          </text>
          <text
            x={340}
            y={338}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            پایش system.mutations عادت لازم عملیات است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'append-design' ? (
        <>
          <Title>به‌جای UPDATE، نسخهٔ تازه بنویس</Title>
          <rect
            x={32}
            y={62}
            width={286}
            height={158}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={175}
            y={88}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            INSERT نسخهٔ جدید
          </text>
          <text
            x={48}
            y={120}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            tx-100 · v1 · pending
          </text>
          <text
            x={48}
            y={146}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            tx-100 · v2 · approved  ← new
          </text>
          <text
            x={175}
            y={182}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ReplacingMergeTree در merge
          </text>
          <text
            x={175}
            y={202}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            نسخهٔ قدیمی را کنار می‌گذارد.
          </text>

          <rect
            x={362}
            y={62}
            width={286}
            height={158}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={505}
            y={88}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            UPDATE روی دادهٔ خام
          </text>
          <text
            x={378}
            y={120}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            ALTER TABLE tx UPDATE ...
          </text>
          <text
            x={378}
            y={146}
            fontSize={8.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            WHERE tx_id = 100
          </text>
          <text
            x={505}
            y={182}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            بازنویسی کل partها و صف سنگین
          </text>
          <text
            x={505}
            y={202}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-rose-700 dark:fill-rose-300"
          >
            عملیات استثنایی، نه روزمره
          </text>

          <text
            x={340}
            y={264}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اگر گزارش باید وضعیت لحظه‌ای را نشان دهد، این منطق را در لایهٔ کوئری یا
            جدول تجمیعی نگه دارید.
          </text>
          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            جریان append به merge اجازه می‌دهد کار را در پس‌زمینه و ارزان انجام دهد.
          </text>
          <text
            x={340}
            y={336}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            نتیجهٔ نهایی را در جدول پایه نگه دارید و نسخه‌های تکراری را از مسیر
            گزارش دور کنید.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
