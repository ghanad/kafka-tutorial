import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'setup'
  | 'update'
  | 'delete'
  | 'history'
  | 'latest-state'
  | 'conflict'
  | 'report'
  | 'watermark-contrast'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        در <Ltr>PostgreSQL</Ltr> بانک آرین، جدول <Ltr>core.tx</Ltr> یک ردیف با
        شناسهٔ <Ltr>9823411</Ltr>، نسخهٔ <Ltr>6</Ltr> و وضعیت <Ltr>pending</Ltr>{' '}
        دارد. برای <Ltr>CDC</Ltr>، پایگاه با <Ltr>wal_level = logical</Ltr> بالا
        آمده و <Ltr>Debezium</Ltr> با یک replication slot وصل است. اسنپ‌شات اولیه
        این ردیف را با <Ltr>op = r</Ltr> و <Ltr>lsn = 24018400</Ltr> به تاپیک
        فرستاده و ویو آن را به‌صورت ردیف تازه در تاریخچهٔ{' '}
        <Ltr>analytics.tx_events</Ltr> نوشته است.
      </>
    ),
    mode: 'setup',
  },
  {
    caption: (
      <>
        برنامه وضعیت تراکنش را در <Ltr>PostgreSQL</Ltr> به <Ltr>success</Ltr> و
        نسخهٔ <Ltr>7</Ltr> تغییر می‌دهد. تراکنش در <Ltr>WAL</Ltr> با{' '}
        <Ltr>op = u</Ltr> و <Ltr>lsn = 24018592</Ltr> ثبت می‌شود؛{' '}
        <Ltr>Debezium</Ltr> آن را از لاگ منطقی می‌خواند و با تصویر قبل و بعد به
        تاپیک <Ltr>pg.core.tx</Ltr> می‌فرستد. ویو ردیف تازه‌ای با همان{' '}
        <Ltr>tx_id</Ltr> و <Ltr>revision = 7</Ltr> به تاریخچه اضافه می‌کند؛ ردیف
        نسخهٔ ۶ هم می‌ماند.
      </>
    ),
    mode: 'update',
  },
  {
    caption: (
      <>
        حالا ردیف در <Ltr>PostgreSQL</Ltr> حذف می‌شود. در <Ltr>WAL</Ltr> رویداد{' '}
        <Ltr>op = d</Ltr> با تصویر قبل و <Ltr>lsn = 24018710</Ltr> ثبت می‌شود؛
        چون خود ردیف دیگر در جدول نیست، تنها راه دیدن این حذف همین لاگ است. در
        قرارداد این سناریو فرض می‌کنیم هسته برای حذف هم نسخهٔ تازه (<Ltr>8</Ltr>)
        و وضعیت <Ltr>deleted</Ltr> تعیین می‌کند؛ ویو این رویداد را به تاریخچه
        اضافه می‌کند. اگر هسته فقط <Ltr>DELETE</Ltr> فیزیکی بزند و نسخهٔ تازه‌ای
        نداشته باشد، این قاعده باید جداگانه تعریف شود.
      </>
    ),
    mode: 'delete',
  },
  {
    caption: (
      <>
        تاریخچهٔ <Ltr>tx_events</Ltr> حالا سه ردیف از یک تراکنش دارد: نسخه‌های ۶،
        ۷ و ۸. این تاریخچه برای حسابرسی و بازپخش لازم است، اما جمع ساده روی آن
        گزارش درست نمی‌دهد؛ چون نسخه‌های قدیمی و در صورت بازخوانی، ردیف‌های تکراری
        هم در آن هستند. گزارش باید از «آخرین وضعیت معتبر هر <Ltr>tx_id</Ltr>»
        ساخته شود.
      </>
    ),
    mode: 'history',
  },
  {
    caption: (
      <>
        بازسازی کنترل‌شده از تاریخچه، برای هر <Ltr>tx_id</Ltr> ردیف با بیشترین{' '}
        <Ltr>revision</Ltr> را انتخاب می‌کند: اینجا نسخهٔ ۸ با وضعیت{' '}
        <Ltr>deleted</Ltr>. نتیجه در جدول وضعیت <Ltr>tx_state</Ltr> می‌نشیند و
        گزارش موفق آن را کنار می‌گذارد. این انتخاب به <Ltr>merge</Ltr>{' '}
        پس‌زمینه یا <Ltr>FINAL</Ltr> وابسته نیست.
      </>
    ),
    mode: 'latest-state',
  },
  {
    caption: (
      <>
        اگر دو رویداد با یک <Ltr>tx_id</Ltr> و یک <Ltr>revision</Ltr> ولی محتوای
        متفاوت برسند، این «تعارض» است. نباید یکی را خودسرانه برنده کرد؛ باید
        قرنطینه و هشدار داد و نسخهٔ درست را از منبع گرفت. تکرار همان{' '}
        <Ltr>tx_id</Ltr>، <Ltr>revision</Ltr> و محتوا بی‌اثر است.
      </>
    ),
    mode: 'conflict',
  },
  {
    caption: (
      <>
        گزارش موفق از <Ltr>tx_state</Ltr> با شرط <Ltr>status = 'success'</Ltr> و
        مرز روز کاری در <Ltr>Asia/Tehran</Ltr> خوانده می‌شود. اگر بعداً نسخهٔ
        قدیمی‌تر دیر برسد یا فایل تسویه بازپخش شود، فقط به تاریخچه اضافه می‌شود و
        چون نسخهٔ بالاتر غالب است، نتیجهٔ نهایی عوض نمی‌شود.
      </>
    ),
    mode: 'report',
  },
  {
    caption: (
      <>
        مقایسه با استخراج دوره‌ای: اگر مسیر ما فقط کوئری{' '}
        <Ltr>WHERE updated_at &gt; last_run</Ltr> از <Ltr>PostgreSQL</Ltr> بود، حذف
        ردیف هرگز دیده نمی‌شد؛ چون ردیفی که حذف شده دیگر در جدول نیست تا خوانده
        شود. رونوشت قدیمی در <Ltr>ClickHouse</Ltr> برای همیشه زنده می‌ماند. علاوه
        بر این، چنین کوئری‌هایی به پایگاه تراکنشی بار می‌آورند و ترتیب آپدیت‌های
        هم‌زمان را هم تضمین نمی‌کنند.
      </>
    ),
    mode: 'watermark-contrast',
  },
  {
    caption: (
      <>
        سه تصمیم عملی بانک آرین: هویت کسب‌وکار (<Ltr>tx_id</Ltr> و{' '}
        <Ltr>revision</Ltr>) از هستهٔ منبع بیاید نه از زمان دریافت؛ تاریخچهٔ
        append-only کامل نگه داشته شود و جدول‌های گزارش کنترل‌شده از آن بازسازی
        شوند؛ و سیاست حذف و وضعیت صریحاً در قرارداد و لایهٔ گزارش اعمال شود.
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

interface PgRow {
  id: string
  status: string
  rev: string
  mark?: Mark
}

function PgTable({ rows }: { rows: PgRow[] }) {
  const x = 18
  const width = 188
  const top = 58
  const rowHeight = 28
  return (
    <>
      <text
        x={x + width / 2}
        y={top - 10}
        textAnchor="middle"
        fontSize={8.6}
        fontWeight={700}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        PostgreSQL · core.tx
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
      {['tx_id', 'status', 'rev'].map((header, index) => (
        <text
          key={header}
          x={x + [46, 116, 170][index]}
          y={top + 18}
          textAnchor="middle"
          fontSize={7.2}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = top + rowHeight + 6 + index * (rowHeight + 6)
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
            {[row.id, row.status, row.rev].map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={x + [46, 116, 170][cellIndex]}
                y={y + 18}
                textAnchor="middle"
                fontSize={7.2}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {cell}
              </text>
            ))}
          </g>
        )
      })}
      {rows.length === 0 ? (
        <text
          x={x + width / 2}
          y={top + rowHeight + 24}
          textAnchor="middle"
          fontSize={7.8}
          className="fill-slate-400 dark:fill-slate-500"
        >
          (ردیف حذف شده است)
        </text>
      ) : null}
    </>
  )
}

