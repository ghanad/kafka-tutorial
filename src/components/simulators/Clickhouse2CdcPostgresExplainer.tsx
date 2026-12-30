import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'setup'
  | 'update'
  | 'first-write'
  | 'delete'
  | 'pre-merge-query'
  | 'report-final'
  | 'merge'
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
        در <Ltr>PostgreSQL</Ltr> بانک آرین، جدول <Ltr>analytics.tx</Ltr> یک ردیف با
        شناسهٔ <Ltr>9823411</Ltr> و وضعیت <Ltr>pending</Ltr> دارد. برای{' '}
        <Ltr>CDC</Ltr>، پایگاه باید با <Ltr>wal_level = logical</Ltr> بالا آمده باشد
        و <Ltr>Debezium</Ltr> با یک replication slot وصل شده است. اسنپ‌شات اولیه این
        ردیف را به تاپیک فرستاده و <Ltr>ClickHouse</Ltr> آن را با نسخهٔ{' '}
        <Ltr>24018400</Ltr> و پرچم حذف صفر در جدول <Ltr>ReplacingMergeTree</Ltr>{' '}
        نوشته است.
      </>
    ),
    mode: 'setup',
  },
  {
    caption: (
      <>
        برنامه وضعیت تراکنش را در <Ltr>PostgreSQL</Ltr> به <Ltr>approved</Ltr> تغییر
        می‌دهد. تراکنش در <Ltr>WAL</Ltr> با یک رویداد <Ltr>op = u</Ltr> و شمارهٔ
        ترتیب <Ltr>lsn = 24018592</Ltr> ثبت می‌شود؛ <Ltr>Debezium</Ltr> آن را از
        لاگ منطقی می‌خواند و با تصویر قبل و بعد به تاپیک{' '}
        <Ltr>pg.analytics.tx</Ltr> می‌فرستد.
      </>
    ),
    mode: 'update',
  },
  {
    caption: (
      <>
        جدول <Ltr>Kafka</Ltr> با قالب <Ltr>JSONAsString</Ltr> پیام را به‌صورت متن
        خام تحویل می‌دهد و <Ltr>Materialized View</Ltr> شناسه، وضعیت،{' '}
        <Ltr>lsn</Ltr> و پرچم حذف را از <Ltr>JSON</Ltr> بیرون می‌کشد. جدول مقصد{' '}
        <Ltr>ReplacingMergeTree(version, is_deleted)</Ltr> حالا برای یک شناسه دو
        نسخه دارد: <Ltr>pending</Ltr> با نسخهٔ قدیمی‌تر و <Ltr>approved</Ltr> با
        نسخهٔ <Ltr>24018592</Ltr>. ادغام هنوز انجام نشده است.
      </>
    ),
    mode: 'first-write',
  },
  {
    caption: (
      <>
        حالا ردیف در <Ltr>PostgreSQL</Ltr> حذف می‌شود. در <Ltr>WAL</Ltr> رویداد{' '}
        <Ltr>op = d</Ltr> با تصویر قبل و <Ltr>lsn = 24018710</Ltr> ثبت می‌شود؛ چون
        خود ردیف دیگر در جدول نیست، تنها راه دیدن این حذف همین لاگ است.{' '}
        <Ltr>Debezium</Ltr> حذف را منتشر می‌کند و ویو ردیفی با{' '}
        <Ltr>is_deleted = 1</Ltr> در جدول مقصد می‌نویسد.
      </>
    ),
    mode: 'delete',
  },
  {
    caption: (
      <>
        تا وقتی <Ltr>merge</Ltr> جدول مقصد اجرا نشود، سه نسخه از شناسهٔ{' '}
        <Ltr>9823411</Ltr> در جدول است: <Ltr>pending</Ltr>، <Ltr>approved</Ltr> و
        ردیف نشان‌دار حذف. کوئری ساده بدون انتخاب آخرین نسخه، هر سه را می‌شمارد و
        داشبورد مبلغ را چند بار حساب می‌کند. گزارش‌ها باید همیشه آخرین نسخه را بر
        اساس <Ltr>version</Ltr> انتخاب کنند یا از <Ltr>FINAL</Ltr> استفاده کنند.
      </>
    ),
    mode: 'pre-merge-query',
  },
  {
    caption: (
      <>
        کوئری گزارش با <Ltr>FINAL</Ltr> آخرین نسخهٔ هر شناسه را می‌گیرد:{' '}
        <Ltr>approved</Ltr> با نسخهٔ <Ltr>24018592</Ltr>، یا ردیف حذف با نسخهٔ{' '}
        <Ltr>24018710</Ltr>. چون ستون دوم{' '}
        <Ltr>ReplacingMergeTree(version, is_deleted)</Ltr> پرچم حذف است، ردیفی که
        آخرین نسخه‌اش <Ltr>is_deleted = 1</Ltr> باشد در گزارش دیده نمی‌شود. اینجا
        ردیف حذف‌شده به نتیجه نرسید و داشبورد فقط تراکنش‌های زنده را نشان می‌دهد.
      </>
    ),
    mode: 'report-final',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr> پس‌زمینه، <Ltr>ReplacingMergeTree</Ltr> برای هر شناسه
        فقط نسخهٔ با بیشترین <Ltr>version</Ltr> را نگه می‌دارد و چون نسخهٔ آخر
        نشان‌دار حذف است، ردیف از جدول جمع می‌شود. اما merge آنی نیست؛ تا آن لحظه
        گزارش باید با <Ltr>FINAL</Ltr> یا <Ltr>argMax</Ltr> درست بماند و به زمان
        merge وابسته نباشد.
      </>
    ),
    mode: 'merge',
  },
  {
    caption: (
      <>
        مقایسه با استخراج دوره‌ای: اگر مسیر ما فقط کوئری{' '}
        <Ltr>WHERE updated_at &gt; last_run</Ltr> از <Ltr>PostgreSQL</Ltr> بود، حذف
        ردیف هرگز دیده نمی‌شد؛ چون ردیفی که حذف شده دیگر در جدول نیست تا خوانده
        شود. رونوشت قدیمی در <Ltr>ClickHouse</Ltr> برای همیشه زنده می‌ماند. علاوه بر
        این، چنین کوئری‌هایی به پایگاه تراکنشی بار می‌آورند و ترتیب آپدیت‌های هم‌زمان
        را هم تضمین نمی‌کنند.
      </>
    ),
    mode: 'watermark-contrast',
  },
  {
    caption: (
      <>
        سه تصمیم عملی بانک آرین: کلید مرتب‌سازی جدول مقصد شامل شناسهٔ ردیف اصلی باشد
        تا نسخه‌ها روی هم بیفتند؛ ستون نسخه از چیز قابل‌اعتمادی مثل{' '}
        <Ltr>lsn</Ltr> یا شمارهٔ تراکنش منبع بیاید، نه از زمان دریافت؛ و منطق حذف
        صریحاً در ویوها و گزارش‌ها اعمال شود تا داشبورد ردیف حذف‌شده را نشان ندهد.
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
        PostgreSQL · analytics.tx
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
      <text
        x={x + 56}
        y={top + 18}
        textAnchor="middle"
        fontSize={7.4}
        fontWeight={700}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        tx_id
      </text>
      <text
        x={x + 142}
        y={top + 18}
        textAnchor="middle"
        fontSize={7.4}
        fontWeight={700}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        status
      </text>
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
            <text
              x={x + 56}
              y={y + 18}
              textAnchor="middle"
              fontSize={7.6}
              className="fill-slate-800 font-mono dark:fill-slate-100"
            >
              {row.id}
            </text>
            <text
              x={x + 142}
              y={y + 18}
              textAnchor="middle"
              fontSize={7.6}
              className="fill-slate-800 font-mono dark:fill-slate-100"
            >
              {row.status}
            </text>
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

interface ChRow {
  id: string
  status: string
  version: string
  deleted: string
  mark?: Mark
}

function ChTable({ rows, title }: { rows: ChRow[]; title: string }) {
  const x = 456
  const width = 206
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
      {['tx_id', 'status', 'version', 'del'].map((header, index) => (
        <text
          key={header}
          x={x + [34, 88, 145, 190][index]}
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
          <g key={`${row.id}-${row.version}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={rowHeight}
              rx={5}
              strokeWidth={1.1}
              className={boxClass(row.mark ?? 'idle')}
            />
            {[row.id, row.status, row.version, row.deleted].map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={x + [34, 88, 145, 190][cellIndex]}
                y={y + 18}
                textAnchor="middle"
                fontSize={7.1}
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
        pg.analytics.tx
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
      title="CDC چطور تغییرات PostgreSQL را کامل و مرتب به ClickHouse می‌رساند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جریان CDC از PostgreSQL به Debezium، Kafka و جدول ReplacingMergeTree در ClickHouse"
      viewBox="0 0 680 390"
      minWidth={630}
      context={
        <span>
          PostgreSQL WAL (logical) → Debezium → topic pg.analytics.tx → Kafka table
          → MV → ReplacingMergeTree(version, is_deleted)
        </span>
      }
      footnote="lsn ترتیب تغییرات در لاگ تراکنش PostgreSQL است و برای هر ردیف با نسخهٔ بالاتر، آخرین وضعیت را مشخص می‌کند."
    >
      {snapshot.mode === 'setup' ? (
        <>
          <Title>نقطهٔ شروع: یک ردیف در PostgreSQL و اسنپ‌شات اولیه</Title>
          <PgTable rows={[{ id: '9823411', status: 'pending', mark: 'active' }]} />
          <CdcBox
            lines={[
              ['replication', 'logical · slot active'],
              ['snapshot', 'op = r · tx 9823411'],
              ['lsn', '24018400'],
            ]}
            mark="warn"
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <ChTable
            title="tx_current · ReplacingMergeTree"
            rows={[
              {
                id: '9823411',
                status: 'pending',
                version: '24018400',
                deleted: '0',
                mark: 'ok',
              },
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
          <PgTable rows={[{ id: '9823411', status: 'approved', mark: 'active' }]} />
          <CdcBox
            lines={[
              ['op', 'u (update)'],
              ['lsn', '24018592'],
              ['before', 'pending'],
              ['after', 'approved'],
              ['tx_id', '9823411'],
            ]}
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <ChTable
            title="tx_current · هنوز فقط نسخهٔ قبل"
            rows={[
              {
                id: '9823411',
                status: 'pending',
                version: '24018400',
                deleted: '0',
                mark: 'idle',
              },
            ]}
          />
          <text
            x={340}
            y={294}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            Debezium تغییر را از لاگ منطقی می‌خواند و با تصویر قبل و بعد منتشر می‌کند.
          </text>
          <text
            x={340}
            y={322}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            این مسیر به جدول تراکنشی کوئری‌زنی سنگین اضافه نمی‌کند؛ لاگ را می‌خواند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'first-write' ? (
        <>
          <Title>ویو از پیام JSON، ردیف نسخه‌دار می‌سازد</Title>
          <PgTable rows={[{ id: '9823411', status: 'approved', mark: 'active' }]} />
          <CdcBox
            lines={[
              ['op', 'u'],
              ['lsn', '24018592'],
              ['json', 'after.status = approved'],
            ]}
            mark="ok"
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <ChTable
            title="tx_current · دو نسخه از یک شناسه"
            rows={[
              {
                id: '9823411',
                status: 'pending',
                version: '24018400',
                deleted: '0',
                mark: 'idle',
              },
              {
                id: '9823411',
                status: 'approved',
                version: '24018592',
                deleted: '0',
                mark: 'ok',
              },
            ]}
          />
          <text
            x={340}
            y={294}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            MV ستون version را از source.lsn و is_deleted را از op = 'd' پر می‌کند.
          </text>
          <text
            x={340}
            y={322}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر UPDATE یک ردیف تازه است؛ ReplacingMergeTree در merge نسخه‌های قدیمی را کنار می‌گذارد.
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
              ['is_deleted', 'true'],
            ]}
            mark="warn"
          />
          <FlowArrow fromX={434} toX={452} y={116} />
          <ChTable
            title="tx_current · سه نسخه"
            rows={[
              {
                id: '9823411',
                status: 'pending',
                version: '24018400',
                deleted: '0',
                mark: 'idle',
              },
              {
                id: '9823411',
                status: 'approved',
                version: '24018592',
                deleted: '0',
                mark: 'idle',
              },
              {
                id: '9823411',
                status: 'deleted',
                version: '24018710',
                deleted: '1',
                mark: 'warn',
              },
            ]}
          />
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            حذف به‌صورت ردیف نشان‌دار وارد می‌شود؛ حذف فیزیکی در MergeTree معنا ندارد.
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

      {snapshot.mode === 'pre-merge-query' ? (
        <>
          <Title>قبل از merge: سه نسخه، شمارش اشتباه</Title>
          <ChTable
            title="tx_current (بدون FINAL)"
            rows={[
              {
                id: '9823411',
                status: 'pending',
                version: '24018400',
                deleted: '0',
                mark: 'warn',
              },
              {
                id: '9823411',
                status: 'approved',
                version: '24018592',
                deleted: '0',
                mark: 'warn',
              },
              {
                id: '9823411',
                status: 'deleted',
                version: '24018710',
                deleted: '1',
                mark: 'warn',
              },
            ]}
          />
          <rect
            x={24}
            y={58}
            width={404}
            height={146}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={42}
            y={84}
            fontSize={8.8}
            fontWeight={700}
            className="fill-rose-800 dark:fill-rose-200"
          >
            SELECT count(), sum(amount) FROM tx_current
          </text>
          <text
            x={42}
            y={108}
            fontSize={8.4}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            count() = 3  ·  sum = 125000 + 125000 + 0
          </text>
          <text
            x={42}
            y={134}
            fontSize={8.4}
            className="fill-rose-700 dark:fill-rose-300"
          >
            ردیف تکراری و ردیف حذف‌شده هر دو در گزارش آمده‌اند.
          </text>
          <text
            x={42}
            y={158}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            query باید آخرین نسخهٔ هر tx_id را انتخاب کند.
          </text>
          <rect
            x={86}
            y={296}
            width={508}
            height={58}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={320}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ReplacingMergeTree فقط در merge تمیزکاری می‌کند، نه در لحظهٔ درج.
          </text>
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            گزارش هرگز به زمان merge وابسته نباشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'report-final' ? (
        <>
          <Title>گزارش درست: آخرین نسخه با FINAL و فیلتر حذف</Title>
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
            SELECT tx_id, status, version
          </text>
          <text
            x={42}
            y={96}
            fontSize={8.6}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            FROM analytics.tx_current FINAL
          </text>
          <text
            x={42}
            y={114}
            fontSize={8.6}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            WHERE is_deleted = 0
          </text>
          <text
            x={42}
            y={140}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            FINAL نسخه‌های هم‌کلید را در زمان خواندن ترکیب می‌کند؛ ردیف حذف‌شده حذف می‌شود.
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
            نتیجهٔ گزارش برای tx_id = 9823411: هیچ ردیفی
          </text>
          <text
            x={340}
            y={246}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            چون آخرین نسخهٔ آن is_deleted = 1 است؛ داشبورد تراکنش حذف‌شده را نشان نمی‌دهد.
          </text>
          <text
            x={340}
            y={276}
            textAnchor="middle"
            fontSize={8.2}
            className="fill-slate-500 dark:fill-slate-400"
          >
            بدون ReplacingMergeTree(version, is_deleted) هم می‌توان با argMax و فیلتر، همین نتیجه را گرفت.
          </text>
          <rect
            x={86}
            y={314}
            width={508}
            height={50}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={344}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-700 dark:fill-slate-200"
          >
            FINAL هزینهٔ خواندن دارد؛ اگر گزارش سنگین است، جدول گزارش تجمیعی و سبک بسازید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merge' ? (
        <>
          <Title>بعد از merge: فقط آخرین نسخه می‌ماند</Title>
          <ChTable
            title="tx_current (بعد از merge)"
            rows={[]}
          />
          <rect
            x={214}
            y={92}
            width={232}
            height={84}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={330}
            y={122}
            textAnchor="middle"
            fontSize={8.8}
            fontWeight={700}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            ادغام ردیف‌های هم‌کلید
          </text>
          <text
            x={330}
            y={144}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-700 dark:fill-slate-300"
          >
            نسخهٔ 24018710 (حذف) تازه‌ترین است
          </text>
          <text
            x={330}
            y={162}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-700 dark:fill-slate-300"
          >
            پس کلید از جدول جمع می‌شود
          </text>
          <text
            x={340}
            y={246}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ReplacingMergeTree(version, is_deleted) در merge آخرین نسخه را نگه می‌دارد
          </text>
          <text
            x={340}
            y={274}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-500 dark:fill-slate-400"
          >
            و ردیفی که is_deleted = 1 دارد را در همان merge حذف می‌کند.
          </text>
          <rect
            x={76}
            y={308}
            width={528}
            height={54}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-700 dark:fill-slate-200"
          >
            زمان merge قابل پیش‌بینی نیست؛ گزارش باید پیش و پس از آن یک جواب بدهد.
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
          <ChTable
            title="tx_current · رونوشت قدیمی"
            rows={[
              {
                id: '9823411',
                status: 'approved',
                version: '24018592',
                deleted: '0',
                mark: 'bad',
              },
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
                'کلید مرتب‌سازی جدول مقصد شامل شناسهٔ ردیف اصلی باشد',
                'تا نسخه‌ها روی هم بیفتند و ReplacingMergeTree کار کند.',
              ],
              mark: 'ok',
            },
            {
              number: '۲',
              lines: [
                'ستون version از منبع بیاید (lsn یا شمارهٔ تراکنش)،',
                'نه از زمان دریافت که بین مسیرهای مختلف جابه‌جا می‌شود.',
              ],
              mark: 'ok',
            },
            {
              number: '۳',
              lines: [
                'منطق حذف صریحاً در ویوها و گزارش‌ها اعمال شود؛',
                'حذف فیزیکی در MergeTree معنا ندارد.',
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
            CDC کامل‌ترین مسیر رونویسی است، به شرط آنکه جدول مقصد با تکرار و نسخه‌ها سازگار باشد.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
