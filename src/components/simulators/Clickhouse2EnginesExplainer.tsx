import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'replacing-before'
  | 'replacing-after'
  | 'summing-before'
  | 'summing-after'
  | 'aggregating-before'
  | 'aggregating-after'
  | 'collapsing-before'
  | 'collapsing-after'
  | 'versioned'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        <Ltr>ReplacingMergeTree(revision)</Ltr>: تراکنش <Ltr>tx-100</Ltr> دو نسخه
        دارد. <Ltr>revision = 1</Ltr> با وضعیت <Ltr>pending</Ltr> ثبت شده و بعد{' '}
        <Ltr>revision = 2</Ltr> با وضعیت <Ltr>success</Ltr> آمده است. تا وقتی{' '}
        <Ltr>merge</Ltr> اجرا نشود، هر دو ردیف در جدول‌اند و کوئری هر دو را می‌بیند.
      </>
    ),
    mode: 'replacing-before',
  },
  {
    caption: (
      <>
        در زمان <Ltr>merge</Ltr> داخل همان پارتیشن،{' '}
        <Ltr>ReplacingMergeTree(revision)</Ltr> ردیف‌های هم‌کلید کامل{' '}
        <Ltr>ORDER BY</Ltr> را جمع می‌کند و فقط بیشترین نسخه را نگه می‌دارد:{' '}
        <Ltr>tx-100</Ltr> با وضعیت <Ltr>success</Ltr> می‌ماند. زمان merge قطعی نیست؛
        گزارش‌ها باید آخرین نسخه را صریح انتخاب کنند یا با آگاهی از هزینه از{' '}
        <Ltr>FINAL</Ltr> استفاده کنند. تکرار یک revision با محتوای متفاوت هم تعارض
        است، نه چیزی که merge در سکوت حل کند.
      </>
    ),
    mode: 'replacing-after',
  },
  {
    caption: (
      <>
        <Ltr>SummingMergeTree</Ltr>: دو درج برای دقیقهٔ <Ltr>10:42</Ltr> و نوع{' '}
        <Ltr>card</Ltr> رسیده است. هر ردیف مقدار و شمارش جزئی خودش را دارد؛ چون
        هنوز <Ltr>merge</Ltr> انجام نشده، جدول هر دو ردیف را جدا نگه می‌دارد. این
        جدول فقط برای جمع شمارش‌های از قبل یکتاشده است؛ تکرار یک رویداد را تشخیص
        نمی‌دهد.
      </>
    ),
    mode: 'summing-before',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr>، ردیف‌های با کلید یکسان جمع می‌شوند:{' '}
        <Ltr>120 + 80 = 200</Ltr> و <Ltr>3 + 2 = 5</Ltr>. اما بخش‌های ادغام‌نشده
        هنوز جزئی‌اند؛ پس کوئری گزارش باید همیشه با <Ltr>SUM</Ltr> بنویسد تا چه
        بخش‌ها ادغام شده باشند و چه نشده باشند، جواب درست باشد. اگر همان رویداد دو
        بار وارد شود، جمع هم دو برابر می‌شود.
      </>
    ),
    mode: 'summing-after',
  },
  {
    caption: (
      <>
        <Ltr>AggregatingMergeTree</Ltr> حالت تعمیم‌یافتهٔ همان ایده است: به‌جای عدد
        نهایی، «حالت تجمیعی» نگه می‌دارد. یک <Ltr>Materialized View</Ltr> هنگام درج
        بلوک‌های تازه، <Ltr>sumState</Ltr> و <Ltr>countState</Ltr> را در جدول مقصد
        می‌ریزد؛ اینجا دو ردیف حالت برای کلید یکسان داریم. MV دادهٔ قبلی را خودکار
        نمی‌سازد و تغییرات merge جدول خام را عقب‌گرد نمی‌کند.
      </>
    ),
    mode: 'aggregating-before',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr>، حالت‌های هم‌کلید با هم ترکیب می‌شوند:{' '}
        <Ltr>sumState</Ltr>ها جمع و <Ltr>countState</Ltr>ها با هم ادغام می‌شوند.
        گزارش نهایی با <Ltr>sumMerge</Ltr> و <Ltr>countMerge</Ltr> روی جدول کوچک
        اجرا می‌شود. این الگو در سناریوی بانک آرین برای داشبوردها انتخاب شد؛ سودش
        باید با بار نماینده سنجیده شود و تکرار رویداد خام را حذف نمی‌کند.
      </>
    ),
    mode: 'aggregating-after',
  },
  {
    caption: (
      <>
        <Ltr>CollapsingMergeTree(sign)</Ltr>: هر ردیف یک «ردیف وضعیت» با{' '}
        <Ltr>sign = +1</Ltr> یا «ردیف لغو» با <Ltr>sign = -1</Ltr> است. برای تغییر
        وضعیت نشست <Ltr>s-7</Ltr>، ابتدا <Ltr>open +1</Ltr> نوشته شده، بعد همان
        وضعیت با <Ltr>-1</Ltr> لغو و <Ltr>closed +1</Ltr> ثبت شده است. نشست{' '}
        <Ltr>s-8</Ltr> هنوز باز است.
      </>
    ),
    mode: 'collapsing-before',
  },
  {
    caption: (
      <>
        در <Ltr>merge</Ltr>، ردیف‌های <Ltr>+1</Ltr> و <Ltr>-1</Ltr> هم‌کلید یکدیگر
        را خنثی می‌کنند و برای <Ltr>s-7</Ltr> فقط وضعیت <Ltr>closed</Ltr> می‌ماند.
        این خنثی‌سازی به نظم رسیدن ردیف‌ها (+) قبل از (-) وابسته است؛ پیش از merge
        هم باید <Ltr>sum(sign)</Ltr> را در کوئری حساب کنید.
      </>
    ),
    mode: 'collapsing-after',
  },
  {
    caption: (
      <>
        <Ltr>VersionedCollapsingMergeTree(sign, version)</Ltr> همان ایده را با یک
        ستون نسخه کامل می‌کند: ردیف‌های هم‌کلید و هم‌نسخه با علامت‌های مخالف هم را
        خنثی می‌کنند، حتی اگر درج‌ها بی‌ترتیب برسند. جفت نسخهٔ ۱ خنثی می‌شود و
        وضعیت نسخهٔ ۲ می‌ماند.
      </>
    ),
    mode: 'versioned',
  },
  {
    caption: (
      <>
        قاعدهٔ کلی: این خانواده ابزار جمع‌وجور کردن داده در زمان ادغام است، نه
        شبیه‌سازی به‌روزرسانی تراکنشی. اگر درج همیشه <Ltr>append</Ltr> باشد و منطق
        ادغام با منطق گزارش هم‌خوان، همه‌چیز ارزان می‌شود؛ اگر ناچارید مدام به
        کوئری بگویید نسخهٔ درست کدام است، طراحی را بازبینی کنید.
      </>
    ),
    mode: 'rule',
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

interface Row {
  cells: string[]
  mark?: Mark
}

function EngineTable({
  title,
  headers,
  rows,
  highlightedColumn,
  note,
  top = 68,
  rowHeight = 42,
}: {
  title: string
  headers: string[]
  rows: Row[]
  highlightedColumn?: number
  note: string
  top?: number
  rowHeight?: number
}) {
  const colWidth = 600 / headers.length
  const startX = 40
  return (
    <>
      {title ? <Title>{title}</Title> : null}
      <rect
        x={startX}
        y={top}
        width={600}
        height={rowHeight}
        rx={7}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      {headers.map((header, index) => (
        <text
          key={header}
          x={startX + colWidth * index + colWidth / 2}
          y={top + 26}
          textAnchor="middle"
          fontSize={8.5}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = top + 50 + rowIndex * (rowHeight + 7)
        const mark = row.mark ?? 'idle'
        return (
          <g key={`${row.cells.join('-')}-${rowIndex}`}>
            <rect
              x={startX}
              y={y}
              width={600}
              height={rowHeight}
              rx={7}
              strokeWidth={1.2}
              className={boxClass(mark)}
            />
            {row.cells.map((cell, cellIndex) => (
              <g key={cellIndex}>
                {highlightedColumn === cellIndex && mark === 'ok' ? (
                  <rect
                    x={startX + colWidth * cellIndex + 8}
                    y={y + 6}
                    width={colWidth - 16}
                    height={rowHeight - 12}
                    rx={4}
                    strokeWidth={0.9}
                    className={boxClass('active')}
                  />
                ) : null}
                <text
                  x={startX + colWidth * cellIndex + colWidth / 2}
                  y={y + 26}
                  textAnchor="middle"
                  fontSize={8.6}
                  className={
                    mark === 'bad' || mark === 'muted'
                      ? 'fill-slate-400 font-mono dark:fill-slate-500'
                      : 'fill-slate-800 font-mono dark:fill-slate-100'
                  }
                >
                  {cell}
                </text>
              </g>
            ))}
          </g>
        )
      })}
      <text
        x={340}
        y={top + 50 + rows.length * (rowHeight + 7) + 24}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {note}
      </text>
    </>
  )
}

export function Clickhouse2EnginesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="خانوادهٔ MergeTree در زمان merge با داده چه می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسه رفتار ReplacingMergeTree، SummingMergeTree، AggregatingMergeTree، CollapsingMergeTree و VersionedCollapsingMergeTree در زمان merge"
      viewBox="0 0 680 370"
      minWidth={630}
      context={
        <span>
          ReplacingMergeTree(revision) · SummingMergeTree · AggregatingMergeTree ·
          CollapsingMergeTree(sign) · VersionedCollapsingMergeTree(sign, version)
        </span>
      }
      footnote="همهٔ این ادغام‌ها در زمان merge و فقط داخل یک پارتیشن رخ می‌دهند؛ زمانشان قطعی نیست و تا قبل از merge ممکن است ردیف‌های ادغام‌نشده در جدول باشند."
    >
      {snapshot.mode === 'replacing-before' ? (
        <EngineTable
          title="ReplacingMergeTree(revision) — قبل از merge"
          headers={['tx_id', 'revision', 'status']}
          rows={[
            { cells: ['tx-100', '1', 'pending'], mark: 'warn' },
            { cells: ['tx-100', '2', 'success'], mark: 'active' },
            { cells: ['tx-101', '1', 'success'], mark: 'muted' },
          ]}
          note="هر دو نسخهٔ tx-100 در جدول دیده می‌شوند."
        />
      ) : null}

      {snapshot.mode === 'replacing-after' ? (
        <>
          <EngineTable
            title="ReplacingMergeTree(revision) — بعد از merge در همان پارتیشن"
            headers={['tx_id', 'revision', 'status']}
            rows={[
              { cells: ['tx-100', '2', 'success'], mark: 'ok' },
              { cells: ['tx-101', '1', 'success'], mark: 'muted' },
            ]}
            highlightedColumn={2}
            note="برای هر کلید ORDER BY، بیشترین revision می‌ماند."
          />
          <rect
            x={86}
            y={282}
            width={508}
            height={58}
            rx={8}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-amber-800 dark:fill-amber-200"
          >
            FINAL خواندن را گران‌تر می‌کند و مرز پارتیشن را رد نمی‌کند.
          </text>
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-amber-800 dark:fill-amber-200"
          >
            تعارض هم‌نسخه با محتوای متفاوت باید سیاست صریح داشته باشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'summing-before' ? (
        <EngineTable
          title="SummingMergeTree — قبل از merge"
          headers={['minute', 'type', 'amount', 'tx_count']}
          rows={[
            { cells: ['10:42', 'card', '120', '3'], mark: 'warn' },
            { cells: ['10:42', 'card', '80', '2'], mark: 'warn' },
            { cells: ['10:43', 'net', '40', '1'], mark: 'muted' },
          ]}
          note="دو ردیف با کلید (minute, type) هنوز جدا هستند."
        />
      ) : null}

      {snapshot.mode === 'summing-after' ? (
        <EngineTable
          title="SummingMergeTree — بعد از merge"
          headers={['minute', 'type', 'amount', 'tx_count']}
          rows={[
            { cells: ['10:42', 'card', '200', '5'], mark: 'ok' },
            { cells: ['10:43', 'net', '40', '1'], mark: 'muted' },
          ]}
          highlightedColumn={2}
          note="ستون‌های عددی غیرکلیدی جمع شده‌اند: 120+80=200 و 3+2=5."
        />
      ) : null}

      {snapshot.mode === 'aggregating-before' ? (
        <>
          <Title>AggregatingMergeTree — MV حالت‌ها را می‌نویسد</Title>
          <rect
            x={34}
            y={54}
            width={192}
            height={64}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={130}
            y={76}
            textAnchor="middle"
            fontSize={8.8}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            Materialized View
          </text>
          <text
            x={130}
            y={95}
            textAnchor="middle"
            fontSize={7.8}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            sumState(amount) · countState()
          </text>
          <text
            x={130}
            y={110}
            textAnchor="middle"
            fontSize={7.6}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هنگام INSERT روی جدول خام
          </text>
          <path
            d="M230 86 L266 86"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <polygon points="266,80 278,86 266,92" className="fill-primary-500 dark:fill-primary-400" />
          <EngineTable
            title=""
            headers={['minute', 'type', 'amount_sum', 'tx_count']}
            rows={[
              {
                cells: ['10:42', 'card', 'sumState=120', 'countState=3'],
                mark: 'warn',
              },
              {
                cells: ['10:42', 'card', 'sumState=80', 'countState=2'],
                mark: 'warn',
              },
            ]}
            note="جدول مقصد فقط حالت تجمیعی نگه می‌دارد، نه ردیف‌های خام."
            top={128}
            rowHeight={36}
          />
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            الگوی تجمیع مرحله‌ای: دادهٔ خام → جدول حالت کوچک → گزارش سریع
          </text>
          <text
            x={340}
            y={342}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر INSERT تازه یک ردیف حالت جدید می‌سازد؛ ترکیب در merge انجام می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'aggregating-after' ? (
        <>
          <EngineTable
            title="AggregatingMergeTree — ترکیب حالت‌ها در merge"
            headers={['minute', 'type', 'amount_sum', 'tx_count']}
            rows={[
              {
                cells: ['10:42', 'card', 'sumMerge=200', 'countMerge=5'],
                mark: 'ok',
              },
            ]}
            highlightedColumn={2}
            note="حالت‌ها با sumMerge و countMerge خوانده می‌شوند."
          />
          <rect
            x={58}
            y={268}
            width={564}
            height={66}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={294}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-emerald-800 dark:fill-emerald-200"
          >
            SELECT minute, type, sumMerge(amount_sum), countMerge(tx_count)
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            گزارش نهایی روی جدول کوچک و از پیش تجمیع‌شده اجرا می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'collapsing-before' ? (
        <EngineTable
          title="CollapsingMergeTree — قبل از merge"
          headers={['session_id', 'sign', 'state']}
          rows={[
            { cells: ['s-7', '+1', 'open'], mark: 'warn' },
            { cells: ['s-7', '-1', 'open'], mark: 'warn' },
            { cells: ['s-7', '+1', 'closed'], mark: 'active' },
            { cells: ['s-8', '+1', 'open'], mark: 'muted' },
          ]}
          note="+1 ردیف وضعیت و -1 لغو همان وضعیت است."
        />
      ) : null}

      {snapshot.mode === 'collapsing-after' ? (
        <EngineTable
          title="CollapsingMergeTree — بعد از merge"
          headers={['session_id', 'sign', 'state']}
          rows={[
            { cells: ['s-7', '+1', 'closed'], mark: 'ok' },
            { cells: ['s-8', '+1', 'open'], mark: 'muted' },
          ]}
          highlightedColumn={2}
          note="جفت open با +1/-1 خنثی شد؛ وضعیت جدید s-7 می‌ماند."
        />
      ) : null}

      {snapshot.mode === 'versioned' ? (
        <>
          <EngineTable
            title="VersionedCollapsingMergeTree(sign, version)"
            headers={['session_id', 'sign', 'version', 'state']}
            rows={[
              { cells: ['s-9', '+1', '1', 'open'], mark: 'warn' },
              { cells: ['s-9', '-1', '1', 'open'], mark: 'warn' },
              { cells: ['s-9', '+1', '2', 'closed'], mark: 'ok' },
            ]}
            highlightedColumn={3}
            note="جفت هم‌نسخه (+1/-1 با version=1) خنثی می‌شود؛ نسخهٔ ۲ می‌ماند."
          />
          <text
            x={340}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ستون version جفت‌ها را مشخص می‌کند، حتی اگر درج‌ها بی‌ترتیب برسند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>خانوادهٔ MergeTree — هر موتور چه چیزی را در merge جمع می‌کند؟</Title>
          {[
            ['ReplacingMergeTree', 'هم‌کلید یک پارتیشن → بیشترین revision'],
            ['SummingMergeTree', 'هم‌کلید → جمع عددی (بدون حذف تکرار)'],
            ['AggregatingMergeTree', 'هم‌کلید → ترکیب حالت‌ها (بدون حذف تکرار)'],
            ['CollapsingMergeTree', 'ردیف‌های +1/-1 هم‌کلید → خنثی‌سازی'],
            ['VersionedCollapsingMergeTree', 'همان + تطبیق جفت‌ها با version'],
          ].map(([engine, action], index) => {
            const y = 58 + index * 48
            return (
              <g key={engine}>
                <rect
                  x={34}
                  y={y}
                  width={612}
                  height={38}
                  rx={7}
                  strokeWidth={1.2}
                  className={boxClass(index === 4 ? 'ok' : 'idle')}
                />
                <text
                  x={48}
                  y={y + 24}
                  fontSize={8.8}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {engine}
                </text>
                <text
                  x={632}
                  y={y + 24}
                  textAnchor="end"
                  fontSize={8.8}
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {action}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ادغام = جمع‌وجور کردن فیزیکی در پس‌زمینه، نه شبیه‌سازی به‌روزرسانی تراکنشی
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
