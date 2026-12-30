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
  | 'wrong-sum'
  | 'replacing'
  | 'merge'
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
        <Ltr>100</Ltr> را ثبت کرده و جدول مقصد خالی است. از اینجا مسیر «حداقل یک
        بار» را دنبال می‌کنیم: هر پیام حتماً نوشته می‌شود، اما ممکن است دوباره هم
        نوشته شود.
      </>
    ),
    mode: 'start',
  },
  {
    caption: (
      <>
        مصرف‌کننده بلوک اول یعنی offsetهای <Ltr>101</Ltr> تا <Ltr>103</Ltr> را
        می‌خواند، ویو سه ردیف (۱۲۰، ۸۰، ۴۰) را در <Ltr>part_1</Ltr> می‌نویسد و بعد
        offset <Ltr>103</Ltr> را ثبت می‌کند. جدول مقصد سه ردیف و جمع ۲۴۰ دارد؛ دو
        پیام هنوز در تاپیک باقی مانده‌اند، پس عقب‌ماندگی مصرف‌کننده ۲ است.
      </>
    ),
    mode: 'first-block',
  },
  {
    caption: (
      <>
        مصرف‌کننده بلوک دوم یعنی offsetهای <Ltr>104</Ltr> و <Ltr>105</Ltr> را
        می‌خواند، ردیف‌های ۶۰ و ۱۰۰ را در <Ltr>part_2</Ltr> می‌نویسد و پیش از ثبت
        offset از کار می‌افتد. داده در جدول مقصد نشسته (جمع ۴۰۰) اما offset ثبت‌شده
        هنوز <Ltr>103</Ltr> است؛ فاصلهٔ بین «نوشتن داده» و «ثبت offset» همان نقطه‌ای
        است که تکرار از آن می‌آید.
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
        <Ltr>105</Ltr> ثبت می‌شود. عقب‌ماندگی حالا صفر است، اما جدول هفت ردیف و جمع
        ۵۶۰ دارد: lag صفر به معنای درستی داده نیست.
      </>
    ),
    mode: 'replay',
  },
  {
    caption: (
      <>
        اگر یک <Ltr>SummingMergeTree</Ltr> از پیش تجمیع‌شده داشته باشیم و ویو همان
        جمع‌ها را بنویسد، تکرار بدتر می‌شود: merge دوباره ۶۰ و ۱۰۰ را به جمع اضافه
        می‌کند و گزارش ۵۶۰ نشان می‌دهد. <Ltr>SummingMergeTree</Ltr> ضدتکرار نیست؛
        برای تحمل تکرار باید کلید منطقی یکتا داشته باشیم که ردیف تکراری را روی هم
        بیندازد، نه جمعش کند.
      </>
    ),
    mode: 'wrong-sum',
  },
  {
    caption: (
      <>
        طراحی درست برای تحمل تکرار: جدول مقصد <Ltr>ReplacingMergeTree(version)</Ltr>{' '}
        با کلید <Ltr>tx_id</Ltr> باشد تا ردیف‌های تکراری یک شناسه روی هم بیفتند.
        تا قبل از merge هنوز هفت ردیف داریم، اما کوئری گزارش با{' '}
        <Ltr>FINAL</Ltr> (یا <Ltr>argMax</Ltr> بر اساس نسخه) پنج ردیف و جمع ۴۰۰
        می‌دهد. هرچه گزارش‌ها درست‌تر، تکرار در ذخیره‌سازی قابل تحمل‌تر.
      </>
    ),
    mode: 'replacing',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr> پس‌زمینه، ردیف‌های هم‌کلید جمع می‌شوند و جدول به پنج ردیف
        با جمع ۴۰۰ برمی‌گردد. اما گزارش نباید منتظر merge بماند؛ قبل از merge هم
        باید با <Ltr>FINAL</Ltr> یا <Ltr>argMax</Ltr> جواب درست را بدهد. حالا
        می‌توانیم پایش را ببینیم: lag و جدول خطا و تطبیق شبانه.
      </>
    ),
    mode: 'merge',
  },
  {
    caption: (
      <>
        پایش سه بخش دارد. در سمت <Ltr>Kafka</Ltr>، عقب‌ماندگی مصرف‌کننده یعنی فاصلهٔ
        آخرین offset ثبت‌شده تا انتهای تاپیک؛ اینجا lag صفر است. در سمت{' '}
        <Ltr>ClickHouse</Ltr>، <Ltr>system.kafka_consumers</Ltr> وضعیت مصرف‌کننده و
        جدول خطا پیام‌های ردشده را نشان می‌دهد. و در سمت جدول مقصد، فقط مقایسه با
        منبع است که می‌گوید داده درست است یا نه؛ چون lag صفر بود و باز هم تکرار
        داشتیم.
      </>
    ),
    mode: 'monitoring',
  },
  {
    caption: (
      <>
        شغل شبانهٔ تطبیق بانک آرین جمع مبلغ روز کاری قبل را در{' '}
        <Ltr>PostgreSQL</Ltr> با جمع مبلغ در <Ltr>ClickHouse</Ltr> مقایسه می‌کند:
        منبع ۴۰۰ و مقصد با <Ltr>FINAL</Ltr> هم ۴۰۰، پس تفاوت صفر و خط لوله سالم
        است. اگر همان‌طور خام جمع می‌زدیم ۵۶۰ می‌شد و تفاوت ۱۶۰ ما را به بررسی جدول
        خطا و lag می‌فرستاد. همین سنجهٔ ساده بیشتر از هر داشبورد سرعت، اعتماد
        مدیران را جلب کرد.
      </>
    ),
    mode: 'reconcile',
  },
  {
    caption: (
      <>
        فصل پنجم اینجا جمع می‌شود: داده به سه شکل می‌رسد، دسته‌ای از فایل، ناهمگام،
        یا جریانی از <Ltr>Kafka</Ltr>. <Ltr>Materialized View</Ltr> روی درج ستون
        فقرات تجمیع است، <Ltr>CDC</Ltr> مسیر کامل‌تری برای پایگاه تراکنشی است، و در
        همهٔ این‌ها فرض «حداقل یک بار» و یک سنجهٔ تطبیق ساده پایهٔ اعتماد عملیاتی
        است.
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
  amount: number
  mark?: Mark
}

function DestTable({ rows }: { rows: DestRow[] }) {
  const x = 424
  const width = 228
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
        analytics.tx · ReplacingMergeTree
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
      <text
        x={x + 68}
        y={top + 14}
        textAnchor="middle"
        fontSize={7.2}
        fontWeight={700}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        tx_id
      </text>
      <text
        x={x + 170}
        y={top + 14}
        textAnchor="middle"
        fontSize={7.2}
        fontWeight={700}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        amount
      </text>
      {rows.map((row, index) => {
        const y = top + rowHeight + 4 + index * (rowHeight + 3)
        return (
          <g key={`${row.tx}-${index}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={rowHeight}
              rx={4}
              strokeWidth={1}
              className={boxClass(row.mark ?? 'idle')}
            />
            <text
              x={x + 68}
              y={y + 14}
              textAnchor="middle"
              fontSize={7.3}
              className="fill-slate-800 font-mono dark:fill-slate-100"
            >
              {row.tx}
            </text>
            <text
              x={x + 170}
              y={y + 14}
              textAnchor="middle"
              fontSize={7.3}
              className="fill-slate-800 font-mono dark:fill-slate-100"
            >
              {row.amount}
            </text>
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

function PartsPanel({
  parts,
  totalRows,
  totalSum,
  mark = 'idle',
}: {
  parts: string[]
  totalRows: number
  totalSum: number
  mark?: Mark
}) {
  return (
    <>
      <text
        x={28}
        y={196}
        fontSize={8.2}
        fontWeight={700}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        parts
      </text>
      {parts.map((part, index) => {
        const y = 204 + index * 28
        return (
          <g key={part}>
            <rect
              x={28}
              y={y}
              width={356}
              height={22}
              rx={5}
              strokeWidth={1}
              className={boxClass(index === parts.length - 1 ? mark : 'idle')}
            />
            <text
              x={206}
              y={y + 15}
              textAnchor="middle"
              fontSize={7.4}
              className="fill-slate-700 font-mono dark:fill-slate-200"
            >
              {part}
            </text>
          </g>
        )
      })}
      <rect
        x={28}
        y={296}
        width={356}
        height={44}
        rx={8}
        strokeWidth={1.2}
        className={boxClass(mark)}
      />
      <text
        x={206}
        y={323}
        textAnchor="middle"
        fontSize={8.2}
        fontWeight={700}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {`rows = ${totalRows}  ·  raw SUM = ${totalSum}`}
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
      figureLabel="سناریوی نوشتن داده، خطا پیش از ثبت offset، تکرار پیام، تحمل تکرار با ReplacingMergeTree و تطبیق شبانه"
      viewBox="0 0 680 420"
      minWidth={630}
      context={
        <span>
          at-least-once · committed offset · replay · ReplacingMergeTree(version) ·
          FINAL · lag · reconciliation
        </span>
      }
      footnote="اعداد مبلغ به هزار تومان و برای پنج تراکنش یک روز کاری فرض شده‌اند؛ جمع درست ۴۰۰ است."
    >
      {snapshot.mode === 'start' ? (
        <>
          <Title>شروع: پنج پیام منتظر، جدول مقصد خالی</Title>
          <TopicStrip marks={{}} />
          <CommitBox offset={100} lag={5} note="آمادهٔ خواندن offset 101 تا 105" />
          <DestTable rows={[]} />
          <PartsPanel parts={[]} totalRows={0} totalSum={0} />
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
            جمع درست روز ۴۰۰ است؛ هدف رساندن هر پنج پیام به جدول مقصد بدون گم شدن هیچ‌کدام.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'first-block' ? (
        <>
          <Title>بلوک اول خوانده و ثبت شد</Title>
          <TopicStrip
            marks={{ 101: 'muted', 102: 'muted', 103: 'muted' }}
          />
          <CommitBox
            offset={103}
            lag={2}
            note="بلوک 101 تا 103 نوشته و offset ثبت شد"
            mark="ok"
          />
          <DestTable
            rows={[
              { tx: 'tx-101', amount: 120, mark: 'ok' },
              { tx: 'tx-102', amount: 80, mark: 'ok' },
              { tx: 'tx-103', amount: 40, mark: 'ok' },
            ]}
          />
          <PartsPanel
            parts={['part_1 · 3 rows · sum 240']}
            totalRows={3}
            totalSum={240}
            mark="ok"
          />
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
            rows={[
              { tx: 'tx-101', amount: 120, mark: 'idle' },
              { tx: 'tx-102', amount: 80, mark: 'idle' },
              { tx: 'tx-103', amount: 40, mark: 'idle' },
              { tx: 'tx-104', amount: 60, mark: 'warn' },
              { tx: 'tx-105', amount: 100, mark: 'warn' },
            ]}
          />
          <PartsPanel
            parts={[
              'part_1 · 3 rows · sum 240',
              'part_2 · 2 rows · sum 160 (offset ثبت نشد)',
            ]}
            totalRows={5}
            totalSum={400}
            mark="warn"
          />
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
            داده در مقصد است اما Kafka هنوز فکر می‌کند offset 103 آخرین نقطهٔ ثبت‌شده است.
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
            rows={[
              { tx: 'tx-101', amount: 120, mark: 'idle' },
              { tx: 'tx-102', amount: 80, mark: 'idle' },
              { tx: 'tx-103', amount: 40, mark: 'idle' },
              { tx: 'tx-104', amount: 60, mark: 'warn' },
              { tx: 'tx-105', amount: 100, mark: 'warn' },
              { tx: 'tx-104', amount: 60, mark: 'bad' },
              { tx: 'tx-105', amount: 100, mark: 'bad' },
            ]}
          />
          <PartsPanel
            parts={[
              'part_1 · 3 rows · sum 240',
              'part_2 · 2 rows · sum 160',
              'part_3 · 2 rows · sum 160 (تکراری)',
            ]}
            totalRows={7}
            totalSum={560}
            mark="bad"
          />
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
            lag صفر است، اما جدول هفت ردیف دارد و جمع خام ۵۶۰ شده است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'wrong-sum' ? (
        <>
          <Title>الگوی غلط: SummingMergeTree ضدتکرار نیست</Title>
          <rect
            x={28}
            y={52}
            width={624}
            height={96}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={48}
            y={80}
            fontSize={8.8}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            Kafka replay → MV aggregates again → SummingMergeTree adds again
          </text>
          <text
            x={48}
            y={106}
            fontSize={8.3}
            className="fill-slate-700 dark:fill-slate-200"
          >
            part_1: card 240 · part_2: card 160 · part_3: card 160 (replay)
          </text>
          <text
            x={48}
            y={132}
            fontSize={8.3}
            className="fill-rose-700 dark:fill-rose-300"
          >
            merge → 240 + 160 + 160 = 560 به‌جای ۴۰۰
          </text>
          <rect
            x={80}
            y={178}
            width={520}
            height={72}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={206}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-800 dark:fill-slate-100"
          >
            جمع‌پذیر بودن جدول، تکرار را حل نمی‌کند؛ آن را جمع می‌زند.
          </text>
          <text
            x={340}
            y={230}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            باید یک کلید منطقی یکتا وجود داشته باشد که ردیف تکراری را جایگزین کند، نه جمع.
          </text>
          <rect
            x={80}
            y={278}
            width={520}
            height={72}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={306}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-emerald-900 dark:fill-emerald-100"
          >
            ReplacingMergeTree(version) ORDER BY tx_id
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ردیف‌های 104 و 105 با همان tx_id و version روی هم می‌افتند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'replacing' ? (
        <>
          <Title>تحمل تکرار: کلید منطقی و ReplacingMergeTree</Title>
          <DestTable
            rows={[
              { tx: 'tx-101', amount: 120, mark: 'idle' },
              { tx: 'tx-102', amount: 80, mark: 'idle' },
              { tx: 'tx-103', amount: 40, mark: 'idle' },
              { tx: 'tx-104', amount: 60, mark: 'warn' },
              { tx: 'tx-105', amount: 100, mark: 'warn' },
              { tx: 'tx-104', amount: 60, mark: 'bad' },
              { tx: 'tx-105', amount: 100, mark: 'bad' },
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
            SELECT sum(amount) FROM analytics.tx FINAL
          </text>
          <text
            x={44}
            y={168}
            fontSize={8.4}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            FINAL: 5 rows · sum = 400  ✓
          </text>
          <text
            x={44}
            y={190}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            گزارش با FINAL یا argMax(max, version) همیشه آخرین نسخه را می‌بیند.
          </text>
          <text
            x={44}
            y={212}
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ذخیره‌سازی هنوز تکراری است؛ ولی گزارش به آن حساس نیست.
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
            SELECT sum(amount) FROM analytics.tx
          </text>
          <text
            x={44}
            y={300}
            fontSize={8.4}
            className="fill-rose-700 font-mono dark:fill-rose-300"
          >
            بدون FINAL: 7 rows · sum = 560  ✗
          </text>
          <text
            x={44}
            y={318}
            fontSize={8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            کوئری‌های گزارش نباید نسخه‌های قبل از merge را با هم بشمارند.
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
            گزارش را طوری بنویسید که به وجود ردیف تکراری حساس نباشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merge' ? (
        <>
          <Title>بعد از merge: ذخیره‌سازی هم تمیز شد</Title>
          <DestTable
            rows={[
              { tx: 'tx-101', amount: 120, mark: 'ok' },
              { tx: 'tx-102', amount: 80, mark: 'ok' },
              { tx: 'tx-103', amount: 40, mark: 'ok' },
              { tx: 'tx-104', amount: 60, mark: 'ok' },
              { tx: 'tx-105', amount: 100, mark: 'ok' },
            ]}
          />
          <PartsPanel
            parts={['part_merged · 5 rows · sum 400']}
            totalRows={5}
            totalSum={400}
            mark="ok"
          />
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
            merge ردیف‌های هم‌کلید را یکی کرد؛ اما زمان merge تضمینی نیست، پس گزارش همچنان باید مقاوم باشد.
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
              line2: 'اینجا lag = 0 است؛ اگر پیوسته رشد کند، ظرفیت یا دسته‌بندی را بررسی کنید.',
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
              line1: 'جمع مبلغ یا تعداد ردیف PostgreSQL با ClickHouse در بازهٔ مشخص',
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
            PostgreSQL · منبع
          </text>
          <text
            x={174}
            y={110}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            روز کاری قبل · ۵ تراکنش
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
            با پرس‌وجوی مستقیم روی جدول تراکنش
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
            ClickHouse · مقصد با FINAL
          </text>
          <text
            x={506}
            y={110}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            SELECT sum(amount) FROM tx FINAL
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
            تکراری‌ها با کلید tx_id جمع شده‌اند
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
            اگر همین مقایسه بدون FINAL انجام می‌شد: 560 در برابر 400
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تفاوت غیرصفر → بررسی جدول خطا و lag و تکراری‌ها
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
            'Materialized View روی درج، ستون فقرات تجمیع داده‌های جریانی است.',
            'CDC مسیر کامل‌تری است، اما جدول مقصد باید نسخه‌پذیر و تکرارپذیر باشد.',
            'در همهٔ مسیرها فرض «حداقل یک بار» و یک سنجهٔ تطبیق ساده، پایهٔ اعتماد است.',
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
