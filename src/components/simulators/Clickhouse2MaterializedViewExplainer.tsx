import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'ready'
  | 'block-a'
  | 'block-b'
  | 'query-sum'
  | 'merge'
  | 'no-backfill'
  | 'no-recompute'
  | 'block-boundary'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        <Ltr>Materialized View</Ltr> در <Ltr>ClickHouse</Ltr> یک کوئری ذخیره‌شده نیست
        که هر بار موقع <Ltr>SELECT</Ltr> اجرا شود؛ یک تریگر روی درج است. اینجا
        جدول خام <Ltr>analytics.event_log</Ltr> خالی است، ویو{' '}
        <Ltr>event_by_minute_mv</Ltr> با <Ltr>TO</Ltr> به جدول مقصد وصل شده و جدول
        مقصد <Ltr>event_by_minute</Ltr> از نوع <Ltr>SummingMergeTree</Ltr> است. هر
        بلوک تازهٔ درج‌شده در مبدأ به کوئری ویو داده می‌شود.
      </>
    ),
    mode: 'ready',
  },
  {
    caption: (
      <>
        بلوک <Ltr>A</Ltr> با سه ردیف درج می‌شود: دو تراکنش کارت در دقیقهٔ{' '}
        <Ltr>10:42</Ltr> با مبلغ‌های ۱۲۰ و ۸۰، و یک تراکنش <Ltr>net</Ltr> با مبلغ
        ۴۰. ویو فقط همین بلوک را می‌بیند، بر اساس دقیقه و نوع گروه می‌زند و دو ردیف
        تجمیعی در جدول مقصد می‌نویسد: کارت با جمع ۲۰۰ و شمارش ۲، و <Ltr>net</Ltr>{' '}
        با جمع ۴۰ و شمارش ۱.
      </>
    ),
    mode: 'block-a',
  },
  {
    caption: (
      <>
        بلوک <Ltr>B</Ltr> با دو ردیف می‌رسد: کارت در <Ltr>10:42</Ltr> با مبلغ ۵۰ و
        کارت در <Ltr>10:43</Ltr> با مبلغ ۶۰. ویو دوباره فقط بلوک تازه را می‌بیند و
        آن را جدا جمع می‌زند؛ پس جدول مقصد حالا برای کلید <Ltr>10:42/card</Ltr> دو
        ردیف دارد. <Ltr>SummingMergeTree</Ltr> هنوز ادغام نکرده و هر دو ردیف دیده
        می‌شوند.
      </>
    ),
    mode: 'block-b',
  },
  {
    caption: (
      <>
        تا وقتی <Ltr>merge</Ltr> انجام نشود، جدول مقصد ممکن است برای یک کلید چند
        ردیف داشته باشد؛ پس کوئری گزارش باید همیشه با <Ltr>SUM</Ltr> و{' '}
        <Ltr>GROUP BY</Ltr> بنویسد. نتیجه همین حالا هم درست است:{' '}
        <Ltr>10:42/card</Ltr> برابر ۲۰۰+۵۰ یعنی ۲۵۰ با شمارش ۳،{' '}
        <Ltr>10:42/net</Ltr> برابر ۴۰ و <Ltr>10:43/card</Ltr> برابر ۶۰.
      </>
    ),
    mode: 'query-sum',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr> پس‌زمینه، <Ltr>SummingMergeTree</Ltr> ردیف‌های هم‌کلید
        را جمع می‌کند: دو ردیف <Ltr>10:42/card</Ltr> به یک ردیف با جمع ۲۵۰ و شمارش
        ۳ تبدیل می‌شوند. جدول مقصد حالا فقط سه ردیف دارد و همان جواب قبلی را
        می‌دهد. این تفاوت بین «نتیجهٔ درست قبل از merge» و «جدول کوچک بعد از merge»
        نکتهٔ اصلی کار با این موتور است.
      </>
    ),
    mode: 'merge',
  },
  {
    caption: (
      <>
        ویو فقط دادهٔ تازه را می‌بیند، نه دادهٔ موجود. اگر یک میلیون ردیف تاریخی از
        قبل در جدول مبدأ باشد و بعد ویو ساخته شود، هیچ‌کدام از آن ردیف‌ها پردازش
        نمی‌شوند و جدول مقصد خالی می‌ماند؛ فقط درج‌های بعد از ساخت ویو مسیر ویو را
        طی می‌کنند. برای گذشته باید یک بار به‌صورت جداگانه پر کرد.
      </>
    ),
    mode: 'no-backfill',
  },
  {
    caption: (
      <>
        اگر ردیفی در جدول مبدأ بعداً عوض یا حذف شود، ویو خودش بازمحاسبه نمی‌شود؛
        چون ویو روی درج فعال است، نه روی <Ltr>mutation</Ltr> یا <Ltr>merge</Ltr>{' '}
        مبدأ. حذف یک ردیف از جدول خام، ردیف تجمیعی جدول مقصد را کم نمی‌کند. اصلاح
        دیررس باید از تاریخچه و بازسازی محدودهٔ متأثر (روز/شعبهٔ قدیم و جدید) اعمال
        شود، نه با انتظار از ویو.
      </>
    ),
    mode: 'no-recompute',
  },
  {
    caption: (
      <>
        مرز ویو، مرز بلوک درج است، نه یک بازهٔ زمانی ثابت. اگر یک بلوک شامل هر دو
        دقیقهٔ <Ltr>10:42</Ltr> و <Ltr>10:43</Ltr> باشد، چون کلید گروه‌بندی شامل
        دقیقه است، خروجی ویو دو ردیف جدا می‌سازد و مرز دقیقه‌ها حفظ می‌شود. اگر
        دقیقه را از <Ltr>GROUP BY</Ltr> حذف می‌کردید، همین بلوک هر دو دقیقه را با
        هم جمع می‌زد و مرز از بین می‌رفت.
      </>
    ),
    mode: 'block-boundary',
  },
  {
    caption: (
      <>
        قاعدهٔ طراحی: ویو روی بلوک تازهٔ درج کار می‌کند و در مسیر درج مشترک است؛
        کندی یا خطای آن می‌تواند درج را کند یا ناموفق کند. جدول مقصد را جمع‌پذیر
        انتخاب کنید، اما انتظار نداشته باشید تکرار بین <Ltr>INSERT</Ltr>های جدا یا
        اصلاح گذشته را خودکار حل کند. برای گزارش آخرین وضعیت معتبر، تاریخچه، نسخهٔ
        قطعی و بازسازی محدودهٔ متأثر لازم است.
      </>
    ),
    mode: 'rule',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={28}
      y={32}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

interface SourceRow {
  id: string
  minute: string
  type: string
  amount: string
  mark?: Mark
}

interface TargetRow {
  minute: string
  type: string
  sum: string
  count: string
  mark?: Mark
}

function SourceTable({
  title,
  rows,
  top = 52,
}: {
  title: string
  rows: SourceRow[]
  top?: number
}) {
  const x = 18
  const width = 214
  const rowHeight = 28
  return (
    <>
      <text
        x={x + width / 2}
        y={top - 8}
        textAnchor="middle"
        fontSize={8.8}
        fontWeight={700}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        {title}
      </text>
      <rect
        x={x}
        y={top}
        width={width}
        height={rowHeight}
        rx={5}
        strokeWidth={1.1}
        className={boxClass('idle')}
      />
      {['id', 'min', 'type', 'amount'].map((header, index) => (
        <text
          key={header}
          x={x + [30, 78, 126, 178][index]}
          y={top + 18}
          textAnchor="middle"
          fontSize={7.5}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = top + rowHeight + 5 + index * (rowHeight + 4)
        return (
          <g key={`${row.id}-${index}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={rowHeight}
              rx={5}
              strokeWidth={1.1}
              className={boxClass(row.mark ?? 'idle')}
            />
            {[row.id, row.minute, row.type, row.amount].map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={x + [30, 78, 126, 178][cellIndex]}
                y={y + 18}
                textAnchor="middle"
                fontSize={7.6}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {cell}
              </text>
            ))}
          </g>
        )
      })}
    </>
  )
}

function TargetTable({
  title,
  rows,
  top = 52,
}: {
  title: string
  rows: TargetRow[]
  top?: number
}) {
  const x = 452
  const width = 210
  const rowHeight = 28
  return (
    <>
      <text
        x={x + width / 2}
        y={top - 8}
        textAnchor="middle"
        fontSize={8.8}
        fontWeight={700}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        {title}
      </text>
      <rect
        x={x}
        y={top}
        width={width}
        height={rowHeight}
        rx={5}
        strokeWidth={1.1}
        className={boxClass('idle')}
      />
      {['min', 'type', 'sum', 'cnt'].map((header, index) => (
        <text
          key={header}
          x={x + [38, 88, 144, 188][index]}
          y={top + 18}
          textAnchor="middle"
          fontSize={7.5}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = top + rowHeight + 5 + index * (rowHeight + 4)
        return (
          <rect
            key={`${row.minute}-${row.type}-${row.sum}-${index}`}
            x={x}
            y={y}
            width={width}
            height={rowHeight}
            rx={5}
            strokeWidth={1.1}
            className={boxClass(row.mark ?? 'idle')}
          />
        )
      })}
      {rows.map((row, index) => {
        const y = top + rowHeight + 5 + index * (rowHeight + 4)
        return [row.minute, row.type, row.sum, row.count].map((cell, cellIndex) => (
          <text
            key={`${index}-${cellIndex}`}
            x={x + [38, 88, 144, 188][cellIndex]}
            y={y + 18}
            textAnchor="middle"
            fontSize={7.6}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            {cell}
          </text>
        ))
      })}
    </>
  )
}

function FlowArrows({ active }: { active: boolean }) {
  return (
    <>
      <path
        d={`M232 112 L246 112`}
        fill="none"
        strokeWidth={1.8}
        strokeDasharray={active ? undefined : '4 3'}
        className={edgeClass(active)}
      />
      <polygon
        points="246,107 254,112 246,117"
        className={active ? 'fill-primary-500 dark:fill-primary-400' : 'fill-slate-300'}
      />
      <path
        d={`M426 112 L446 112`}
        fill="none"
        strokeWidth={1.8}
        strokeDasharray={active ? undefined : '4 3'}
        className={edgeClass(active)}
      />
      <polygon
        points="446,107 454,112 446,117"
        className={active ? 'fill-primary-500 dark:fill-primary-400' : 'fill-slate-300'}
      />
    </>
  )
}

function MvBox({ query, mark = 'active' }: { query: string; mark?: Mark }) {
  return (
    <>
      <rect
        x={254}
        y={76}
        width={172}
        height={88}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={340}
        y={98}
        textAnchor="middle"
        fontSize={8.6}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        event_by_minute_mv
      </text>
      <text
        x={340}
        y={118}
        textAnchor="middle"
        fontSize={7.8}
        className="fill-slate-700 font-mono dark:fill-slate-300"
      >
        {query}
      </text>
      <text
        x={340}
        y={138}
        textAnchor="middle"
        fontSize={7.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        روی هر بلوک INSERT اجرا می‌شود
      </text>
      <text
        x={340}
        y={152}
        textAnchor="middle"
        fontSize={7.4}
        className="fill-slate-500 dark:fill-slate-400"
      >
        TO event_by_minute
      </text>
    </>
  )
}

export function Clickhouse2MaterializedViewExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="Materialized View روی درج چه می‌بیند و نتیجه را کجا می‌نویسد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جریان داده از جدول تراکنش خام به Materialized View و جدول تجمیعی SummingMergeTree"
      viewBox="0 0 680 390"
      minWidth={630}
      context={
        <span>
          analytics.event_log → event_by_minute_mv (TO event_by_minute) → SummingMergeTree ·
          GROUP BY minute, branch, tx_type
        </span>
      }
      footnote="ویو روی هر بلوک درج‌شده اجرا می‌شود؛ ادغام ردیف‌های هم‌کلید در جدول مقصد کار merge پس‌زمینه است."
    >
      {snapshot.mode === 'ready' ? (
        <>
          <Title>ویو آماده است؛ منتظر اولین INSERT</Title>
          <SourceTable title="analytics.event_log" rows={[]} />
          <TargetTable title="event_by_minute" rows={[]} />
          <MvBox query="GROUP BY minute, type" />
          <FlowArrows active={false} />
          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            جدول مبدأ خالی است و ویو فقط منتظر بلوک‌های تازهٔ درج است.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-500 dark:fill-slate-400"
          >
            برخلاف PostgreSQL، این ویو کوئری ذخیره‌شده برای SELECT نیست.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'block-a' ? (
        <>
          <Title>اولین INSERT: بلوک A وارد می‌شود</Title>
          <SourceTable
            title="analytics.event_log"
            rows={[
              { id: 't1', minute: '10:42', type: 'card', amount: '120', mark: 'active' },
              { id: 't2', minute: '10:42', type: 'card', amount: '80', mark: 'active' },
              { id: 't3', minute: '10:42', type: 'net', amount: '40', mark: 'active' },
            ]}
          />
          <MvBox query="GROUP BY minute, type" />
          <FlowArrows active />
          <TargetTable
            title="event_by_minute"
            rows={[
              { minute: '10:42', type: 'card', sum: '200', count: '2', mark: 'ok' },
              { minute: '10:42', type: 'net', sum: '40', count: '1', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ویو سه ردیف خام بلوک A را به دو ردیف تجمیعی تبدیل کرد.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-500 dark:fill-slate-400"
          >
            خروجی ویو در جدول مقصد نوشته می‌شود، نه در جدول مبدأ.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'block-b' ? (
        <>
          <Title>دومین INSERT: بلوک B جدا پردازش می‌شود</Title>
          <SourceTable
            title="analytics.event_log"
            rows={[
              { id: 't1', minute: '10:42', type: 'card', amount: '120', mark: 'muted' },
              { id: 't2', minute: '10:42', type: 'card', amount: '80', mark: 'muted' },
              { id: 't3', minute: '10:42', type: 'net', amount: '40', mark: 'muted' },
              { id: 't4', minute: '10:42', type: 'card', amount: '50', mark: 'active' },
              { id: 't5', minute: '10:43', type: 'card', amount: '60', mark: 'active' },
            ]}
          />
          <MvBox query="فقط بلوک B" />
          <FlowArrows active />
          <TargetTable
            title="event_by_minute"
            rows={[
              { minute: '10:42', type: 'card', sum: '200', count: '2', mark: 'idle' },
              { minute: '10:42', type: 'net', sum: '40', count: '1', mark: 'idle' },
              { minute: '10:42', type: 'card', sum: '50', count: '1', mark: 'warn' },
              { minute: '10:43', type: 'card', sum: '60', count: '1', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={316}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ویو بلوک A را دوباره نمی‌بیند؛ برای 10:42/card حالا دو ردیف داریم.
          </text>
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            این دوگانگی تا merge طبیعی است و کوئری باید جمع بزند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'query-sum' ? (
        <>
          <Title>نمایش نتیجه با SUM و GROUP BY</Title>
          <TargetTable
            title="event_by_minute (قبل از merge)"
            rows={[
              { minute: '10:42', type: 'card', sum: '200', count: '2', mark: 'warn' },
              { minute: '10:42', type: 'net', sum: '40', count: '1', mark: 'idle' },
              { minute: '10:42', type: 'card', sum: '50', count: '1', mark: 'warn' },
              { minute: '10:43', type: 'card', sum: '60', count: '1', mark: 'ok' },
            ]}
          />
          <rect
            x={24}
            y={62}
            width={386}
            height={152}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={42}
            y={86}
            fontSize={8.5}
            fontWeight={700}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            SELECT minute, type, sum(amount_sum), sum(tx_count)
          </text>
          <text
            x={42}
            y={104}
            fontSize={8.5}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            FROM analytics.event_by_minute
          </text>
          <text
            x={42}
            y={122}
            fontSize={8.5}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            GROUP BY minute, type ORDER BY minute, type
          </text>
          {[
            ['10:42', 'card', '250', '3'],
            ['10:42', 'net', '40', '1'],
            ['10:43', 'card', '60', '1'],
          ].map(([minute, type, sum, count], index) => (
            <g key={minute + type}>
              <rect
                x={42}
                y={138 + index * 24}
                width={350}
                height={20}
                rx={4}
                strokeWidth={1}
                className={boxClass(index === 0 ? 'ok' : 'idle')}
              />
              <text
                x={214}
                y={152 + index * 24}
                textAnchor="middle"
                fontSize={8}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {`${minute}  ${type}  →  sum=${sum}  count=${count}`}
              </text>
            </g>
          ))}
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            برای همین رویدادهای فرضی، چون کوئری ردیف‌های هم‌کلید را جمع می‌زند.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            اگر رویداد تکراری یا اصلاحی برسد، این جمع خام دیگر جواب درست نمی‌دهد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merge' ? (
        <>
          <Title>بعد از merge: SummingMergeTree کلیدها را جمع کرد</Title>
          <SourceTable
            title="analytics.event_log"
            rows={[
              { id: 't1', minute: '10:42', type: 'card', amount: '120', mark: 'muted' },
              { id: 't2', minute: '10:42', type: 'card', amount: '80', mark: 'muted' },
              { id: 't3', minute: '10:42', type: 'net', amount: '40', mark: 'muted' },
              { id: 't4', minute: '10:42', type: 'card', amount: '50', mark: 'muted' },
              { id: 't5', minute: '10:43', type: 'card', amount: '60', mark: 'muted' },
            ]}
          />
          <MvBox query="دیگر اجرایی ندارد" mark="idle" />
          <FlowArrows active={false} />
          <TargetTable
            title="event_by_minute (بعد از merge)"
            rows={[
              { minute: '10:42', type: 'card', sum: '250', count: '3', mark: 'ok' },
              { minute: '10:42', type: 'net', sum: '40', count: '1', mark: 'ok' },
              { minute: '10:43', type: 'card', sum: '60', count: '1', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            200+50=250 و 2+1=3: ردیف‌های هم‌کلید در merge جمع شدند.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            merge در پس‌زمینه رخ می‌دهد؛ کوئری هرگز به زمان آن وابسته نباشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'no-backfill' ? (
        <>
          <Title>ویو گذشته را نمی‌بیند</Title>
          <SourceTable
            title="analytics.event_log (۱٬۰۰۰٬۰۰۰ ردیف تاریخی)"
            rows={[
              { id: 'old-1', minute: '10:40', type: 'card', amount: '90', mark: 'muted' },
              { id: 'old-2', minute: '10:41', type: 'net', amount: '70', mark: 'muted' },
              { id: 'new-1', minute: '10:42', type: 'card', amount: '120', mark: 'active' },
            ]}
          />
          <MvBox query="فقط درج‌های بعد از ساخت" mark="warn" />
          <FlowArrows active={false} />
          <TargetTable
            title="event_by_minute"
            rows={[
              { minute: '10:42', type: 'card', sum: '120', count: '1', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ردیف‌های قدیمی با خط‌چین نشان داده شده‌اند: ویو آن‌ها را پردازش نمی‌کند.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-amber-700 dark:fill-amber-300"
          >
            برای گذشته باید backfill جداگانه اجرا شود یا ویو قبل از بارگذاری ساخته شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'no-recompute' ? (
        <>
          <Title>حذف یا تغییر در مبدأ، ویو را بازمحاسبه نمی‌کند</Title>
          <SourceTable
            title="analytics.event_log (بعد از حذف t2)"
            rows={[
              { id: 't1', minute: '10:42', type: 'card', amount: '120', mark: 'idle' },
              { id: 't3', minute: '10:42', type: 'net', amount: '40', mark: 'idle' },
              { id: 't4', minute: '10:42', type: 'card', amount: '50', mark: 'idle' },
            ]}
          />
          <MvBox query="تریگر فقط روی INSERT" mark="bad" />
          <FlowArrows active={false} />
          <TargetTable
            title="event_by_minute (بدون تغییر)"
            rows={[
              { minute: '10:42', type: 'card', sum: '250', count: '3', mark: 'bad' },
              { minute: '10:42', type: 'net', sum: '40', count: '1', mark: 'idle' },
            ]}
          />
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ردیف t2 با مبلغ ۸۰ از مبدأ حذف شد، اما جمع کارت هنوز ۲۵۰ و شمارش ۳ است.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-rose-700 dark:fill-rose-300"
          >
            Materialized View دادهٔ خام را تکثیر می‌کند، نه اینکه وضعیت را هم‌گام نگه دارد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'block-boundary' ? (
        <>
          <Title>مرز ویو، مرز بلوک درج است</Title>
          <SourceTable
            title="یک INSERT شامل دو دقیقه"
            rows={[
              { id: 't6', minute: '10:42', type: 'card', amount: '70', mark: 'active' },
              { id: 't7', minute: '10:43', type: 'card', amount: '30', mark: 'active' },
            ]}
          />
          <MvBox query="GROUP BY minute, type" />
          <FlowArrows active />
          <TargetTable
            title="خروجی ویو"
            rows={[
              { minute: '10:42', type: 'card', sum: '70', count: '1', mark: 'ok' },
              { minute: '10:43', type: 'card', sum: '30', count: '1', mark: 'ok' },
            ]}
          />
          <rect
            x={70}
            y={286}
            width={540}
            height={64}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={312}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-700 dark:fill-slate-200"
          >
            چون minute در کلید گروه‌بندی است، دو دقیقه با هم قاطی نمی‌شوند.
          </text>
          <text
            x={340}
            y={334}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اگر minute را از GROUP BY حذف می‌کردید، خروجی یک ردیف ۱۰۰ می‌شد و مرزها از بین می‌رفت.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>قاعده‌های طراحی Materialized View</Title>
          {[
            ['۱', 'ویو روی بلوک تازه اجرا می‌شود و در مسیر درج مشترک است.', 'ok'],
            ['۲', 'کندی یا خطای ویو/مقصد می‌تواند درج را کند یا ناموفق کند.', 'warn'],
            ['۳', 'جدول مقصد را جمع‌پذیر بسازید، اما انتظار حذف تکرار نداشته باشید.', 'ok'],
            ['۴', 'گذشته را جداگانه backfill کنید؛ ویو فقط دادهٔ تازه را می‌بیند.', 'warn'],
            ['۵', 'برای آخرین وضعیت معتبر: تاریخچه، نسخهٔ قطعی و بازسازی لازم است.', 'active'],
          ].map(([number, text, mark], index) => {
            const y = 46 + index * 56
            return (
              <g key={number}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={46}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(mark as Mark)}
                />
                <text
                  x={54}
                  y={y + 28}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={700}
                  className="fill-primary-700 font-mono dark:fill-primary-300"
                >
                  {number}
                </text>
                <text
                  x={80}
                  y={y + 28}
                  fontSize={8.4}
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  {text}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={368}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ویو یک تریگر در زمان درج است، نه یک کوئری کش‌شده یا تضمین رفع تکرار.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
