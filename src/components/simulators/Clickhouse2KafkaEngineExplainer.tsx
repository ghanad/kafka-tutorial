import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'consumer'
  | 'select-direct'
  | 'chain'
  | 'shared-group'
  | 'bad-message'
  | 'error-stream'
  | 'block-size'
  | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        جدول <Ltr>tx_kafka</Ltr> با موتور <Ltr>Kafka</Ltr> شبیه یک جدول معمولی است،
        اما هیچ ردیفی را در <Ltr>ClickHouse</Ltr> ذخیره نمی‌کند؛ یک مصرف‌کننده از
        تاپیک <Ltr>tx-events</Ltr> با سه پارتیشن است. شش پیام در تاپیک منتظرند و
        موقعیت مصرف‌کننده در گروه <Ltr>clickhouse-tx</Ltr> روی offset صفر هر
        پارتیشن است. جدول <Ltr>Kafka</Ltr> یک صف جاری است، نه یک انبار.
      </>
    ),
    mode: 'consumer',
  },
  {
    caption: (
      <>
        اگر مستقیم از جدول <Ltr>Kafka</Ltr> کوئری بزنید، <Ltr>ClickHouse</Ltr> از
        تاپیک می‌خواند و هر بلوک خوانده‌شده از سمت <Ltr>Kafka</Ltr> مصرف می‌شود؛
        یعنی offset مصرف‌کننده جلو می‌رود. اینجا <Ltr>SELECT ... LIMIT 3</Ltr> سه
        پیام اول را برگرداند و آن‌ها را از دسترس مصرف‌کنندهٔ بعدی خارج کرد. کوئری
        بعدی فقط سه پیام باقی‌مانده را می‌بیند. برای همین <Ltr>SELECT</Ltr> مستقیم
        از جدول <Ltr>Kafka</Ltr> در عمل کار درستی نیست.
      </>
    ),
    mode: 'select-direct',
  },
  {
    caption: (
      <>
        الگوی درست، زنجیرهٔ سه‌تایی است: جدول <Ltr>Kafka</Ltr> به عنوان منبع، یک{' '}
        <Ltr>Materialized View</Ltr> روی آن، و جدول <Ltr>MergeTree</Ltr> به عنوان
        مقصد. مصرف‌کننده یک بلوک شش‌پیامی می‌خواند، ویو هر پیام را به ردیف تبدیل
        می‌کند و در جدول مقصد یک <Ltr>part</Ltr> شش‌ردیفی می‌نویسد. این ترکیب ستون
        فقرات ورود دادهٔ جریانی در <Ltr>ClickHouse</Ltr> است.
      </>
    ),
    mode: 'chain',
  },
  {
    caption: (
      <>
        گروه مصرف‌کننده تعیین می‌کند چند نمونه از <Ltr>ClickHouse</Ltr> بتوانند
        موازی از یک تاپیک بخوانند. بانک آرین دو نمونه داشت و هر دو در یک گروه
        <Ltr>clickhouse-tx</Ltr> بودند: پارتیشن‌های <Ltr>p0</Ltr> و <Ltr>p1</Ltr>{' '}
        به نمونهٔ اول و <Ltr>p2</Ltr> به نمونهٔ دوم رسید و بار تقسیم شد. اگر نام
        گروه را متفاوت می‌گذاشتیدند، هر دو نمونه کل تاپیک را می‌خواندند و داده دو
        بار وارد می‌شد.
      </>
    ),
    mode: 'shared-group',
  },
  {
    caption: (
      <>
        پیام خراب در پارتیشن <Ltr>p1</Ltr> با offset ۱ می‌رسد: JSON ناقص و غیرقابل
        تجزیه. با تنظیم پیش‌فرض، خطای تجزیه پرتاب می‌شود و مصرف‌کننده روی همان پیام
        گیر می‌کند؛ offset جلو نمی‌رود و عقب‌ماندگی این پارتیشن پیوسته رشد می‌کند.
        در یک خط لولهٔ مالی، توقف کل جریان به‌خاطر یک پیام بد پذیرفتنی نیست، اما
        بی‌صدا رد کردن آن هم نیست.
      </>
    ),
    mode: 'bad-message',
  },
  {
    caption: (
      <>
        راه‌حل، ثبت خطا به‌جای توقف است: با <Ltr>kafka_handle_error_mode = 'stream'</Ltr>{' '}
        هر پیام خراب به‌جای پرتاب استثنا به‌صورت ردیفی با ستون‌های مجازی{' '}
        <Ltr>_raw_message</Ltr> و <Ltr>_error</Ltr> در دسترس است. یک ویو دوم همان
        پیام‌ها را در جدول خطا می‌نویسد و مصرف‌کننده از پیام بد عبور می‌کند. تیم
        بانک آرین هر پیام ردشده را با متن خام و علت خطا نگه می‌داشت و صبح‌ها گزارش
        مغایرت می‌گرفت؛ جدول خطا باید پایش شود.
      </>
    ),
    mode: 'error-stream',
  },
  {
    caption: (
      <>
        درج از <Ltr>Kafka</Ltr> همچنان به بخش‌های جدول مقصد تبدیل می‌شود و مسئلهٔ
        اندازهٔ دسته سر جای خود باقی است. اگر <Ltr>kafka_max_block_size</Ltr> کوچک
        باشد، مصرف‌کننده هر بار دو پیام می‌خواند و برای شش پیام سه <Ltr>part</Ltr>{' '}
        خرد می‌سازد؛ با بلوک بزرگ‌تر، همان شش پیام در یک <Ltr>part</Ltr> می‌نشیند.
        اندازهٔ بلوک <Ltr>ClickHouse</Ltr> را باید آگاهانه انتخاب کرد تا دوباره به
        دام <Ltr>Too many parts</Ltr> نیفتیم، این بار از سمت <Ltr>Kafka</Ltr>.
      </>
    ),
    mode: 'block-size',
  },
  {
    caption: (
      <>
        قاعدهٔ کلی: جدول <Ltr>Kafka</Ltr> مصرف‌کننده است، نه ذخیره‌ساز؛ همیشه زنجیرهٔ
        جدول <Ltr>Kafka</Ltr>، <Ltr>Materialized View</Ltr> و جدول <Ltr>MergeTree</Ltr>{' '}
        را بسازید. برای موازی‌سازی از گروه مشترک استفاده کنید، پیام خراب را با
        <Ltr>kafka_handle_error_mode</Ltr> در جدول خطا نگه دارید و اندازهٔ بلوک را
        با نرخ ورودی هم‌خوان کنید.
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

interface Message {
  offset: number
  label: string
  mark: Mark
}

function PartitionLanes({
  messages,
  top = 50,
}: {
  messages: Record<string, Message[]>
  top?: number
}) {
  const laneHeight = 30
  return (
    <>
      <text
        x={28}
        y={top - 8}
        fontSize={8.6}
        fontWeight={700}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        Kafka topic: tx-events
      </text>
      {Object.entries(messages).map(([partition, rows], laneIndex) => {
        const y = top + laneIndex * (laneHeight + 6)
        return (
          <g key={partition}>
            <text
              x={32}
              y={y + 19}
              fontSize={8.2}
              fontWeight={700}
              className="fill-slate-600 font-mono dark:fill-slate-300"
            >
              {partition}
            </text>
            {rows.map((message, index) => {
              const x = 58 + index * 116
              return (
                <g key={`${partition}-${message.offset}`}>
                  <rect
                    x={x}
                    y={y}
                    width={108}
                    height={laneHeight}
                    rx={6}
                    strokeWidth={1.1}
                    className={boxClass(message.mark)}
                  />
                  <text
                    x={x + 54}
                    y={y + 19}
                    textAnchor="middle"
                    fontSize={7.4}
                    className={
                      message.mark === 'muted'
                        ? 'fill-slate-400 font-mono dark:fill-slate-500'
                        : 'fill-slate-800 font-mono dark:fill-slate-100'
                    }
                  >
                    {`off ${message.offset} · ${message.label}`}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

function Box({
  x,
  y,
  width,
  height,
  title,
  subtitle,
  mark = 'idle',
  mono = false,
}: {
  x: number
  y: number
  width: number
  height: number
  title: string
  subtitle?: string
  mark?: Mark
  mono?: boolean
}) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={9}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={x + width / 2}
        y={subtitle ? y + 24 : y + height / 2 + 4}
        textAnchor="middle"
        fontSize={8.8}
        fontWeight={700}
        className={
          mono
            ? 'fill-slate-900 font-mono dark:fill-slate-100'
            : 'fill-slate-900 dark:fill-slate-100'
        }
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={x + width / 2}
          y={y + 42}
          textAnchor="middle"
          fontSize={7.8}
          className="fill-slate-600 dark:fill-slate-300"
        >
          {subtitle}
        </text>
      ) : null}
    </>
  )
}

function Arrow({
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

const BASE_MESSAGES: Record<string, Message[]> = {
  p0: [
    { offset: 0, label: 'tx-101', mark: 'idle' },
    { offset: 1, label: 'tx-102', mark: 'idle' },
  ],
  p1: [
    { offset: 0, label: 'tx-103', mark: 'idle' },
    { offset: 1, label: 'tx-104', mark: 'idle' },
  ],
  p2: [
    { offset: 0, label: 'tx-105', mark: 'idle' },
    { offset: 1, label: 'tx-106', mark: 'idle' },
  ],
}

function cloneMessages(
  overrides: Record<string, Partial<Record<number, Partial<Message>>>> = {},
): Record<string, Message[]> {
  const result: Record<string, Message[]> = {}
  for (const [partition, messages] of Object.entries(BASE_MESSAGES)) {
    result[partition] = messages.map((message) => ({
      ...message,
      ...(overrides[partition]?.[message.offset] ?? {}),
    }))
  }
  return result
}

export function Clickhouse2KafkaEngineExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="جدول Kafka چطور از تاپیک می‌خواند و چرا نباید مستقیم از آن SELECT زد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسه SELECT مستقیم از جدول Kafka با زنجیرهٔ جدول Kafka، Materialized View و جدول MergeTree"
      viewBox="0 0 680 400"
      minWidth={630}
      context={
        <span>
          ENGINE = Kafka · topic tx-events · group clickhouse-tx · format
          JSONEachRow · Kafka table → MV → MergeTree
        </span>
      }
      footnote="offsetهای نمایش‌داده‌شده برای یک گروه مصرف‌کنندهٔ واحد است؛ تاپیک تا پایان مدت نگهداری پیام‌ها را نگه می‌دارد."
    >
      {snapshot.mode === 'consumer' ? (
        <>
          <Title>جدول Kafka یک مصرف‌کننده است، نه انبار داده</Title>
          <PartitionLanes messages={cloneMessages()} />
          <Box
            x={226}
            y={196}
            width={228}
            height={68}
            title="analytics.tx_kafka"
            subtitle="ENGINE = Kafka · consumer group: clickhouse-tx"
            mark="warn"
            mono
          />
          <text
            x={340}
            y={302}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            <tspan className="font-mono">SELECT count() FROM tx_kafka</tspan> در
            واقع از تاپیک می‌خواند و offset را جلو می‌برد.
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هیچ ردیفی در ClickHouse ذخیره نمی‌شود؛ اگر مصرف نشود، تاپیک آن را نگه می‌دارد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'select-direct' ? (
        <>
          <Title>SELECT مستقیم: خواندن، یعنی مصرف کردن</Title>
          <PartitionLanes
            messages={cloneMessages({
              p0: { 0: { mark: 'muted' }, 1: { mark: 'muted' } },
              p1: { 0: { mark: 'muted' } },
            })}
          />
          <Box
            x={40}
            y={182}
            width={168}
            height={64}
            title="Kafka table"
            subtitle="offset از ۰ به ۳ رفت"
            mark="bad"
            mono
          />
          <Arrow fromX={208} toX={246} y={214} />
          <Box
            x={248}
            y={182}
            width={390}
            height={100}
            title="نتیجهٔ SELECT * FROM tx_kafka LIMIT 3"
            subtitle="tx-101 · tx-102 · tx-103  —  فقط همین سه ردیف برگشتند"
            mark="warn"
            mono
          />
          <text
            x={340}
            y={314}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            سه پیام خوانده‌شده در هیچ جدولی ذخیره نشدند و برای مصرف‌کنندهٔ بعدی باقی نمانده‌اند.
          </text>
          <text
            x={340}
            y={342}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-rose-700 dark:fill-rose-300"
          >
            مگر برای عیب‌یابی کوتاه، هرگز مستقیم از جدول Kafka کوئری نزنید.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'chain' ? (
        <>
          <Title>زنجیرهٔ درست: Kafka table → Materialized View → MergeTree</Title>
          <PartitionLanes
            messages={cloneMessages({
              p0: { 0: { mark: 'muted' }, 1: { mark: 'muted' } },
              p1: { 0: { mark: 'muted' }, 1: { mark: 'muted' } },
              p2: { 0: { mark: 'muted' }, 1: { mark: 'muted' } },
            })}
          />
          <Box
            x={20}
            y={186}
            width={154}
            height={64}
            title="tx_kafka"
            subtitle="مصرف‌کننده"
            mark="active"
            mono
          />
          <Arrow fromX={174} toX={208} y={218} />
          <Box
            x={210}
            y={186}
            width={158}
            height={64}
            title="tx_kafka_mv"
            subtitle="تبدیل هر پیام به ردیف"
            mark="ok"
            mono
          />
          <Arrow fromX={368} toX={402} y={218} />
          <Box
            x={404}
            y={186}
            width={254}
            height={64}
            title="analytics.tx_events"
            subtitle="MergeTree · یک part شش‌ردیفی"
            mark="ok"
            mono
          />
          <rect
            x={454}
            y={274}
            width={196}
            height={50}
            rx={8}
            strokeWidth={1.2}
            className={boxClass('ok')}
          />
          <text
            x={552}
            y={296}
            textAnchor="middle"
            fontSize={8}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            part_1_1_0
          </text>
          <text
            x={552}
            y={312}
            textAnchor="middle"
            fontSize={7.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ۶ ردیف · یک INSERT از دید جدول مقصد
          </text>
          <text
            x={340}
            y={352}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ویو هر بلوک خوانده‌شده از Kafka را می‌گیرد و در جدول مقصد می‌نویسد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'shared-group' ? (
        <>
          <Title>گروه مصرف‌کنندهٔ مشترک: دو نمونه، موازی</Title>
          <PartitionLanes
            messages={cloneMessages({
              p0: { 0: { mark: 'active' }, 1: { mark: 'active' } },
              p1: { 0: { mark: 'active' }, 1: { mark: 'active' } },
              p2: { 0: { mark: 'ok' }, 1: { mark: 'ok' } },
            })}
          />
          <Box
            x={28}
            y={188}
            width={200}
            height={70}
            title="ClickHouse A"
            subtitle="p0 + p1 → ۴ پیام"
            mark="active"
          />
          <Box
            x={258}
            y={188}
            width={200}
            height={70}
            title="ClickHouse B"
            subtitle="p2 → ۲ پیام"
            mark="ok"
          />
          <Arrow fromX={228} toX={256} y={224} active={false} />
          <rect
            x={480}
            y={188}
            width={178}
            height={70}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('warn')}
          />
          <text
            x={569}
            y={212}
            textAnchor="middle"
            fontSize={8.4}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            همان group name
          </text>
          <text
            x={569}
            y={230}
            textAnchor="middle"
            fontSize={8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            clickhouse-tx
          </text>
          <text
            x={569}
            y={247}
            textAnchor="middle"
            fontSize={7.6}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر پیام فقط به یک نمونه می‌رسد
          </text>
          <text
            x={340}
            y={300}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            تعداد مصرف‌کننده‌های موثر از تعداد پارتیشن‌ها بیشتر نمی‌شود؛ p0/p1/p2 فقط سه پارتیشن‌اند.
          </text>
          <text
            x={340}
            y={328}
            textAnchor="middle"
            fontSize={8.3}
            className="fill-amber-700 dark:fill-amber-300"
          >
            اگر نام گروه متفاوت باشد، هر دو نمونه کل تاپیک را می‌خوانند و داده دو بار وارد می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'bad-message' ? (
        <>
          <Title>پیام خراب: consumer گیر می‌کند</Title>
          <PartitionLanes
            messages={cloneMessages({
              p1: {
                1: { label: 'bad JSON', mark: 'bad' },
              },
            })}
          />
          <Box
            x={28}
            y={188}
            width={180}
            height={68}
            title="tx_kafka"
            subtitle="توقف روی p1 / off 1"
            mark="bad"
            mono
          />
          <Arrow fromX={208} toX={244} y={222} active={false} />
          <Box
            x={246}
            y={188}
            width={196}
            height={68}
            title="Materialized View"
            subtitle="بلوک تجزیه نشد"
            mark="muted"
          />
          <Arrow fromX={442} toX={478} y={222} active={false} />
          <Box
            x={480}
            y={188}
            width={174}
            height={68}
            title="Destination"
            subtitle="بدون ردیف تازه"
            mark="idle"
          />
          <rect
            x={80}
            y={286}
            width={520}
            height={58}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={340}
            y={311}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-rose-900 dark:fill-rose-100"
          >
            kafka_handle_error_mode = default → استثنا و توقف مصرف
          </text>
          <text
            x={340}
            y={330}
            textAnchor="middle"
            fontSize={8.2}
            className="fill-slate-600 dark:fill-slate-300"
          >
            عقب‌ماندگی (lag) پارتیشن p1 پیوسته رشد می‌کند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'error-stream' ? (
        <>
          <Title>مسیر خطا: پیام خراب به جدول خطا می‌رود، جریان ادامه دارد</Title>
          <PartitionLanes
            messages={cloneMessages({
              p1: {
                1: { label: 'bad JSON', mark: 'bad' },
              },
            })}
          />
          <Box
            x={20}
            y={178}
            width={150}
            height={64}
            title="tx_kafka"
            subtitle="_error ≠ ''"
            mark="active"
            mono
          />
          <Arrow fromX={170} toX={204} y={210} />
          <Box
            x={206}
            y={178}
            width={166}
            height={64}
            title="tx_kafka_mv"
            subtitle="پیام‌های سالم"
            mark="ok"
            mono
          />
          <Arrow fromX={372} toX={406} y={210} />
          <Box
            x={408}
            y={178}
            width={250}
            height={64}
            title="analytics.tx_events"
            subtitle="پنج پیام سالم → part"
            mark="ok"
            mono
          />
          <path
            d="M130 242 L130 270 L250 270 L250 292"
            fill="none"
            strokeWidth={1.8}
            strokeDasharray="5 3"
            className={edgeClass(true)}
          />
          <Box
            x={176}
            y={294}
            width={208}
            height={60}
            title="tx_kafka_errors"
            subtitle="_raw_message · _error"
            mark="warn"
            mono
          />
          <text
            x={340}
            y={376}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-600 dark:fill-slate-300"
          >
            مصرف‌کننده از پیام خراب عبور می‌کند و offset جلو می‌رود؛ جدول خطا باید پایش شود.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'block-size' ? (
        <>
          <Title>اندازهٔ بلوک Kafka، تعداد part جدول مقصد را تعیین می‌کنید</Title>
          <rect
            x={28}
            y={56}
            width={624}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('bad')}
          />
          <text
            x={46}
            y={80}
            fontSize={9}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            kafka_max_block_size کوچک · هر بار ۲ پیام
          </text>
          {[0, 1, 2].map((index) => (
            <rect
              key={index}
              x={100 + index * 176}
              y={98}
              width={146}
              height={48}
              rx={7}
              strokeWidth={1.1}
              className={boxClass('bad')}
            />
          ))}
          {['part 1 · 2 rows', 'part 2 · 2 rows', 'part 3 · 2 rows'].map(
            (label, index) => (
              <text
                key={label}
                x={173 + index * 176}
                y={126}
                textAnchor="middle"
                fontSize={8}
                className="fill-slate-700 font-mono dark:fill-slate-200"
              >
                {label}
              </text>
            ),
          )}
          <rect
            x={28}
            y={188}
            width={624}
            height={112}
            rx={9}
            strokeWidth={1.3}
            className={boxClass('ok')}
          />
          <text
            x={46}
            y={212}
            fontSize={9}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            kafka_max_block_size بزرگ‌تر · یک بلوک ۶ پیامی
          </text>
          <rect
            x={136}
            y={230}
            width={300}
            height={48}
            rx={7}
            strokeWidth={1.1}
            className={boxClass('ok')}
          />
          <text
            x={286}
            y={258}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            part 1 · 6 rows
          </text>
          <text
            x={510}
            y={258}
            textAnchor="middle"
            fontSize={8.4}
            className="fill-slate-700 dark:fill-slate-200"
          >
            یک part به‌جای سه part خرد
          </text>
          <text
            x={340}
            y={340}
            textAnchor="middle"
            fontSize={8.8}
            className="fill-slate-600 dark:fill-slate-300"
          >
            اندازهٔ بلوک مصرف‌کننده هم باید با نرخ ورودی و ظرفیت merge هم‌خوان باشد.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'rule' ? (
        <>
          <Title>چهار قاعدهٔ کار با موتور Kafka</Title>
          {[
            ['۱', 'جدول Kafka مصرف‌کننده است؛ همیشه با MV به جدول MergeTree وصلش کنید.'],
            ['۲', 'مستقیم از جدول Kafka SELECT نزنید؛ خواندن یعنی مصرف کردن.'],
            ['۳', 'برای موازی‌سازی از consumer group مشترک استفاده کنید.'],
            ['۴', 'خطای تجزیه را با جدول خطا و پایش مهار کنید؛ بی‌صدا رد نکنید.'],
          ].map(([number, text], index) => {
            const y = 56 + index * 66
            return (
              <g key={number}>
                <rect
                  x={30}
                  y={y}
                  width={620}
                  height={52}
                  rx={9}
                  strokeWidth={1.3}
                  className={boxClass(index < 2 ? 'ok' : 'warn')}
                />
                <text
                  x={56}
                  y={y + 32}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  className="fill-primary-700 font-mono dark:fill-primary-300"
                >
                  {number}
                </text>
                <text
                  x={84}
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
            y={356}
            textAnchor="middle"
            fontSize={8.6}
            className="fill-slate-600 dark:fill-slate-300"
          >
            حلقهٔ کامل: Kafka → جدول Kafka → Materialized View → MergeTree
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
