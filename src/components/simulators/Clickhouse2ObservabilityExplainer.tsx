import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'parts-table'
  | 'parts-query'
  | 'merges'
  | 'mutations'
  | 'dashboard'
  | 'nightly'
  | 'rules'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        <Ltr>system.parts</Ltr> برای هر <Ltr>part</Ltr> هر جدول یک ردیف دارد: نام
        جدول و بخش، تعداد ردیف‌ها، حجم روی دیسک و حجم بازشده در حافظه. ستون{' '}
        <Ltr>active</Ltr> نشان می‌دهد بخش فعال است یا نشان‌دار برای حذف؛ بخش‌هایی
        که در حال ادغام‌اند در <Ltr>system.merges</Ltr> دیده می‌شوند. این جدول اولین
        جایی است که برای بررسی سلامت جدول سراغش می‌روید.
      </>
    ),
    mode: 'parts-table',
  },
  {
    caption: (
      <>
        یک کوئری ساده تعداد بخش‌های فعال را به تفکیک جدول و پارتیشن می‌شمارد: در
        این نمونه برای <Ltr>tx</Ltr> فقط ۲ بخش می‌بینیم، اما برای جدول لاگ{' '}
        <Ltr>logs</Ltr> عدد ۴۸ است. این عدد به‌تنهایی هشدار نیست؛ باید دید در چند
        پارتیشن است، بخش‌ها چقدر بزرگ‌اند و آیا بعد از درج شبانه پایین می‌آید. عدد
        ماندگار همراه با بخش‌های خرد نشانهٔ درج ریز یا merge عقب‌افتاده است.
      </>
    ),
    mode: 'parts-query',
  },
  {
    caption: (
      <>
        <Ltr>system.merges</Ltr> کارهای ادغام در حال اجرا را نشان می‌دهد: کدام بخش‌ها
        با هم ادغام می‌شوند، چه مدتی است در جریان‌اند و چه نسبتی از کار انجام شده.
        در ساعات اوج درج، پر بودن این جدول طبیعی است؛ اما اگر همیشه پر باشد و
        بخش‌ها همچنان خرد بمانند، یا درج‌ها خیلی ریزند یا ظرفیت ادغام کم است.
      </>
    ),
    mode: 'merges',
  },
  {
    caption: (
      <>
        <Ltr>system.mutations</Ltr> کارهای بازنویسی را با وضعیت پیشرفتشان فهرست
        می‌کند. وقتی کسی از تیم یک <Ltr>mutation</Ltr> سنگین اجرا کرده و فراموش
        کرده، همین جدول شما را نجات می‌دهد: <Ltr>parts_to_do</Ltr> و{' '}
        <Ltr>is_done</Ltr> نشان می‌دهند کار هنوز در جریان است.
      </>
    ),
    mode: 'mutations',
  },
  {
    caption: (
      <>
        برای بانک آرین سه کوئری پایش ثابت تعریف شد و روی داشبورد قرار گرفت: تعداد
        بخش‌های فعال هر جدول و پارتیشن، تعداد ادغام‌های در حال اجرا در کل سرور، و
        حجم دیسک جدول‌ها بر حسب ماه. سه عدد ثابت که هم DevOps و هم مدیران را روی یک تصویر از
        وضعیت جدول‌ها نگه می‌دارد.
      </>
    ),
    mode: 'dashboard',
  },
  {
    caption: (
      <>
        این منحنی یک نمونهٔ فرضی است: بعد از درج شبانهٔ لاگ‌ها تعداد بخش‌ها بالا
        می‌رود و تا صبح با ادغام‌ها فروکش می‌کند. در عمل باید خط پایهٔ محیط خودتان را
        از چند روز یا هفته بگیرید؛ همین مقایسهٔ روند است که نشان می‌دهد صبر کردن
        برای merge طبیعی است یا بخش‌ها ماندگار و مشکل‌ساز شده‌اند.
      </>
    ),
    mode: 'nightly',
  },
  {
    caption: (
      <>
        سه عادت پایش روزمره: روند بخش‌های فعال هر پارتیشن را ببینید،{' '}
        <Ltr>system.merges</Ltr> را در اوج بار بررسی کنید، و <Ltr>system.mutations</Ltr>{' '}
        را برای کارهای فراموش‌شده بگردید. مشاهده بخشی از کار روزمرهٔ DevOps است، اما
        هر عدد باید به یک تصمیم وصل باشد: دسته‌بندی، ظرفیت یا پذیرش وضعیت فعلی.
      </>
    ),
    mode: 'rules',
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

function DataTable({
  title,
  headers,
  rows,
}: {
  title: string
  headers: string[]
  rows: { cells: string[]; mark?: Mark }[]
}) {
  const colWidth = 620 / headers.length
  const startX = 30
  const top = 58
  const rowHeight = 38
  return (
    <>
      <Title>{title}</Title>
      <rect
        x={startX}
        y={top}
        width={620}
        height={rowHeight}
        rx={7}
        strokeWidth={1.2}
        className={boxClass('idle')}
      />
      {headers.map((header, index) => (
        <text
          key={header}
          x={startX + colWidth * index + colWidth / 2}
          y={top + 24}
          textAnchor="middle"
          fontSize={8.3}
          fontWeight={700}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {header}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const y = top + 46 + rowIndex * (rowHeight + 6)
        return (
          <g key={`${row.cells.join('-')}-${rowIndex}`}>
            <rect
              x={startX}
              y={y}
              width={620}
              height={rowHeight}
              rx={7}
              strokeWidth={1.2}
              className={boxClass(row.mark ?? 'idle')}
            />
            {row.cells.map((cell, cellIndex) => (
              <text
                key={cellIndex}
                x={startX + colWidth * cellIndex + colWidth / 2}
                y={y + 24}
                textAnchor="middle"
                fontSize={8.2}
                className={
                  row.mark === 'muted'
                    ? 'fill-slate-400 font-mono dark:fill-slate-500'
                    : 'fill-slate-800 font-mono dark:fill-slate-100'
                }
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

export function Clickhouse2ObservabilityExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="از کجا بفهمیم پشت صحنهٔ MergeTree سالم است؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جدول‌های سیستمی system.parts، system.merges و system.mutations، سه کوئری پایش ثابت و منحنی شبانه تعداد بخش‌های فعال"
      viewBox="0 0 680 370"
      minWidth={630}
      context={
        <span>
          system.parts · system.merges · system.mutations · active parts by table
          · merges running · disk by month
        </span>
      }
      footnote="ستون‌های جدول‌های سیستمی بین نسخه‌های ClickHouse ممکن است تفاوت‌های جزئی داشته باشند؛ نام‌های اصلی و معنای active پایدارند. اعداد نمودار فرضی‌اند."
    >
      {snapshot.mode === 'parts-table' ? (
        <>
          <DataTable
            title="SELECT table, name, rows, bytes_on_disk, active FROM system.parts"
            headers={['table', 'name', 'rows', 'bytes_on_disk', 'active']}
            rows={[
              { cells: ['tx', 'part_1_4_2', '12,000', '4.2 MiB', '1'], mark: 'ok' },
              { cells: ['tx', 'part_3_3_0', '5,000', '1.8 MiB', '1'], mark: 'ok' },
              { cells: ['logs', 'part_7_9_1', '8,400,000', '1.1 GiB', '1'], mark: 'warn' },
              { cells: ['logs', 'part_8_10_1', '6,200,000', '0.9 GiB', '1'], mark: 'warn' },
              { cells: ['tx', 'part_1_3_1', '9,800', '3.4 MiB', '0'], mark: 'muted' },
            ]}
          />
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            active = 1 بخش فعال است؛ active = 0 نشان‌دار برای حذف بعد از پایان
            خواننده‌ها.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'parts-query' ? (
        <>
          <Title>تعداد بخش‌های فعال هر جدول</Title>
          <rect
            x={50}
            y={54}
            width={580}
            height={86}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={70}
            y={80}
            fontSize={8.8}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            SELECT table, partition, count() AS active_parts
          </text>
          <text
            x={70}
            y={102}
            fontSize={8.8}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            FROM system.parts
          </text>
          <text
            x={70}
            y={124}
            fontSize={7.8}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            WHERE database = &apos;analytics&apos; AND active
            GROUP BY table, partition
          </text>
          <rect
            x={120}
            y={164}
            width={440}
            height={48}
            rx={7}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={340}
            y={194}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            tx → 2 active parts
          </text>
          <rect
            x={120}
            y={222}
            width={440}
            height={48}
            rx={7}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={252}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-amber-800 font-mono dark:fill-amber-200"
          >
            logs → 48 active parts
          </text>
          <text
            x={340}
            y={304}
            textAnchor="middle"
            fontSize={9.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            عدد ماندگار و بخش‌های خرد نشانهٔ درج ریز یا merge عقب‌افتاده است؛
          </text>
          <text
            x={340}
            y={322}
            textAnchor="middle"
            fontSize={9.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            یک عدد تنها بدون روند و تعداد پارتیشن، تصمیم نمی‌سازد.
          </text>
          <text
            x={340}
            y={346}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 dark:fill-slate-400"
          >
            این جدول اولین جای بررسی سلامت جدول است.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'merges' ? (
        <>
          <DataTable
            title="SELECT table, result_part_name, elapsed, progress FROM system.merges"
            headers={['table', 'result_part_name', 'elapsed', 'progress', 'rows_read']}
            rows={[
              {
                cells: ['logs', 'part_7_10_2', '12.4 s', '0.63', '14.6M'],
                mark: 'active',
              },
              {
                cells: ['tx', 'part_1_5_2', '2.1 s', '0.91', '17,000'],
                mark: 'ok',
              },
            ]}
          />
          <rect
            x={50}
            y={214}
            width={580}
            height={78}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={340}
            y={240}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-amber-800 dark:fill-amber-200"
          >
            پر بودن در ساعات اوج درج طبیعی است
          </text>
          <text
            x={340}
            y={266}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            اما پر بودن همیشگی همراه با بخش‌های خرد = درج‌های خیلی ریز
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر ردیف نشان می‌دهد کدام بخش‌ها با چه پیشرفتی در حال ادغام‌اند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'mutations' ? (
        <>
          <DataTable
            title="SELECT mutation_id, command, parts_to_do, is_done FROM system.mutations"
            headers={['mutation_id', 'command', 'parts_to_do', 'is_done']}
            rows={[
              {
                cells: ['mutation_42', 'DELETE WHERE id = 9823411', '3', '0'],
                mark: 'warn',
              },
              {
                cells: ['mutation_41', 'UPDATE status = ...', '0', '1'],
                mark: 'muted',
              },
            ]}
          />
          <rect
            x={50}
            y={214}
            width={580}
            height={78}
            rx={9}
            strokeWidth={1.4}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={240}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-rose-800 dark:fill-rose-200"
          >
            mutation_42 هنوز سه بخش باقی دارد
          </text>
          <text
            x={340}
            y={266}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 dark:fill-slate-200"
          >
            اگر کسی اجرایش کرده و فراموش کرده، همین جدول نجاتتان می‌دهد.
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ستون latest_fail_reason هم خطای کارهای ناموفق را نشان می‌دهد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'dashboard' ? (
        <>
          <Title>سه کوئری پایش ثابت روی داشبورد بانک آرین</Title>
          {[
            {
              title: 'بخش‌های فعال هر جدول',
              lines: [
                'SELECT table, partition,',
                '  count() AS active_parts',
                'FROM system.parts',
                'WHERE active',
                'GROUP BY table, partition',
              ],
              mark: 'ok' as Mark,
            },
            {
              title: 'ادغام‌های در حال اجرا',
              lines: [
                'SELECT table, count()',
                'FROM system.merges',
                'GROUP BY table',
                'ORDER BY 2 DESC',
              ],
              mark: 'active' as Mark,
            },
            {
              title: 'حجم دیسک بر حسب ماه',
              lines: [
                'SELECT table, partition,',
                '  sum(bytes_on_disk)',
                'FROM system.parts',
                'WHERE active',
                'GROUP BY table, partition',
              ],
              mark: 'ok' as Mark,
            },
          ].map((card, index) => {
            const x = 30 + index * 212
            return (
              <g key={card.title}>
                <rect
                  x={x}
                  y={62}
                  width={196}
                  height={216}
                  rx={9}
                  strokeWidth={1.4}
                  className={boxClass(card.mark)}
                />
                <text
                  x={x + 98}
                  y={88}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  className="fill-slate-900 dark:fill-slate-100"
                >
                  {card.title}
                </text>
                {card.lines.map((line, lineIndex) => (
                  <text
                    key={lineIndex}
                    x={x + 12}
                    y={118 + lineIndex * 20}
                    fontSize={7.5}
                    className="fill-slate-700 font-mono dark:fill-slate-200"
                  >
                    {line}
                  </text>
                ))}
              </g>
            )
          })}
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هر سه روی داشبورد؛ یک تصویر مشترک برای DevOps و مدیران
          </text>
          <text
            x={340}
            y={342}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            حجم دیسک به تفکیک پارتیشن؛ شامل بخش‌های غیرفعال و فضای موقت نیست.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'nightly' ? (
        <>
          <Title>منحنی شبانهٔ فرضی: تعداد بخش‌های فعال در یک شب نمونه</Title>
          <line
            x1={70}
            y1={250}
            x2={630}
            y2={250}
            strokeWidth={1.2}
            className="stroke-slate-400 dark:stroke-slate-600"
          />
          <line
            x1={70}
            y1={70}
            x2={70}
            y2={250}
            strokeWidth={1.2}
            className="stroke-slate-400 dark:stroke-slate-600"
          />
          {[
            ['00:00', 0],
            ['02:00', 2],
            ['04:00', 4],
            ['06:00', 6],
            ['08:00', 8],
          ].map(([label, tick]) => (
            <text
              key={label}
              x={70 + (tick as number) * 68}
              y={270}
              textAnchor="middle"
              fontSize={8}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              {label}
            </text>
          ))}
          <text
            x={40}
            y={82}
            fontSize={8}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            80
          </text>
          <text
            x={40}
            y={166}
            fontSize={8}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            40
          </text>
          <text
            x={40}
            y={250}
            fontSize={8}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            0
          </text>
          <line
            x1={70}
            y1={118}
            x2={630}
            y2={118}
            strokeWidth={1}
            strokeDasharray="5 4"
            className="stroke-amber-400 dark:stroke-amber-500"
          />
          <text
            x={622}
            y={112}
            textAnchor="end"
            fontSize={8}
            className="fill-amber-700 dark:fill-amber-300"
          >
            مرز هشدار
          </text>
          <polyline
            points="70,232 138,202 206,100 274,136 342,182 410,210 478,226 546,234 614,237"
            fill="none"
            strokeWidth={2.2}
            className={edgeClass(true)}
          />
          {[
            [70, 232],
            [138, 202],
            [206, 100],
            [274, 136],
            [342, 182],
            [410, 210],
            [478, 226],
            [546, 234],
            [614, 237],
          ].map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={3.2}
              className="fill-primary-500 dark:fill-primary-400"
            />
          ))}
          <text
            x={198}
            y={88}
            fontSize={8.5}
            className="fill-amber-700 dark:fill-amber-300"
          >
            درج شبانهٔ لاگ‌ها
          </text>
          <text
            x={360}
            y={166}
            fontSize={8.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            mergeها تا صبح تعداد بخش‌ها را پایین می‌آورند
          </text>
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اوج بخش‌ها بعد از درج دسته‌ای طبیعی است؛ مهم این است که تا صبح فروکش
            کند.
          </text>
          <text
            x={340}
            y={344}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            همین منحنی به مدیران نشان می‌دهد «پس‌زمینه» یعنی چه.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rules' ? (
        <>
          <Title>سه عادت پایش روزمره</Title>
          {[
            {
              title: 'بخش‌های فعال هر پارتیشن',
              body: 'اگر تعداد ماندگار بالا رفت و بخش‌ها خرد ماندند، دسته‌بندی یا ظرفیت merge را بررسی کنید.',
              mark: 'ok' as Mark,
            },
            {
              title: 'ادغام‌های در حال اجرا',
              body: 'در اوج بار طبیعی است؛ همیشگی بودن همراه با بخش‌های خرد یعنی دسته‌های درج خیلی ریزند.',
              mark: 'active' as Mark,
            },
            {
              title: 'mutationهای باز',
              body: 'کارهای سنگین فراموش‌شده را در system.mutations پیدا کنید و دلیل تکرار mutationها را بازبینی کنید.',
              mark: 'warn' as Mark,
            },
          ].map((row, index) => {
            const y = 58 + index * 82
            return (
              <g key={row.title}>
                <rect
                  x={34}
                  y={y}
                  width={612}
                  height={68}
                  rx={9}
                  strokeWidth={1.4}
                  className={boxClass(row.mark)}
                />
                <text
                  x={52}
                  y={y + 26}
                  fontSize={9.5}
                  fontWeight={700}
                  className="fill-slate-900 dark:fill-slate-100"
                >
                  {row.title}
                </text>
                <text
                  x={52}
                  y={y + 50}
                  fontSize={8.8}
                  className="fill-slate-600 dark:fill-slate-300"
                >
                  {row.body}
                </text>
              </g>
            )
          })}
          <text
            x={340}
            y={326}
            textAnchor="middle"
            fontSize={9.5}
            className="fill-slate-600 dark:fill-slate-300"
          >
            مشاهده بخشی از کار روزمرهٔ DevOps است، نه کاری فقط برای وقت بروز مشکل.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
