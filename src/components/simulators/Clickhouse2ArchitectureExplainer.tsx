import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'process'
  | 'engines'
  | 'shards'
  | 'replicas'
  | 'cluster'
  | 'pipeline'
  | 'principles'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  phase?: 'overview' | 'separation'
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        نصب <Ltr>ClickHouse</Ltr> در ساده‌ترین حالت یک باینری است که به‌عنوان یک
        سرویس اجرا می‌شود. همین یک فرآیند هم‌زمان چند نقش دارد: پذیرش کوئری از
        پروتکل بومی روی پورت ۹۰۰۰ و <Ltr>HTTP</Ltr> روی ۸۱۲۳، مدیریت{' '}
        <Ltr>part</Ltr> ها و <Ltr>merge</Ltr> ها و <Ltr>TTL</Ltr>، اجرای موازی
        روی هسته‌های پردازنده و حلقهٔ پس‌زمینهٔ نگهداری. این نقش‌ها روی یک سرور و
        دیسک مشترک اجرا می‌شوند؛ برای بار جدی باید سقف منابع و پایش را جدی گرفت.
      </>
    ),
    mode: 'process',
  },
  {
    caption: (
      <>
        هر جدول یک <Ltr>table engine</Ltr> دارد که رفتارش را تعیین می‌کند:{' '}
        <Ltr>MergeTree</Ltr> برای ذخیره‌سازی واقعی، <Ltr>Distributed</Ltr> برای
        پراکسی روی چند نود، <Ltr>Kafka</Ltr> برای مصرف از صف پیام و{' '}
        <Ltr>Memory</Ltr> برای دادهٔ موقت.
      </>
    ),
    mode: 'engines',
  },
  {
    caption: (
      <>
        یک <Ltr>shard</Ltr> تکه‌ای از داده است. اگر داده را بر اساس شناسهٔ مشتری
        بین چهار نود تقسیم کنید، چهار <Ltr>shard</Ltr> دارید و هر کدام فقط بخشی
        از داده را نگه می‌دارد؛ مثلاً با <Ltr>customer_id % 4</Ltr>.
      </>
    ),
    mode: 'shards',
  },
  {
    caption: (
      <>
        یک <Ltr>replica</Ltr> کپی کامل یک <Ltr>shard</Ltr> است. آن را برای
        دسترس‌پذیری و پخش بار خواندن نگه می‌داریم؛ اگر یک کپی از دست برود، کپی
        دیگر همان داده را دارد.
      </>
    ),
    mode: 'replicas',
  },
  {
    caption: (
      <>
        یک <Ltr>cluster</Ltr> مجموعه‌ای از <Ltr>shard</Ltr> ها و{' '}
        <Ltr>replica</Ltr> هاست که در فایل تنظیمات به یک نام ثبت می‌شود. در
        تصویر، نام <Ltr>bank-analytics</Ltr> دو شارد و چهار replica را کنار هم
        نگه می‌دارد؛ این مفاهیم را در فصل هفتم کامل باز می‌کنیم.
      </>
    ),
    mode: 'cluster',
  },
  {
    caption: (
      <>
        کانال‌ها، <Ltr>CDC</Ltr> هستهٔ <Ltr>PostgreSQL</Ltr> با{' '}
        <Ltr>Debezium</Ltr> و فایل تسویهٔ شبانه همگی رویدادهای وضعیت را با یک
        قرارداد نسخه‌دار به <Ltr>Kafka</Ltr> می‌فرستند. جدول <Ltr>Kafka</Ltr> آن
        را مصرف می‌کند و <Ltr>Materialized View</Ltr> در تاریخچهٔ{' '}
        <Ltr>MergeTree</Ltr> می‌نویسد؛ از تاریخچه، آخرین وضعیت معتبر هر{' '}
        <Ltr>tx_id</Ltr> و تجمیع‌های روزانه به‌صورت کنترل‌شده بازسازی می‌شوند.
        ابزارهای <Ltr>BI</Ltr>، <Ltr>Grafana</Ltr> و <Ltr>API</Ltr> گزارش را از
        همین لایهٔ سرویس می‌خوانند.
      </>
    ),
    mode: 'pipeline',
    phase: 'overview',
  },
  {
    caption: (
      <>
        <Ltr>PostgreSQL</Ltr> مرجع ثبت تراکنش است و <Ltr>ClickHouse</Ltr> نه آن را
        به‌عنوان مرجع ثبت نگه می‌دارد و نه تراکنش می‌پذیرد. مرجع گزارش، تاریخچهٔ
        نسخه‌دار و آخرین وضعیت معتبری است که از قرارداد مشترک ساخته می‌شود؛ هیچ
        مسیری نباید تاریخچه را دور بزند و مستقیم در جدول‌های سرویس گزارش بنویسد.
        همین جداسازی اجازه می‌دهد تحلیل‌های سنگین به هستهٔ بانک فشار نیاورند.
      </>
    ),
    mode: 'pipeline',
    phase: 'separation',
  },
  {
    caption: (
      <>
        سه اصل طراحی: اول، تاریخچهٔ نسخه‌دار یک انتخاب طراحی است، نه خاصیت ذاتی
        دادهٔ تحلیلی؛ نسخهٔ جدید ثبت می‌شود تا اصلاح و بازپخش قابل حسابرسی باشد و
        گزارش از آخرین وضعیت معتبر ساخته شود. دوم، نوشتن دسته‌ای و خواندن ستونی
        دو روی یک تصمیم‌اند. سوم، کارهای سنگین نگهداری مثل مرتب‌سازی و ادغام در
        پس‌زمینه انجام می‌شود، اما زمان <Ltr>merge</Ltr> قطعی نیست و نباید شرط صحت
        گزارش باشد.
      </>
    ),
    mode: 'principles',
  },
]