interface EventRow {
  id: string
  rev: string
  status: string
  mark?: Mark
}

function EventTable({
  title,
  rows,
  x = 250,
  width = 412,
}: {
  title: string
  rows: EventRow[]
  x?: number
  width?: number
}) {
  const top = 58
  const rowHeight = 28
  return (
    <>
      <text
        x={x + width / 2}
        y={top - 10}
        textAnchor="middle"
        fontSize={8.6}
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
      {['tx_id', 'revision', 'status', 'source'].map((header, index) => (
        <text
          key={header}
          x={x + [58, 150, 246, 352][index]}
          y={top + 18}
          textAnchor="middle"
          fontSize={7.2}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = top + rowHeight + 6 + index * (rowHeight + 6)
        return (
          <g key={`${row.id}-${row.rev}-${index}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={rowHeight}
              rx={5}
              strokeWidth={1.1}
              className={boxClass(row.mark ?? 'idle')}
            />
            {[row.id, row.rev, row.status, 'cdc'].map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={x + [58, 150, 246, 352][cellIndex]}
                y={y + 18}
                textAnchor="middle"
                fontSize={7.2}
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

function CdcBox({
  lines,
  mark = 'active',
}: {
  lines: [string, string][]
  mark?: Mark
}) {
  return (
    <>
      <rect
        x={230}
        y={58}
        width={204}
        height={150}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={332}
        y={80}
        textAnchor="middle"
        fontSize={8.7}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        Debezium → Kafka
      </text>
      <text
        x={332}
        y={96}
        textAnchor="middle"
        fontSize={7.4}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        pg.core.tx
      </text>
      {lines.map(([label, value], index) => (
        <text
          key={label}
          x={244}
          y={120 + index * 18}
          fontSize={7.5}
          className="fill-slate-800 font-mono dark:fill-slate-100"
        >
          {`${label}: ${value}`}
        </text>
      ))}
    </>
  )
}

function FlowArrow({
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
    <>
      <path
        d={`M${fromX} ${y} L${toX} ${y}`}
        fill="none"
        strokeWidth={active ? 1.9 : 1.2}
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
    </>
  )
}

export function Clickhouse2CdcPostgresExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="CDC چطور تغییرات PostgreSQL را کامل و مرتب به تاریخچهٔ ClickHouse می‌رساند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جریان CDC از PostgreSQL به Debezium، Kafka و تاریخچهٔ tx_events و بازسازی کنترل‌شدهٔ tx_state"
      viewBox="0 0 680 390"
      minWidth={630}
      context={
        <span>
          PostgreSQL WAL (logical) → Debezium → topic pg.core.tx → Kafka table
          → MV append → tx_events → controlled rebuild → tx_state
        </span>
      }
      footnote="lsn ترتیب تغییرات در لاگ تراکنش PostgreSQL است؛ نسخهٔ کسب‌وکار (revision) باید از هستهٔ منبع بیاید و تاریخچه منبع بازسازی کنترل‌شده است."
    >
      {snapshot.mode === 'setup' ? (
        <>
          <Title>نقطهٔ شروع: یک ردیف در PostgreSQL و اسنپ‌شات اولیه</Title>
          <PgTable rows={[{ id: '9823411', status: 'pending', rev: '6', mark: 'active' }]} />
          <CdcBox
            lines={[
              ['replication', 'logical · slot active'],
              ['snapshot', 'op = r · tx 9823411'],
              ['lsn', '24018400'],
            ]}
            mark="warn"
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <EventTable
            title="tx_events · append-only"
            rows={[
              { id: '9823411', rev: '6', status: 'pending', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={294}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اسنپ‌شات اولیه، وضعیت فعلی جدول را به تاپیک می‌فرستد و از آن به بعد نوبت جریان WAL است.
          </text>
          <text
            x={340}
            y={322}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            شرط لازم: wal_level = logical، replication slot و دسترسی replication برای Debezium.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'update' ? (
        <>
          <Title>UPDATE در PostgreSQL: رویداد op = u با lsn تازه</Title>
          <PgTable rows={[{ id: '9823411', status: 'success', rev: '7', mark: 'active' }]} />
          <CdcBox
            lines={[
              ['op', 'u (update)'],
              ['lsn', '24018592'],
              ['before', 'pending · rev 6'],
              ['after', 'success · rev 7'],
              ['tx_id', '9823411'],
            ]}
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <EventTable
            title="tx_events · دو نسخه از یک شناسه"
            rows={[
              { id: '9823411', rev: '6', status: 'pending', mark: 'idle' },
              { id: '9823411', rev: '7', status: 'success', mark: 'ok' },
            ]}
          />
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            Debezium تغییر را از لاگ منطقی می‌خواند و ویو آن را به تاریخچه اضافه می‌کند.
          </text>
          <text
            x={340}
            y={342}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            این مسیر به جدول تراکنشی کوئری‌زنی سنگین اضافه نمی‌کند؛ لاگ را می‌خواند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'delete' ? (
        <>
          <Title>DELETE در PostgreSQL: تنها در WAL دیده می‌شود</Title>
          <PgTable rows={[]} />
          <CdcBox
            lines={[
              ['op', 'd (delete)'],
              ['lsn', '24018710'],
              ['before', 'tx_id = 9823411'],
              ['revision', '8 (قرارداد سناریو)'],
            ]}
            mark="warn"
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <EventTable
            title="tx_events · سه نسخه"
            rows={[
              { id: '9823411', rev: '6', status: 'pending', mark: 'idle' },
              { id: '9823411', rev: '7', status: 'success', mark: 'idle' },
              { id: '9823411', rev: '8', status: 'deleted', mark: 'warn' },
            ]}
          />
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            حذف به‌صورت رویداد وضعیت وارد تاریخچه می‌شود؛ حذف فیزیکی در MergeTree معنا ندارد.
          </text>
          <text
            x={340}
            y={342}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-rose-700 dark:fill-rose-300"
          >
            استخراج دوره‌ای با updated_at این رویداد را هرگز نمی‌دید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'history' ? (
        <>
          <Title>تاریخچهٔ کامل: منبع حسابرسی و بازپخش</Title>
          <EventTable
            title="tx_events · همهٔ رویدادها می‌مانند"
            rows={[
              { id: '9823411', rev: '6', status: 'pending', mark: 'idle' },
              { id: '9823411', rev: '7', status: 'success', mark: 'idle' },
              { id: '9823411', rev: '8', status: 'deleted', mark: 'warn' },
            ]}
          />
          <rect
            x={24}
            y={200}
            width={632}
            height={76}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={228}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-rose-800 dark:fill-rose-200"
          >
            جمع ساده روی تاریخچه: ۳ ردیف، ۱۲۵۰۰۰ + ۱۲۵۰۰۰ + ۰
          </text>
          <text
            x={340}
            y={252}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تاریخچه برای حسابرسی و بازپخش است، نه جدول گزارش؛ نسخه‌های قدیمی و تکراری‌ها در آن می‌مانند.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            گزارش باید از «آخرین وضعیت معتبر هر tx_id» ساخته شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'latest-state' ? (
        <>
          <Title>بازسازی کنترل‌شده: آخرین نسخهٔ معتبر هر tx_id</Title>
          <EventTable
            title="ورودی: tx_events"
            rows={[
              { id: '9823411', rev: '6', status: 'pending', mark: 'muted' },
              { id: '9823411', rev: '7', status: 'success', mark: 'muted' },
              { id: '9823411', rev: '8', status: 'deleted', mark: 'ok' },
            ]}
          />
          <rect
            x={24}
            y={200}
            width={632}
            height={92}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={230}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            tx_state: tx_id 9823411 · revision 8 · status deleted
          </text>
          <text
            x={340}
            y={256}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            انتخاب بر اساس بیشترین revision، نه زمان دریافت و نه merge پس‌زمینه.
          </text>
          <text
            x={340}
            y={278}
            textAnchor="middle"
            fontSize={8.1}
            className="fill-slate-500 dark:fill-slate-400"
          >
            نسخه‌های مساوی با محتوای متفاوت، تعارض‌اند و قرنطینه می‌شوند.
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اگر اصلاح روز یا شعبه را عوض کند، بازسازی هم بازهٔ قدیم و هم بازهٔ جدید را می‌گیرد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'conflict' ? (
        <>
          <Title>تعارض: همان tx_id و همان revision، محتوای متفاوت</Title>
          <EventTable
            title="tx_events · دو ردیف متعارض"
            rows={[
              { id: '9823411', rev: '7', status: 'success', mark: 'warn' },
              { id: '9823411', rev: '7', status: 'failed', mark: 'bad' },
            ]}
          />
          <rect
            x={60}
            y={200}
            width={560}
            height={80}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={232}
            textAnchor="middle"
            fontSize={9}
            className="fill-rose-900 dark:fill-rose-100"
          >
            قرنطینه + هشدار؛ هیچ برندهٔ خودسرانه‌ای انتخاب نمی‌شود
          </text>
          <text
            x={340}
            y={258}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            نسخهٔ درست باید از منبع حقیقت پرسیده شود؛ تکرار عین همان محتوا بی‌اثر است.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ReplacingMergeTree در این حالت یکی را دلبخواه انتخاب می‌کند؛ برای گزارش مالی کافی نیست.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'report' ? (
        <>
          <Title>گزارش از tx_state، نه از تاریخچهٔ خام</Title>
          <rect
            x={24}
            y={54}
            width={632}
            height={104}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={42}
            y={78}
            fontSize={8.6}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            SELECT branch, count(), sum(amount)
          </text>
          <text
            x={42}
            y={98}
            fontSize={8.6}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            FROM analytics.tx_state
          </text>
          <text
            x={42}
            y={118}
            fontSize={8.6}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            WHERE status = 'success' AND tx_day = ...
          </text>
          <text
            x={42}
            y={142}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            سیاست گزارش بانک آرین: فقط وضعیت success؛ deleted و سایر وضعیت‌ها از جمع موفق کنار می‌روند.
          </text>
          <rect
            x={24}
            y={190}
            width={632}
            height={96}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={222}
            textAnchor="middle"
            fontSize={9}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            نسخهٔ ۸ (deleted) آخرین وضعیت است؛ این tx در گزارش موفق نمی‌آید.
          </text>
          <text
            x={340}
            y={248}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            نسخهٔ قدیمی دیررس یا بازپخش فایل، چون نسخهٔ بالاتر غالب است، نتیجه را عوض نمی‌کند.
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-500 dark:fill-slate-400"
          >
            گزارش‌های سنگین از جدول‌های تجمیعیِ بازسازی‌شده خوانده می‌شوند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'watermark-contrast' ? (
        <>
          <Title>چرا استخراج دوره‌ای کافی نیست؟</Title>
          <PgTable rows={[]} />
          <rect
            x={232}
            y={70}
            width={202}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={333}
            y={96}
            textAnchor="middle"
            fontSize={8.6}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            WHERE updated_at &gt; last_run
          </text>
          <text
            x={333}
            y={122}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-700 dark:fill-slate-300"
          >
            ردیف حذف‌شده دیگر در PostgreSQL نیست
          </text>
          <text
            x={333}
            y={142}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-700 dark:fill-slate-300"
          >
            پس در نتیجهٔ کوئری هم نیست
          </text>
          <text
            x={333}
            y={164}
            textAnchor="middle"
            fontSize={8}
            className="fill-rose-700 dark:fill-rose-300"
          >
            + بار اسکن روی پایگاه تراکنشی
          </text>
          <FlowArrow fromX={434} toX={452} y={116} active={false} />
          <EventTable
            title="رونوشت قدیمی بدون رویداد حذف"
            rows={[
              { id: '9823411', rev: '7', status: 'success', mark: 'bad' },
            ]}
          />
          <text
            x={340}
            y={292}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ClickHouse ردیف حذف‌شده را برای همیشه زنده نگه می‌دارد و هیچ‌کس خبردار نمی‌شود.
          </text>
          <text
            x={340}
            y={320}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            آپدیت‌های هم‌زمان و ترتیب آن‌ها هم با ستون زمان قابل اعتماد نیست؛ چون زمان ثبت، ترتیب commit نیست.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>سه تصمیم عملی بانک آرین برای CDC</Title>
          {[
            {
              number: '۱',
              lines: [
                'هویت کسب‌وکار از هستهٔ منبع بیاید:',
                'tx_id پایدار و revision یکنوا؛ lsn فقط ترتیب محلی است.',
              ],
              mark: 'ok',
            },
            {
              number: '۲',
              lines: [
                'تاریخچهٔ append-only کامل نگه داشته شود؛',
                'جدول وضعیت و گزارش‌ها کنترل‌شده از آن بازسازی شوند.',
              ],
              mark: 'ok',
            },
            {
              number: '۳',
              lines: [
                'سیاست حذف و وضعیت صریح باشد؛',
                'deleted و غیر success از گزارش موفق کنار بروند، ولی در تاریخچه بمانند.',
              ],
              mark: 'warn',
            },
          ].map((item, index) => {
            const y = 52 + index * 84
            return (
              <g key={item.number}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={70}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(item.mark as Mark)}
                />
                <text
                  x={56}
                  y={y + 40}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  className="fill-primary-700 font-mono dark:fill-primary-300"
                >
                  {item.number}
                </text>
                <text
                  x={84}
                  y={y + 29}
                  fontSize={8.5}
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  {item.lines[0]}
                </text>
                <text
                  x={84}
                  y={y + 49}
                  fontSize={8.5}
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  {item.lines[1]}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={344}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            CDC کامل‌ترین مسیر رونویسی است، به شرط آنکه قرارداد نسخه و تاریخچه رعایت شود.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
