import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'parts' | 'system-parts' | 'describe'

interface Part {
  name: string
  rows: number
  granules: number
  mark: Mark
}

interface Snapshot {
  caption: ReactNode
  mode: Mode
  parts: Part[]
  callout?: string
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول تراکنش‌های بانک آرین با <Ltr>MergeTree</Ltr> ساخته شد:{" "}
        <Ltr>ORDER BY (branch, tx_date, tx_type)</Ltr>، پارتیشن ماهانه و ستون‌هایی با
        نوع‌های دقیق. جدول تازه است و هنوز هیچ داده‌ای ندارد؛ پس هیچ{' '}
        <Ltr>part</Ltr>ی هم روی دیسک نیست.
      </>
    ),
    mode: 'parts',
    parts: [],
  },
  {
    caption: (
      <>
        اولین درج دسته‌ای با ۱۰۰۰ ردیف انجام شد. حالا جدول روی دیسک یک شیء واحد
        نیست: یک <Ltr>part</Ltr> به نام <Ltr>part_1_1_0</Ltr> داریم که ۱۰۰۰ ردیف و
        یک گرنول دارد. هر <Ltr>part</Ltr> بازه‌ای از کلید مرتب‌سازی را پوشش
        می‌دهد.
      </>
    ),
    mode: 'parts',
    parts: [{ name: 'part_1_1_0', rows: 1000, granules: 1, mark: 'active' }],
  },
  {
    caption: (
      <>
        درج دسته‌ای دوم با ۱۰۰۰ ردیف دیگر، یک <Ltr>part</Ltr> جدید ساخت:{' '}
        <Ltr>part_2_2_0</Ltr>. جدول حالا دو <Ltr>part</Ltr> دارد و اگر به{' '}
        <Ltr>system.parts</Ltr> نگاه کنید دو ردیف فعال می‌بینید. بعد از هر درج،
        یک <Ltr>part</Ltr> جدید اضافه می‌شود.
      </>
    ),
    mode: 'parts',
    parts: [
      { name: 'part_1_1_0', rows: 1000, granules: 1, mark: 'ok' },
      { name: 'part_2_2_0', rows: 1000, granules: 1, mark: 'active' },
    ],
  },
  {
    caption: (
      <>
        حلقهٔ <Ltr>merge</Ltr> در پس‌زمینه دو <Ltr>part</Ltr> را ادغام می‌کند:{' '}
        <Ltr>part_1_2_1</Ltr> با ۲۰۰۰ ردیف و یک گرنول ساخته می‌شود و دو{' '}
        <Ltr>part</Ltr> قدیمی کنار می‌روند. کوئری‌ها در تمام این مدت داده را از
        مجموعهٔ <Ltr>part</Ltr>های فعال می‌خوانند.
      </>
    ),
    mode: 'parts',
    parts: [{ name: 'part_1_2_1', rows: 2000, granules: 1, mark: 'ok' }],
  },
  {
    caption: (
      <>
        اما اگر ردیف‌به‌ردیف درج کنید، برای هر ردیف یک <Ltr>part</Ltr> کوچک ساخته
        می‌شود و <Ltr>merge</Ltr>ها نمی‌توانند عقب نمانند؛ کم‌کم هشدار{' '}
        <Ltr>Too many parts</Ltr> می‌گیرید. حداقل هزار ردیف در هر درج یک قاعدهٔ
        سرانگشتی خوب است.
      </>
    ),
    mode: 'parts',
    parts: [
      { name: 'part_3_3_0', rows: 1, granules: 1, mark: 'warn' },
      { name: 'part_4_4_0', rows: 1, granules: 1, mark: 'warn' },
      { name: 'part_5_5_0', rows: 1, granules: 1, mark: 'warn' },
      { name: 'part_6_6_0', rows: 1, granules: 1, mark: 'warn' },
      { name: 'part_7_7_0', rows: 1, granules: 1, mark: 'warn' },
      { name: 'part_8_8_0', rows: 1, granules: 1, mark: 'warn' },
    ],
    callout: 'Too many parts — هر درج یک part تازه',
  },
  {
    caption: (
      <>
        <Ltr>system.parts</Ltr> برای هر <Ltr>part</Ltr> اطلاعاتی مثل نام، تعداد
        ردیف، تعداد گرنول، اندازهٔ فشرده و بازنشده، و بازهٔ مقادیر کلید مرتب‌سازی
        را نشان می‌دهد. دیدن این جدول برای فهم <Ltr>ClickHouse</Ltr> بسیار
        ارزشمند است.
      </>
    ),
    mode: 'system-parts',
    parts: [],
  },
  {
    caption: (
      <>
        قبل از هر چیز، <Ltr>DESCRIBE TABLE</Ltr> را اجرا کنید و نوع هر ستون را
        بررسی کنید: مبلغ باید <Ltr>Decimal(18, 2)</Ltr> باشد نه <Ltr>Float</Ltr>،
        ستون‌های کم‌تعداد <Ltr>LowCardinality</Ltr>، زمان‌ها با منطقهٔ صریح تهران و
        شناسهٔ مشتری <Ltr>customer_id</Ltr> به‌جای کد ملی. در این جدول آموزشی
        <Ltr>Nullable</Ltr> استفاده نشده است. همین ساختار در <Ltr>system.columns</Ltr>{' '}
        هم دیده می‌شود و برای مستندسازی خودکار طرح داده مفید است.
      </>
    ),
    mode: 'describe',
    parts: [],
  },
]