function NodeBox({
  x,
  y,
  width,
  height,
  title,
  subtitle,
  mark,
  titleSize = 10,
}: {
  x: number
  y: number
  width: number
  height: number
  title: string
  subtitle?: string
  mark: Mark
  titleSize?: number
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={8}
        strokeWidth={1.4}
        className={boxClass(mark)}
      />
      <text
        x={x + width / 2}
        y={y + (subtitle ? height / 2 - 2 : height / 2 + 4)}
        textAnchor="middle"
        fontSize={titleSize}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={x + width / 2}
          y={y + height / 2 + 14}
          textAnchor="middle"
          fontSize={8.5}
          className="fill-slate-500 dark:fill-slate-400"
        >
          {subtitle}
        </text>
      ) : null}
    </g>
  )
}

function Arrow({
  d,
  active,
}: {
  d: string
  active: boolean
}) {
  return (
    <path
      d={d}
      fill="none"
      strokeDasharray="4 3"
      strokeWidth={active ? 2 : 1.2}
      className={edgeClass(active)}
    />
  )
}

export function Clickhouse2ArchitectureExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const separation = snapshot.phase === 'separation'

  const pipelineMarks: Record<string, Mark> = {
    programs: separation ? 'idle' : 'active',
    kafka: separation ? 'idle' : 'active',
    pg: separation ? 'ok' : 'active',
    kafkaEngine: 'active',
    mv: 'active',
    mt: 'active',
    consumers: 'active',
  }

  return (
    <ExplainerFrame
      title="ClickHouse از چه بخش‌هایی ساخته شده و کجای معماری داده می‌نشیند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="اجزای یک فرآیند ClickHouse، انواع table engine، شارد و replica و خوشه و جایگاه ClickHouse در معماری دادهٔ بانک آرین"
      viewBox="0 0 680 380"
      minWidth={620}
      context={
        <span>
          ports: 9000 native · 8123 HTTP | engines: MergeTree · Distributed · Kafka
          · Memory | cluster: shards + replicas
        </span>
      }
      footnote="نمودارها ساده‌شده‌اند؛ جزئیات خوشه، replication و استقرار در فصل‌های بعدی باز می‌شود. نسخهٔ مشخصی از ClickHouse مبنای این درس نیست؛ پورت‌های پیش‌فرض و رفتار تنظیمات را با مستندات نسخهٔ خودتان بررسی کنید."
    >
      {snapshot.mode === 'process' ? (
        <>
          <rect
            x={70}
            y={36}
            width={540}
            height={312}
            rx={14}
            strokeWidth={1.8}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={68}
            textAnchor="middle"
            fontSize={14}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ClickHouse — یک فرآیند، چند نقش
          </text>
          <text
            x={340}
            y={88}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-500 dark:fill-slate-400"
          >
            نصب ساده: یک باینری که به‌عنوان سرویس اجرا می‌شود
          </text>

          <NodeBox
            x={100}
            y={116}
            width={240}
            height={84}
            title="پذیرش کوئری"
            subtitle="native: 9000 · HTTP: 8123"
            mark="active"
            titleSize={11}
          />
          <NodeBox
            x={340}
            y={116}
            width={240}
            height={84}
            title="موتور ذخیره‌سازی"
            subtitle="parts · merges · TTL"
            mark="active"
            titleSize={11}
          />
          <NodeBox
            x={100}
            y={224}
            width={240}
            height={84}
            title="اجرای موازی کوئری"
            subtitle="روی هسته‌های پردازنده"
            mark="active"
            titleSize={11}
          />
          <NodeBox
            x={340}
            y={224}
            width={240}
            height={84}
            title="حلقهٔ پس‌زمینه"
            subtitle="مرتب‌سازی، ادغام و نگهداری"
            mark="active"
            titleSize={11}
          />
        </>
      ) : null}

      {snapshot.mode === 'engines' ? (
        <>
          <text
            x={340}
            y={46}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            هر جدول یک table engine دارد که رفتارش را تعیین می‌کند
          </text>
          {[
            {
              name: 'MergeTree',
              lines: ['ذخیره‌سازی واقعی', 'داده روی دیسک', 'مرتب و ادغام'],
              mark: 'active' as Mark,
            },
            {
              name: 'Distributed',
              lines: ['پراکسی روی چند نود', 'پرس‌وجوی توزیع‌شده', 'بدون دادهٔ محلی'],
              mark: 'idle' as Mark,
            },
            {
              name: 'Kafka',
              lines: ['مصرف از صف پیام', 'ورود جریان داده', 'به جدول مقصد'],
              mark: 'idle' as Mark,
            },
            {
              name: 'Memory',
              lines: ['دادهٔ موقت', 'بدون دوام روی دیسک', 'برای آزمایش'],
              mark: 'idle' as Mark,
            },
          ].map((engine, index) => {
            const x = 26 + index * 158
            return (
              <g key={engine.name}>
                <rect
                  x={x}
                  y={84}
                  width={144}
                  height={222}
                  rx={10}
                  strokeWidth={1.5}
                  className={boxClass(engine.mark)}
                />
                <text
                  x={x + 72}
                  y={118}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  {engine.name}
                </text>
                <text
                  x={x + 72}
                  y={142}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-500 font-mono dark:fill-slate-400"
                >
                  table engine
                </text>
                {engine.lines.map((line, lineIndex) => (
                  <text
                    key={line}
                    x={x + 72}
                    y={190 + lineIndex * 30}
                    textAnchor="middle"
                    fontSize={9.5}
                    className="fill-slate-700 dark:fill-slate-200"
                  >
                    {line}
                  </text>
                ))}
              </g>
            )
          })}
        </>
      ) : null}

      {snapshot.mode === 'shards' ? (
        <>
          <text
            x={340}
            y={46}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            تقسیم داده بر اساس شناسهٔ مشتری بین چهار نود
          </text>
          <text
            x={340}
            y={68}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            customer_id % 4 → shard number
          </text>
          {[0, 1, 2, 3].map((index) => {
            const x = 26 + index * 158
            return (
              <g key={index}>
                <rect
                  x={x}
                  y={100}
                  width={144}
                  height={204}
                  rx={10}
                  strokeWidth={1.5}
                  className={boxClass('active')}
                />
                <text
                  x={x + 72}
                  y={130}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  shard {index + 1}
                </text>
                <text
                  x={x + 72}
                  y={154}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-600 font-mono dark:fill-slate-300"
                >
                  customer_id % 4 = {index}
                </text>
                <text
                  x={x + 72}
                  y={214}
                  textAnchor="middle"
                  fontSize={10}
                  className="fill-slate-700 dark:fill-slate-200"
                >
                  بخشی از داده
                </text>
                <text
                  x={x + 72}
                  y={238}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-500 font-mono dark:fill-slate-400"
                >
                  ~ 1/4 of rows
                </text>
              </g>
            )
          })}
        </>
      ) : null}

      {snapshot.mode === 'replicas' ? (
        <>
          <rect
            x={40}
            y={84}
            width={300}
            height={222}
            rx={12}
            strokeWidth={1.5}
            className={boxClass('idle')}
          />
          <text
            x={190}
            y={112}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            Shard 1
          </text>
          <NodeBox
            x={58}
            y={150}
            width={126}
            height={110}
            title="Replica 1a"
            subtitle="کپی کامل"
            mark="active"
            titleSize={10}
          />
          <NodeBox
            x={198}
            y={150}
            width={126}
            height={110}
            title="Replica 1b"
            subtitle="کپی کامل"
            mark="ok"
            titleSize={10}
          />
          <Arrow d="M184 205 L198 205" active />

          <rect
            x={380}
            y={84}
            width={260}
            height={222}
            rx={12}
            strokeWidth={1.5}
            className={boxClass('active')}
          />
          <text
            x={510}
            y={120}
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            Replica چیست؟
          </text>
          <text
            x={510}
            y={164}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            کپی کامل یک shard
          </text>
          <text
            x={510}
            y={196}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            برای دسترس‌پذیری
          </text>
          <text
            x={510}
            y={228}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            و پخش بار خواندن
          </text>
          <text
            x={510}
            y={266}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            اگر یک کپی از دست برود، کپی دیگر می‌ماند
          </text>
        </>
      ) : null}

      {snapshot.mode === 'cluster' ? (
        <>
          <rect
            x={26}
            y={62}
            width={628}
            height={274}
            rx={14}
            strokeWidth={1.6}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={88}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            cluster: bank-analytics
          </text>
          <text
            x={340}
            y={106}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            مجموعه‌ای از shard ها و replica ها با یک نام در فایل تنظیمات
          </text>
          {[0, 1].map((shardIndex) => {
            const groupX = 48 + shardIndex * 306
            return (
              <g key={shardIndex}>
                <rect
                  x={groupX}
                  y={122}
                  width={278}
                  height={182}
                  rx={10}
                  strokeWidth={1.4}
                  className={boxClass('idle')}
                />
                <text
                  x={groupX + 139}
                  y={146}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  className="fill-slate-900 font-mono dark:fill-slate-100"
                >
                  Shard {shardIndex + 1}
                </text>
                <NodeBox
                  x={groupX + 18}
                  y={162}
                  width={242}
                  height={54}
                  title={`Replica ${shardIndex + 1}a`}
                  subtitle="کپی کامل shard"
                  mark="active"
                  titleSize={10}
                />
                <NodeBox
                  x={groupX + 18}
                  y={234}
                  width={242}
                  height={54}
                  title={`Replica ${shardIndex + 1}b`}
                  subtitle="کپی کامل shard"
                  mark="ok"
                  titleSize={10}
                />
              </g>
            )
          })}
        </>
      ) : null}

      {snapshot.mode === 'pipeline' ? (
        <>
          <NodeBox
            x={18}
            y={42}
            width={104}
            height={56}
            title="منابع رویداد"
            subtitle="کانال · CDC · تسویه"
            mark={pipelineMarks.programs}
            titleSize={9}
          />
          <NodeBox
            x={142}
            y={42}
            width={104}
            height={56}
            title="Kafka topic"
            subtitle="قرارداد نسخه‌دار"
            mark={pipelineMarks.kafka}
            titleSize={9.5}
          />
          <Arrow d="M122 70 L138 70" active={pipelineMarks.programs === 'active'} />
          <Arrow d="M246 70 L276 70" active={pipelineMarks.kafka === 'active'} />

          <rect
            x={268}
            y={26}
            width={394}
            height={92}
            rx={12}
            strokeWidth={1.7}
            className={boxClass('active')}
          />
          <text
            x={280}
            y={40}
            fontSize={10}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ClickHouse
          </text>
          <NodeBox
            x={280}
            y={48}
            width={96}
            height={46}
            title="Kafka table"
            mark={pipelineMarks.kafkaEngine}
            titleSize={9}
          />
          <NodeBox
            x={394}
            y={48}
            width={96}
            height={46}
            title="Materialized View"
            mark={pipelineMarks.mv}
            titleSize={7.5}
          />
          <NodeBox
            x={508}
            y={48}
            width={140}
            height={46}
            title="History (MergeTree)"
            mark={pipelineMarks.mt}
            titleSize={8.5}
          />
          <Arrow d="M376 70 L390 70" active />
          <Arrow d="M490 70 L504 70" active />

          <NodeBox
            x={18}
            y={140}
            width={130}
            height={66}
            title="PostgreSQL"
            subtitle="هستهٔ تراکنشی"
            mark={pipelineMarks.pg}
            titleSize={10}
          />
          <Arrow d="M83 140 L83 102" active />
          <text
            x={148}
            y={124}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            Debezium CDC
          </text>

          <NodeBox
            x={508}
            y={140}
            width={140}
            height={56}
            title="Latest + agg"
            subtitle="بازسازی کنترل‌شده"
            mark="active"
            titleSize={9}
          />
          <Arrow d="M578 94 L578 136" active />
          <Arrow d="M578 196 L578 230" active />
          <Arrow d="M335 230 L595 230" active />
          <Arrow d="M335 230 L335 264" active />
          <Arrow d="M465 230 L465 264" active />
          <Arrow d="M595 230 L595 264" active />

          <NodeBox
            x={280}
            y={268}
            width={110}
            height={56}
            title="Grafana"
            mark={pipelineMarks.consumers}
            titleSize={10}
          />
          <NodeBox
            x={410}
            y={268}
            width={110}
            height={56}
            title="BI tools"
            mark={pipelineMarks.consumers}
            titleSize={10}
          />
          <NodeBox
            x={540}
            y={268}
            width={110}
            height={56}
            title="Reporting API"
            mark={pipelineMarks.consumers}
            titleSize={9}
          />

          <text
            x={83}
            y={230}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            {separation ? 'بار گزارش به این هسته نمی‌رسد' : 'ثبت تراکنش‌های اصلی'}
          </text>
          <text
            x={83}
            y={250}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-400 font-mono dark:fill-slate-500"
          >
            {separation ? 'writes stay untouched' : 'system of record'}
          </text>
        </>
      ) : null}

      {snapshot.mode === 'principles' ? (
        <>
          {[
            {
              title: '۱. تاریخچهٔ نسخه‌دار',
              lines: ['به‌جای بازنویسی،', 'نسخهٔ جدید ثبت کن', 'گزارش از آخرین وضعیت'],
            },
            {
              title: '۲. دو روی یک تصمیم',
              lines: ['نوشتن دسته‌ای', 'خواندن ستونی', 'هر دو از یک مدل می‌آیند'],
            },
            {
              title: '۳. کار سنگین در پس‌زمینه',
              lines: ['مرتب‌سازی و ادغام', 'و TTL در پس‌زمینه', 'merge شرط صحت نیست'],
            },
          ].map((card, index) => {
            const x = 24 + index * 220
            return (
              <g key={card.title}>
                <rect
                  x={x}
                  y={48}
                  width={192}
                  height={164}
                  rx={10}
                  strokeWidth={1.5}
                  className={boxClass(index === 2 ? 'ok' : 'active')}
                />
                <text
                  x={x + 96}
                  y={80}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={700}
                  className="fill-slate-900 dark:fill-slate-100"
                >
                  {card.title}
                </text>
                {card.lines.map((line, lineIndex) => (
                  <text
                    key={line}
                    x={x + 96}
                    y={116 + lineIndex * 26}
                    textAnchor="middle"
                    fontSize={9.5}
                    className="fill-slate-700 dark:fill-slate-200"
                  >
                    {line}
                  </text>
                ))}
              </g>
            )
          })}
          <NodeBox
            x={48}
            y={258}
            width={150}
            height={50}
            title="INSERT دسته‌ای"
            subtitle="یک بلوک داده"
            mark="active"
            titleSize={9.5}
          />
          <NodeBox
            x={265}
            y={258}
            width={150}
            height={50}
            title="Part روی دیسک"
            subtitle="دادهٔ مرتب و فشرده"
            mark="active"
            titleSize={9.5}
          />
          <NodeBox
            x={482}
            y={258}
            width={150}
            height={50}
            title="Merge پس‌زمینه"
            subtitle="مرتب‌سازی · تجمیع · پاک‌سازی"
            mark="ok"
            titleSize={9.5}
          />
          <Arrow d="M198 283 L261 283" active />
          <Arrow d="M415 283 L478 283" active />
        </>
      ) : null}
    </ExplainerFrame>
  )
}
