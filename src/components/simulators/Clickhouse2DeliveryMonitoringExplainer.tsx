import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'start'
  | 'first-block'
  | 'crash'
  | 'replay'
  | 'latest-state'
  | 'rebuild'
  | 'audit'
  | 'monitoring'
  | 'reconcile'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        تاپیک <Ltr>tx-events</Ltr> پنج پیام با offsetهای <Ltr>101</Ltr> تا{' '}
        <Ltr>105</Ltr> دارد: مبلغ‌های ۱۲۰، ۸۰، ۴۰، ۶۰ و ۱۰۰ هزار تومان که جمعشان{' '}
        <Ltr>400</Ltr> است. مصرف‌کنندهٔ <Ltr>ClickHouse</Ltr> آخرین بار offset{' '}
        <Ltr>100</Ltr> را ثبت کرده و تاریخچهٔ <Ltr>tx_events</Ltr> خالی است. از
        اینجا مسیر «حداقل یک بار» را دنبال می‌کنیم: هر پیام حتماً نوشته می‌شود، اما
        ممکن است دوباره هم نوشته شود.
      </>
    ),
    mode: 'start',
  },
  {
    caption: (
      <>
        مصرف‌کننده بلوک اول یعنی offsetهای <Ltr>101</Ltr> تا <Ltr>103</Ltr> را
        می‌خواند، ویو سه ردیف (۱۲۰، ۸۰، ۴۰) را در <Ltr>part_1</Ltr> تاریخچه
        می‌نویسد و بعد offset <Ltr>103</Ltr> را ثبت می‌کند. تاریخچه سه ردیف و جمع
        خام ۲۴۰ دارد؛ دو پیام هنوز در تاپیک باقی مانده‌اند، پس عقب‌ماندگی مصرف‌کننده
        ۲ است.
      </>
    ),
    mode: 'first-block',
  },
  {
    caption: (
      <>
        مصرف‌کننده بلوک دوم یعنی offsetهای <Ltr>104</Ltr> و <Ltr>105</Ltr> را
        می‌خواند، ردیف‌های ۶۰ و ۱۰۰ را در <Ltr>part_2</Ltr> می‌نویسد و پیش از ثبت
        offset از کار می‌افتد. داده در تاریخچه نشسته (جمع خام ۴۰۰) اما offset
        ثبت‌شده هنوز <Ltr>103</Ltr> است؛ فاصلهٔ بین «نوشتن داده» و «ثبت offset»
        همان نقطه‌ای است که تکرار از آن می‌آید.
      </>
    ),
    mode: 'crash',
  },
  {
    caption: (
      <>
        پس از راه‌اندازی مجدد، مصرف‌کننده از آخرین offset ثبت‌شده یعنی <Ltr>103</Ltr>{' '}
        ادامه می‌دهد و دوباره <Ltr>104</Ltr> و <Ltr>105</Ltr> را می‌خواند.{' '}
        <Ltr>part_3</Ltr> همان دو ردیف را دوباره می‌نویسد و این بار offset{' '}
        <Ltr>105</Ltr> ثبت می‌شود. عقب‌ماندگی حالا صفر است، اما تاریخچه هفت ردیف و
        جمع خام ۵۶۰ دارد: <Ltr>lag</Ltr> صفر به معنای درستی گزارش نیست.
      </>
    ),
    mode: 'replay',
  },
  {
    caption: (
      <>
        بازسازی کنترل‌شده از تاریخچه، برای هر <Ltr>tx_id</Ltr> ردیف با بیشترین{' '}
        <Ltr>revision</Ltr> را انتخاب می‌کند. تکرار همان <Ltr>tx_id</Ltr> و{' '}
        <Ltr>revision</Ltr> و محتوا بی‌اثر است؛ پس <Ltr>tx_state</Ltr> پنج ردیف و
        جمع ۴۰۰ دارد. این نتیجه به <Ltr>FINAL</Ltr> یا زمان <Ltr>merge</Ltr>{' '}
        وابسته نیست.
      </>
    ),
    mode: 'latest-state',
  },
  {
    caption: (
      <>
        بازسازی محدودهٔ متأثر (روز و شعبهٔ قدیم و جدید) با جدول staging و جایگزینی
        کنترل‌شده انجام می‌شود. اگر بعداً نسخهٔ قدیمی‌تر دیر برسد یا فایل تسویه
        بازپخش شود، فقط به تاریخچه اضافه می‌شود و چون نسخهٔ بالاتر غالب است، نتیجهٔ
        نهایی عوض نمی‌شود. جمع مجدد روی نتایج قبلی انجام نمی‌دهیم.
      </>
    ),
    mode: 'rebuild',
  },
  {
    caption: (
      <>
        تاریخچهٔ هفت‌ردیفی برای حسابرسی و بازپخش باقی می‌ماند؛ جدول وضعیت جای
        تاریخچهٔ حسابرسی را نمی‌گیرد. اگر تراکنشی اصلاح یا ابطال شود، نسخه‌های قبلی
        هم باید برای پاسخ به حسابرسی موجود باشند.
      </>
    ),
    mode: 'audit',
  },
  {
    caption: (
      <>
        پایش سه بخش دارد. در سمت <Ltr>Kafka</Ltr>، عقب‌ماندگی مصرف‌کننده یعنی فاصلهٔ
        آخرین offset ثبت‌شده تا انتهای تاپیک؛ اینجا lag صفر است. در سمت{' '}
        <Ltr>ClickHouse</Ltr>، <Ltr>system.kafka_consumers</Ltr> وضعیت مصرف‌کننده و
        جدول خطا پیام‌های ردشده را نشان می‌دهد. و در سمت جدول مقصد، فقط مقایسه با
        منبع است که می‌گوید داده درست است یا نه؛ چون lag صفر بود و باز هم تاریخچه
        تکراری داشت. یک مصرف‌کننده می‌تواند چند پارتیشن بخواند؛ با شش پارتیشن و
        چهار مصرف‌کننده لزوماً دو پارتیشن بی‌مصرف نمی‌مانند و lag به ظرفیت، توزیع
        بار و وضعیت مصرف بستگی دارد.
      </>
    ),
    mode: 'monitoring',
  },
  {
    caption: (
      <>
        شغل شبانهٔ تطبیق بانک آرین جمع مبلغ و تعداد تراکنش‌های موفق روز کاری قبل را
        در <Ltr>PostgreSQL</Ltr> با <Ltr>tx_state</Ltr> در <Ltr>ClickHouse</Ltr>{' '}
        مقایسه می‌کند: هر دو ۴۰۰ و ۵ تراکنش، با تعریف واحد «آخرین وضعیت معتبر،
        فقط <Ltr>status = 'success'</Ltr>، مرز روز در <Ltr>Asia/Tehran</Ltr>».
        تفاوت صفر یعنی خط لوله سالم است؛ اگر تعریف دو طرف یکی نباشد، هشدار
        بی‌اعتبار می‌شود.
      </>
    ),
    mode: 'reconcile',
  },
  {
    caption: (
      <>
        فصل پنجم اینجا جمع می‌شود: داده به سه شکل می‌رسد، دسته‌ای از فایل، ناهمگام،
        یا جریانی از <Ltr>Kafka</Ltr>. <Ltr>Materialized View</Ltr> روی درج ستون
        فقرات تجمیع داده‌های جریانی است، اما نه تضمین رفع تکرار و نه جایگزین
        تاریخچه. <Ltr>CDC</Ltr> مسیر کامل‌تری برای پایگاه تراکنشی است، و در همهٔ
        این‌ها تاریخچهٔ نسخه‌دار، آخرین وضعیت معتبر، بازسازی کنترل‌شده و یک سنجهٔ
        تطبیق با تعریف واحد پایهٔ اعتماد عملیاتی است.
      </>
    ),
    mode: 'rule',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={28}
      y={30}
      fontSize={11}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

const MESSAGES: { offset: number; tx: string; amount: number }[] = [
  { offset: 101, tx: 'tx-101', amount: 120 },
  { offset: 102, tx: 'tx-102', amount: 80 },
  { offset: 103, tx: 'tx-103', amount: 40 },
  { offset: 104, tx: 'tx-104', amount: 60 },
  { offset: 105, tx: 'tx-105', amount: 100 },
]

function TopicStrip({ marks }: { marks: Record<number, Mark> }) {
  return (
    <>
      <text
        x={28}
        y={52}
        fontSize={8.4}
        fontWeight={700}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        Kafka topic: tx-events
      </text>
      {MESSAGES.map((message, index) => {
        const mark = marks[message.offset] ?? 'idle'
        const x = 28 + index * 128
        return (
          <g key={message.offset}>
            <rect
              x={x}
              y={60}
              width={116}
              height={34}
              rx={6}
              strokeWidth={1.1}
              className={boxClass(mark)}
            />
            <text
              x={x + 58}
              y={75}
              textAnchor="middle"
              fontSize={7.4}
              fontWeight={700}
              className="fill-slate-700 font-mono dark:fill-slate-200"
            >
              {`off ${message.offset} · ${message.tx}`}
            </text>
            <text
              x={x + 58}
              y={87}
              textAnchor="middle"
              fontSize={7.4}
              className="fill-slate-600 font-mono dark:fill-slate-300"
            >
              {`${message.amount}`}
            </text>
          </g>
        )
      })}
    </>
  )
}

interface DestRow {
  tx: string
  rev: string
  amount: number
  mark?: Mark
}

function DestTable({
  title,
  rows,
  x = 424,
  width = 228,
}: {
  title: string
  rows: DestRow[]
  x?: number
  width?: number
}) {
  const top = 120
  const rowHeight = 21
  return (
    <>
      <text
        x={x + width / 2}
        y={top - 8}
        textAnchor="middle"
        fontSize={8.4}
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
        rx={4}
        strokeWidth={1}
        className={boxClass('idle')}
      />
      {['tx_id', 'rev', 'amount'].map((header, index) => (
        <text
          key={header}
          x={x + [64, 138, 190][index]}
          y={top + 14}
          textAnchor="middle"
          fontSize={7.2}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, index) => {
        const y = top + rowHeight + 4 + index * (rowHeight + 3)
        return (
          <g key={`${row.tx}-${row.rev}-${index}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={rowHeight}
              rx={4}
              strokeWidth={1}
              className={boxClass(row.mark ?? 'idle')}
            />
            {[row.tx, row.rev, String(row.amount)].map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={x + [64, 138, 190][cellIndex]}
                y={y + 14}
                textAnchor="middle"
                fontSize={7.3}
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

function CommitBox({
  offset,
  lag,
  note,
  mark = 'active',
}: {
  offset: number
  lag: number
  note: string
  mark?: Mark
}) {
  return (
    <>
      <rect
        x={28}
        y={112}
        width={356}
        height={58}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={206}
        y={136}
        textAnchor="middle"
        fontSize={8.6}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {`committed offset = ${offset}  ·  lag = ${lag}`}
      </text>
      <text
        x={206}
        y={155}
        textAnchor="middle"
        fontSize={7.9}
        className="fill-slate-600 dark:fill-slate-300"
      >
        {note}
      </text>
    </>
  )
}

function SummaryBox({
  label,
  value,
  mark = 'idle',
}: {
  label: string
  value: string
  mark?: Mark
}) {
  return (
    <>
      <rect
        x={28}
        y={196}
        width={356}
        height={44}
        rx={8}
        strokeWidth={1.2}
        className={boxClass(mark)}
      />
      <text
        x={206}
        y={223}
        textAnchor="middle"
        fontSize={8.2}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {`${label} = ${value}`}
      </text>
    </>
  )
}

export function Clickhouse2DeliveryMonitoringExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="تضمین حداقل یک بار چه معنایی دارد و چطور تکرار را تحمل و پایش کنیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="سناریوی نوشتن داده، خطا پیش از ثبت offset، تکرار پیام، تاریخچهٔ tx_events، بازسازی tx_state و تطبیق شبانه"
      viewBox="0 0 680 420"
      minWidth={630}
      context={
        <span>
          at-least-once · committed offset · replay · tx_events history ·
          controlled rebuild · tx_state · lag · reconciliation
        </span>
      }
      footnote="اعداد مبلغ به هزار تومان و برای پنج تراکنش یک روز کاری فرض شده‌اند؛ جمع درست ۴۰۰ است و تاریخچهٔ خام می‌تواند تکراری داشته باشد."
    >
      {snapshot.mode === 'start' ? (
        <>
          <Title>شروع: پنج پیام منتظر، تاریخچه خالی</Title>
          <TopicStrip marks={{}} />
          <CommitBox offset={100} lag={5} note="آمادهٔ خواندن offset 101 تا 105" />
          <DestTable title="analytics.tx_events · تاریخچه" rows={[]} />
          <SummaryBox label="history rows · raw SUM" value="0 · 0" />
          <rect
            x={28}
            y={352}
            width={624}
            height={48}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          <text
            x={340}
            y={381}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            جمع درست روز ۴۰۰ است؛ هدف رساندن هر پنج پیام به تاریخچه بدون گم شدن هیچ‌کدام.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'first-block' ? (
        <>
          <Title>بلوک اول خوانده و ثبت شد</Title>
          <TopicStrip marks={{ 101: 'muted', 102: 'muted', 103: 'muted' }} />
          <CommitBox
            offset={103}
            lag={2}
            note="بلوک 101 تا 103 نوشته و offset ثبت شد"
            mark="ok"
          />
          <DestTable
            title="analytics.tx_events · تاریخچه"
            rows={[
              { tx: 'tx-101', rev: '1', amount: 120, mark: 'ok' },
              { tx: 'tx-102', rev: '1', amount: 80, mark: 'ok' },
              { tx: 'tx-103', rev: '1', amount: 40, mark: 'ok' },
            ]}
          />
          <SummaryBox label="history rows · raw SUM" value="3 · 240" mark="ok" />
          <rect
            x={28}
            y={352}
            width={624}
            height={48}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={381}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تا اینجا همه‌چیز مرتب است: داده نوشته شده و بعد offset ثبت شده.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'crash' ? (
        <>
          <Title>خطا پیش از ثبت offset</Title>
          <TopicStrip
            marks={{
              101: 'muted',
              102: 'muted',
              103: 'muted',
              104: 'warn',
              105: 'warn',
            }}
          />
          <CommitBox
            offset={103}
            lag={2}
            note="داده نوشته شد، سپس مصرف‌کننده پیش از ثبت offset از کار افتاد"
            mark="bad"
          />
          <DestTable
            title="analytics.tx_events · تاریخچه"
            rows={[
              { tx: 'tx-101', rev: '1', amount: 120, mark: 'idle' },
              { tx: 'tx-102', rev: '1', amount: 80, mark: 'idle' },
              { tx: 'tx-103', rev: '1', amount: 40, mark: 'idle' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'warn' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'warn' },
            ]}
          />
          <SummaryBox label="history rows · raw SUM" value="5 · 400" mark="warn" />
          <rect
            x={28}
            y={352}
            width={624}
            height={48}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={381}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-rose-800 dark:fill-rose-200"
          >
            داده در تاریخچه است اما Kafka هنوز فکر می‌کند offset 103 آخرین نقطهٔ ثبت‌شده است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'replay' ? (
        <>
          <Title>بازخوانی از آخرین offset ثبت‌شده</Title>
          <TopicStrip
            marks={{
              101: 'muted',
              102: 'muted',
              103: 'muted',
              104: 'bad',
              105: 'bad',
            }}
          />
          <CommitBox
            offset={105}
            lag={0}
            note="offset 104 و 105 دوباره خوانده و این بار ثبت شد"
            mark="bad"
          />
          <DestTable
            title="analytics.tx_events · تاریخچه"
            rows={[
              { tx: 'tx-101', rev: '1', amount: 120, mark: 'idle' },
              { tx: 'tx-102', rev: '1', amount: 80, mark: 'idle' },
              { tx: 'tx-103', rev: '1', amount: 40, mark: 'idle' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'warn' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'warn' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'bad' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'bad' },
            ]}
          />
          <SummaryBox label="history rows · raw SUM" value="7 · 560" mark="bad" />
          <rect
            x={28}
            y={352}
            width={624}
            height={48}
            rx={9}
            strokeWidth={1.2}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={381}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-rose-800 dark:fill-rose-200"
          >
            lag صفر است، اما تاریخچه هفت ردیف دارد و جمع خام ۵۶۰ شده است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'latest-state' ? (
        <>
          <Title>بازسازی کنترل‌شده: آخرین وضعیت معتبر هر tx_id</Title>
          <DestTable
            title="analytics.tx_state · بازسازی‌شده"
            rows={[
              { tx: 'tx-101', rev: '1', amount: 120, mark: 'ok' },
              { tx: 'tx-102', rev: '1', amount: 80, mark: 'ok' },
              { tx: 'tx-103', rev: '1', amount: 40, mark: 'ok' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'ok' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'ok' },
            ]}
          />
          <rect
            x={28}
            y={120}
            width={376}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={44}
            y={144}
            fontSize={8.4}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            max(revision) per tx_id
          </text>
          <text
            x={44}
            y={168}
            fontSize={8.4}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            tx_state: 5 rows · sum = 400 ✓
          </text>
          <text
            x={44}
            y={190}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تکرار همان tx_id و revision و محتوا بی‌اثر است.
          </text>
          <text
            x={44}
            y={212}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            نسخه‌های مساوی با محتوای متفاوت، تعارض و قرنطینه می‌شوند.
          </text>
          <rect
            x={28}
            y={252}
            width={376}
            height={76}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={44}
            y={276}
            fontSize={8.4}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            history raw: 7 rows · sum = 560
          </text>
          <text
            x={44}
            y={300}
            fontSize={8.4}
            className="fill-rose-700 font-mono dark:fill-rose-300"
          >
            history ≠ report
          </text>
          <text
            x={44}
            y={318}
            fontSize={8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تاریخچه برای حسابرسی و بازپخش است، نه جمع گزارش.
          </text>
          <rect
            x={80}
            y={346}
            width={520}
            height={44}
            rx={8}
            strokeWidth={1.2}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={373}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-700 dark:fill-slate-200"
          >
            گزارش از tx_state خوانده می‌شود، نه از FINAL روی ReplacingMergeTree.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rebuild' ? (
        <>
          <Title>بازسازی محدودهٔ متأثر و جایگزینی کنترل‌شده</Title>
          <rect
            x={28}
            y={54}
            width={624}
            height={96}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={82}
            textAnchor="middle"
            fontSize={8.9}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            tx_events → staging → replace affected partitions
          </text>
          <text
            x={340}
            y={108}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            محدودهٔ قدیم و جدید (روز/شعبه/ماه) هر دو بازسازی می‌شوند.
          </text>
          <text
            x={340}
            y={132}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            جمع مجدد روی نتایج قبلی انجام نمی‌شود؛ همه‌چیز از تاریخچه ساخته می‌شود.
          </text>
          <rect
            x={28}
            y={170}
            width={624}
            height={90}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={200}
            textAnchor="middle"
            fontSize={8.9}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            نسخهٔ قدیمی دیررس یا بازپخش فایل تسویه: فقط به تاریخچه اضافه می‌شود
          </text>
          <text
            x={340}
            y={226}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            چون نسخهٔ بالاتر غالب است، نتیجهٔ نهایی tx_state و گزارش عوض نمی‌شود.
          </text>
          <text
            x={340}
            y={248}
            textAnchor="middle"
            fontSize={8.2}
            className="fill-slate-500 dark:fill-slate-400"
          >
            شرط: قرارداد نسخه و اعتبارسنجی در همهٔ منابع یکسان باشد.
          </text>
          <rect
            x={28}
            y={282}
            width={624}
            height={72}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={310}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 dark:fill-slate-200"
          >
            هزینهٔ بازسازی باید اندازه‌گیری و با پنجرهٔ زمانی مدیریت شود.
          </text>
          <text
            x={340}
            y={334}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اما درستی گزارش نباید به زمان merge پس‌زمینه وابسته باشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'audit' ? (
        <>
          <Title>تاریخچه برای حسابرسی می‌ماند</Title>
          <DestTable
            title="analytics.tx_events · کامل"
            rows={[
              { tx: 'tx-101', rev: '1', amount: 120, mark: 'idle' },
              { tx: 'tx-102', rev: '1', amount: 80, mark: 'idle' },
              { tx: 'tx-103', rev: '1', amount: 40, mark: 'idle' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'idle' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'idle' },
              { tx: 'tx-104', rev: '1', amount: 60, mark: 'warn' },
              { tx: 'tx-105', rev: '1', amount: 100, mark: 'warn' },
            ]}
          />
          <rect
            x={28}
            y={120}
            width={376}
            height={130}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={44}
            y={146}
            fontSize={8.6}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            چرا هر دو لازم است؟
          </text>
          <text
            x={44}
            y={172}
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            tx_state فقط آخرین نسخه را دارد؛
          </text>
          <text
            x={44}
            y={194}
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            تاریخچه نسخه‌های قبلی را برای حسابرسی
          </text>
          <text
            x={44}
            y={216}
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            و بازپخش نگه می‌دارد.
          </text>
          <text
            x={44}
            y={238}
            fontSize={8.1}
            className="fill-slate-600 dark:fill-slate-300"
          >
            جایگزینی آخرین نسخه ≠ داشتن تاریخچه.
          </text>
          <rect
            x={28}
            y={278}
            width={624}
            height={76}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={306}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 dark:fill-slate-200"
          >
            سیاست نگهداری و حذف دادهٔ حساس/قدیمی باید با مالک کسب‌وکار تعیین شود.
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تاریخچه منبع بازسازی همهٔ جدول‌های مشتق است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'monitoring' ? (
        <>
          <Title>پایش سه لایه</Title>
          {[
            {
              mark: 'ok',
              title: 'Kafka · consumer lag',
              line1: 'lag = log-end-offset − committed offset',
              line2: 'lag صفر یعنی عقب نیست؛ نه اینکه داده تکراری یا درست نیست.',
            },
            {
              mark: 'active',
              title: 'ClickHouse · system.kafka_consumers + جدول خطا',
              line1: 'وضعیت مصرف‌کننده، آخرین خطا و پیام‌های ردشده',
              line2: 'خطای تجزیه یا قطع مصرف‌کننده اینجا دیده می‌شود.',
            },
            {
              mark: 'warn',
              title: 'Destination · تطبیق با منبع',
              line1: 'جمع مبلغ یا تعداد ردیف PostgreSQL با tx_state در بازهٔ مشخص',
              line2: 'تنها سنجه‌ای که واقعاً می‌گوید داده درست است یا نه.',
            },
          ].map((item, index) => {
            const y = 52 + index * 102
            return (
              <g key={item.title}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={86}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(item.mark as Mark)}
                />
                <text
                  x={48}
                  y={y + 26}
                  fontSize={8.9}
                  fontWeight={700}
                  className="fill-slate-900 dark:fill-slate-100"
                >
                  {item.title}
                </text>
                <text
                  x={48}
                  y={y + 48}
                  fontSize={8.2}
                  className="fill-slate-700 font-mono dark:fill-slate-200"
                >
                  {item.line1}
                </text>
                <text
                  x={48}
                  y={y + 68}
                  fontSize={8.2}
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {item.line2}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={384}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            lag صفر ثابت می‌کند مصرف‌کننده عقب نیست؛ ثابت نمی‌کند داده تکراری یا درست نیست.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'reconcile' ? (
        <>
          <Title>شغل شبانهٔ تطبیق: سنجهٔ نهایی اعتماد</Title>
          <rect
            x={28}
            y={54}
            width={292}
            height={128}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          <text
            x={174}
            y={82}
            textAnchor="middle"
            fontSize={8.8}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            PostgreSQL · هستهٔ منبع
          </text>
          <text
            x={174}
            y={110}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            روز کاری قبل · ۵ تراکنش موفق
          </text>
          <text
            x={174}
            y={136}
            textAnchor="middle"
            fontSize={9.6}
            fontWeight={700}
            className="fill-emerald-700 font-mono dark:fill-emerald-300"
          >
            sum = 400
          </text>
          <text
            x={174}
            y={162}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            آخرین وضعیت معتبر · status = success
          </text>
          <rect
            x={360}
            y={54}
            width={292}
            height={128}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={506}
            y={82}
            textAnchor="middle"
            fontSize={8.8}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            ClickHouse · tx_state
          </text>
          <text
            x={506}
            y={110}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            tx_day = yesterday · status = success
          </text>
          <text
            x={506}
            y={136}
            textAnchor="middle"
            fontSize={9.6}
            fontWeight={700}
            className="fill-emerald-700 font-mono dark:fill-emerald-300"
          >
            sum = 400
          </text>
          <text
            x={506}
            y={162}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            همان تعریف، همان منطقهٔ زمانی
          </text>
          <rect
            x={90}
            y={206}
            width={500}
            height={54}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={238}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            تفاوت = 0  →  خط لوله سالم است
          </text>
          <rect
            x={90}
            y={278}
            width={500}
            height={64}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-700 dark:fill-slate-200"
          >
            اگر تعریف دو طرف یکی نباشد (بازه، وضعیت، حذف)، هشدار بی‌اعتبار می‌شود.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تفاوت غیرصفر → جدول خطا، lag، تعریف گزارش و بازسازی محدودهٔ متأثر
          </text>
          <text
            x={340}
            y={378}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            این سنجهٔ ساده، اعتماد مدیران را بیشتر از داشبورد سرعت و تأخیر جلب کرد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>جمع‌بندی فصل پنجم</Title>
          {[
            'داده به سه شکل می‌رسد: دسته‌ای از فایل، درج ناهمگام، یا جریان از Kafka.',
            'Materialized View روی درج، ستون فقرات تجمیع داده‌های جریانی است؛ نه تضمین رفع تکرار.',
            'CDC مسیر کامل‌تری است، اما مقصد باید تاریخچهٔ نسخه‌دار و بازسازی کنترل‌شده باشد.',
            'در همهٔ مسیرها فرض «حداقل یک بار» و یک سنجهٔ تطبیق با تعریف واحد، پایهٔ اعتماد است.',
          ].map((text, index) => {
            const y = 48 + index * 66
            return (
              <g key={text}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={54}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(index === 3 ? 'ok' : 'idle')}
                />
                <text
                  x={50}
                  y={y + 32}
                  fontSize={8.8}
                  className="fill-slate-800 dark:fill-slate-100"
                >
                  {text}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={372}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            فصل بعدی: کوئری، مدل‌سازی تحلیلی و بهینه‌سازی با EXPLAIN.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