function PartTitle({ children }: { children: ReactNode }) {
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

export function Clickhouse2PartsExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="جدول MergeTree روی دیسک چطور مجموعه‌ای از partها می‌شود؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ساخت جدول MergeTree، درج دسته‌ای و ساخت partها، ادغام پس‌زمینه و هشدار Too many parts هنگام درج ردیف‌به‌ردیف، و خروجی system.parts و DESCRIBE TABLE"
      viewBox="0 0 680 360"
      minWidth={630}
      context={
        <span>
          ENGINE = MergeTree · ORDER BY (branch, tx_date, tx_type) · PARTITION BY
          toYYYYMM(ingested_at) · batch insert
        </span>
      }
      footnote="نام partها نمونه است؛ ClickHouse آن‌ها را بر اساس شمارهٔ part و بلوک و سطح merge می‌سازد."
    >
      {snapshot.mode === 'parts' ? (
        <>
          <PartTitle>
            {snapshot.parts.length === 0
              ? 'جدول تازه — هنوز partی نیست'
              : `داده روی دیسک — ${snapshot.parts.length} part فعال`}
          </PartTitle>
          {snapshot.parts.length === 0 ? (
            <rect
              x={140}
              y={120}
              width={400}
              height={100}
              rx={10}
              strokeWidth={1.3}
              strokeDasharray="6 4"
              className={boxClass('idle')}
            />
          ) : null}

          {snapshot.parts.map((part, index) => {
            const perRow = snapshot.parts.length > 4 ? 3 : snapshot.parts.length
            const col = index % perRow
            const row = Math.floor(index / perRow)
            const width = perRow >= 3 ? 196 : perRow === 2 ? 270 : 360
            const gap = 16
            const totalWidth = perRow * width + (perRow - 1) * gap
            const startX = (680 - totalWidth) / 2
            const x = startX + col * (width + gap)
            const y = 74 + row * 118
            return (
              <g key={part.name}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={88}
                  rx={9}
                  strokeWidth={1.4}
                  className={boxClass(part.mark)}
                />
                <text
                  x={x + width / 2}
                  y={y + 26}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {part.name}
                </text>
                <text
                  x={x + width / 2}
                  y={y + 48}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-700 font-mono dark:fill-slate-200"
                >
                  {`${part.rows} rows`}
                </text>
                <text
                  x={x + width / 2}
                  y={y + 68}
                  textAnchor="middle"
                  fontSize={8.5}
                  className="fill-slate-500 font-mono dark:fill-slate-400"
                >
                  {`${part.granules} granule`}
                </text>
              </g>
            )
          })}

          {snapshot.parts.length === 1 && snapshot.parts[0].rows === 2000 ? (
            <>
              <path
                d="M220 180 L340 180"
                fill="none"
                strokeDasharray="4 3"
                strokeWidth={1.6}
                className={edgeClass(true)}
              />
              <text
                x={340}
                y={200}
                textAnchor="middle"
                fontSize={9}
                className="fill-slate-500 dark:fill-slate-400"
              >
                merge: 2 parts → 1 part
              </text>
            </>
          ) : null}

          {snapshot.callout ? (
            <rect
              x={140}
              y={300}
              width={400}
              height={40}
              rx={8}
              strokeWidth={1.4}
              className={boxClass('warn')}
            />
          ) : null}
          {snapshot.callout ? (
            <text
              x={340}
              y={325}
              textAnchor="middle"
              fontSize={9.5}
              className="fill-amber-800 font-mono dark:fill-amber-200"
            >
              {snapshot.callout}
            </text>
          ) : null}

          {snapshot.parts.length === 6 ? (
            <text
              x={340}
              y={282}
              textAnchor="middle"
              fontSize={9}
              className="fill-slate-500 dark:fill-slate-400"
            >
              ردیف‌به‌ردیف: هر INSERT یک part تازه می‌سازد
            </text>
          ) : null}
        </>
      ) : null}

      {snapshot.mode === 'system-parts' ? (
        <>
          <PartTitle>SELECT name, rows, marks, bytes_on_disk FROM system.parts</PartTitle>
          <rect
            x={24}
            y={64}
            width={632}
            height={176}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          {[
            ['name', 'rows', 'marks', 'bytes_on_disk', 'min branch'],
            ['part_1_1_0', '1000', '1', '245,760', 'central'],
            ['part_2_2_0', '1000', '1', '243,712', 'central'],
            ['part_1_2_1', '2000', '1', '487,424', 'central'],
          ].map((cols, rowIndex) => {
            const y = 78 + rowIndex * 38
            const header = rowIndex === 0
            return (
              <g key={rowIndex}>
                {!header ? (
                  <rect
                    x={38}
                    y={y}
                    width={604}
                    height={30}
                    rx={5}
                    strokeWidth={1}
                    className={boxClass(rowIndex === 3 ? 'ok' : 'idle')}
                  />
                ) : null}
                {cols.map((cell, cellIndex) => (
                  <text
                    key={cellIndex}
                    x={52 + cellIndex * 120}
                    y={y + 20}
                    fontSize={header ? 8.5 : 8.5}
                    fontWeight={header ? 700 : 400}
                    className={
                      header
                        ? 'fill-slate-500 font-mono dark:fill-slate-400'
                        : 'fill-slate-800 font-mono dark:fill-slate-100'
                    }
                  >
                    {cell}
                  </text>
                ))}
              </g>
            )
          })}
          <text
            x={40}
            y={276}
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هر ردیف نمایندهٔ یک part فعال است؛ بعد از merge ردیف‌های قدیمی غیرفعال
            می‌شوند.
          </text>
          <text
            x={40}
            y={302}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            marks تعداد نشانگرهای ایندکس اولیه (متناظر با تعداد گرنول‌ها) است؛
            ستون‌های دیگری مثل bytes_uncompressed و min/max کلید هم موجود است.
          </text>
          <text
            x={40}
            y={328}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            SELECT * FROM system.parts WHERE table = &apos;tx&apos; AND active
          </text>
        </>
      ) : null}

      {snapshot.mode === 'describe' ? (
        <>
          <PartTitle>DESCRIBE TABLE analytics.tx — بررسی نوع ستون‌ها</PartTitle>
          <rect
            x={24}
            y={64}
            width={632}
            height={230}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('active')}
          />
          {[
            ['tx_id', 'UInt64', 'شناسهٔ تراکنش'],
            ['revision', 'UInt64', 'نسخهٔ رویداد'],
            ['tx_time', "DateTime('Asia/Tehran')", 'زمان کسب‌وکار'],
            ['tx_date', 'Date', 'روز کسب‌وکار'],
            ['branch', 'LowCardinality(String)', 'کم‌تعداد'],
            ['channel', 'LowCardinality(String)', 'کم‌تعداد'],
            ['tx_type', 'LowCardinality(String)', 'کم‌تعداد'],
            ['amount', 'Decimal(18, 2)', 'دقیق'],
            ['customer_id', 'UInt64', 'نه کد ملی'],
            ['status', 'LowCardinality(String)', 'کم‌تعداد'],
            ['ingested_at', "DateTime('Asia/Tehran')", 'زمان ورود'],
          ].map(([name, type, note], index) => {
            const y = 72 + index * 20
            return (
              <g key={name}>
                <rect
                  x={38}
                  y={y}
                  width={604}
                  height={17}
                  rx={4}
                  strokeWidth={1}
                  className={boxClass('ok')}
                />
                <text
                  x={52}
                  y={y + 12}
                  fontSize={8.2}
                  className="fill-slate-800 font-mono dark:fill-slate-100"
                >
                  {name}
                </text>
                <text
                  x={230}
                  y={y + 12}
                  fontSize={8.2}
                  className="fill-slate-700 font-mono dark:fill-slate-200"
                >
                  {type}
                </text>
                <text
                  x={630}
                  y={y + 12}
                  textAnchor="end"
                  fontSize={8}
                  className="fill-emerald-700 dark:fill-emerald-300"
                >
                  {note}
                </text>
              </g>
            )
          })}
          <text
            x={40}
            y={314}
            fontSize={9}
            className="fill-slate-600 dark:fill-slate-300"
          >
            بدون Nullable در این جدول آموزشی؛ <Ltr>system.columns</Ltr> همین ساختار را
            برای مستندسازی نگه می‌دارد.
          </text>
          <text
            x={40}
            y={338}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            سه تصمیم کلیدی این فصل: نوع ستون‌ها، ORDER BY، PARTITION BY.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
