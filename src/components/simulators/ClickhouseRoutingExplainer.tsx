import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface ShardDatum {
  pay: number
  search: number
}

type Mode = 'idle' | 'service' | 'service5' | 'hash' | 'query' | 'risk' | 'rule'

interface Snapshot {
  caption: ReactNode
  shardCount: number
  shards: ShardDatum[]
  marks: Mark[]
  showHashRow: boolean
  mode: Mode
}

const EMPTY_3: ShardDatum[] = [
  { pay: 0, search: 0 },
  { pay: 0, search: 0 },
  { pay: 0, search: 0 },
]

const SERVICE_3: ShardDatum[] = [
  { pay: 90, search: 0 },
  { pay: 0, search: 10 },
  { pay: 0, search: 0 },
]

const SERVICE_5: ShardDatum[] = [
  { pay: 90, search: 0 },
  { pay: 0, search: 10 },
  { pay: 0, search: 0 },
  { pay: 0, search: 0 },
  { pay: 0, search: 0 },
]

const HASH_3: ShardDatum[] = [
  { pay: 30, search: 4 },
  { pay: 30, search: 3 },
  { pay: 30, search: 3 },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ۱۰۰ رخداد وارد می‌شود: ۹۰ رخداد <Ltr className="font-mono">pay</Ltr> و ۱۰
        رخداد <Ltr className="font-mono">search</Ltr>. سه شارد خالی منتظر توزیع‌اند
        و هنوز هیچ کلید مسیریابی اعمال نشده است.
      </>
    ),
    shardCount: 3,
    shards: EMPTY_3,
    marks: ['muted', 'muted', 'muted'],
    showHashRow: false,
    mode: 'idle',
  },
  {
    caption: (
      <>
        با کلید <Ltr className="font-mono">service</Ltr>، هر ۹۰ رخداد{' '}
        <Ltr className="font-mono">pay</Ltr> به شارد ۱ می‌روند و ۱۰ رخداد{' '}
        <Ltr className="font-mono">search</Ltr> در شارد ۲ می‌نشینند؛ شارد ۳ خالی
        می‌ماند. هش یک کلید ثابت همیشه یک شارد را انتخاب می‌کند، پس کلید داغ را
        نمی‌توان شکست.
      </>
    ),
    shardCount: 3,
    shards: SERVICE_3,
    marks: ['bad', 'active', 'muted'],
    showHashRow: false,
    mode: 'service',
  },
  {
    caption: (
      <>
        حتی با ۵ شارد هم ۹۰ رخداد <Ltr className="font-mono">pay</Ltr> روی همان
        یک شارد می‌ماند و چهار شارد دیگر روی هم ۱۰ رخداد{' '}
        <Ltr className="font-mono">search</Ltr> را دارند. افزودن شارد، گلوگاه کلید
        داغ را باز نمی‌کند.
      </>
    ),
    shardCount: 5,
    shards: SERVICE_5,
    marks: ['bad', 'active', 'muted', 'muted', 'muted'],
    showHashRow: false,
    mode: 'service5',
  },
  {
    caption: (
      <>
        اگر به‌جای سرویس از <Ltr className="font-mono">cityHash64(request_id)</Ltr>{' '}
        استفاده کنیم، مدل ایده‌آل مقایسه‌ای ۱۰۰ رخداد را تقریباً ۳۴/۳۳/۳۳ بین سه
        شارد پخش می‌کند. این توزیع فقط یک مرجع ایده‌آل است؛ هش واقعی می‌تواند دو
        رخداد از دو سرویس را هم روی یک شارد بیندازد.
      </>
    ),
    shardCount: 3,
    shards: SERVICE_3,
    marks: ['warn', 'idle', 'muted'],
    showHashRow: true,
    mode: 'hash',
  },
  {
    caption: (
      <>
        هزینه پخش‌شدن: گزارش یک سرویس حالا باید از هر سه شارد بخواند و نتیجه را جمع
        کند. در عوض در هر شارد محلی،{' '}
        <Ltr className="font-mono">ORDER BY (service, ts)</Ltr> همچنان مفید است و
        خواندن محدوده یک سرویس را ارزان می‌کند.
      </>
    ),
    shardCount: 3,
    shards: SERVICE_3,
    marks: ['warn', 'idle', 'muted'],
    showHashRow: true,
    mode: 'query',
  },
  {
    caption: (
      <>
        دو خطر تولید: شناسه خالی یا ثابت <Ltr className="font-mono">unknown</Ltr>{' '}
        همیشه به یک شارد هش می‌شود و آن را داغ می‌کند؛ و تقسیم مساوی ردیف‌ها
        (۳۴/۳۳/۳۳) تضمینی برای بایت نیست، چون سهم بایت می‌تواند ۵۲٪/۲۹٪/۱۹٪ باشد.
        سهم بایت هر شارد را جدا اندازه بگیرید.
      </>
    ),
    shardCount: 3,
    shards: SERVICE_3,
    marks: ['warn', 'idle', 'muted'],
    showHashRow: true,
    mode: 'risk',
  },
  {
    caption: (
      <>
        قاعده: کلید با کاردینالیتی بالا بار را پخش می‌کند و کلید کم‌تنوع یا داغ آن
        را روی یک شارد جمع می‌کند. برای گزارش‌های هر سرویس، هزینه{' '}
        <Ltr className="font-mono">fan-out</Ltr> را با مزیت پخش بار بسنجید.
      </>
    ),
    shardCount: 3,
    shards: SERVICE_3,
    marks: ['warn', 'idle', 'muted'],
    showHashRow: true,
    mode: 'rule',
  },
]

const ROW_X = 258
const ROW_WIDTH = 398

function ShardColumns({
  y,
  height,
  shards,
  marks,
}: {
  y: number
  height: number
  shards: ShardDatum[]
  marks: Mark[]
}) {
  const n = shards.length
  const gap = 10
  const w = (ROW_WIDTH - (n - 1) * gap) / n
  const inner = w - 20

  return (
    <g>
      {shards.map((shard, index) => {
        const x = ROW_X + index * (w + gap)
        const cx = x + w / 2
        const total = shard.pay + shard.search
        const payWidth = (shard.pay / 100) * inner
        const searchWidth = (shard.search / 100) * inner
        return (
          <g key={index}>
            <rect
              x={x}
              y={y}
              width={w}
              height={height}
              rx={8}
              strokeWidth={1.4}
              className={boxClass(marks[index] ?? 'idle')}
            />
            <text
              x={cx}
              y={y + 18}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              shard {index + 1}
            </text>
            <text
              x={cx}
              y={y + 44}
              textAnchor="middle"
              fontSize={20}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {total}
            </text>
            <text
              x={cx}
              y={y + 60}
              textAnchor="middle"
              fontSize={8.5}
              className={
                total > 0
                  ? 'fill-slate-600 font-mono dark:fill-slate-300'
                  : 'fill-slate-400 dark:fill-slate-500'
              }
            >
              {total === 0
                ? '—'
                : shard.pay > 0 && shard.search > 0
                  ? `${shard.pay}p + ${shard.search}s`
                  : shard.pay > 0
                    ? `${shard.pay} pay`
                    : `${shard.search} search`}
            </text>
            <rect
              x={x + 10}
              y={y + height - 22}
              width={inner}
              height={10}
              rx={4}
              className="fill-slate-200 dark:fill-slate-800"
            />
            {shard.pay > 0 ? (
              <rect
                x={x + 10}
                y={y + height - 22}
                width={payWidth}
                height={10}
                rx={4}
                className="fill-primary-500 dark:fill-primary-400"
              />
            ) : null}
            {shard.search > 0 ? (
              <rect
                x={x + 10 + payWidth}
                y={y + height - 22}
                width={searchWidth}
                height={10}
                rx={4}
                className="fill-amber-500 dark:fill-amber-400"
              />
            ) : null}
          </g>
        )
      })}
    </g>
  )
}

export function ClickhouseRoutingExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const shardWidth = (ROW_WIDTH - (snapshot.shardCount - 1) * 10) / snapshot.shardCount
  const hashCenters = HASH_3.map((_, index) => ROW_X + index * (126 + 10) + 126 / 2)

  return (
    <ExplainerFrame
      title="چرا کلید service همه پرداخت‌ها را روی یک ماشین جمع می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="توزیع ۱۰۰ رخداد پرداخت و جست‌وجو بین شاردها با کلید سرویس و مقایسه با هش شناسه درخواست"
      viewBox="0 0 680 404"
      minWidth={620}
      context={
        <span>100 events · pay 90% / search 10% · 3 shards · service vs cityHash64(request_id)</span>
      }
      footnote="مدل هش‌شده ایده‌آل است؛ در عمل cityHash64 توزیع تقریبی می‌دهد و ممکن است چند سرویس در یک شارد جمع شوند."
    >
      <rect
        x={24}
        y={24}
        width={210}
        height={138}
        rx={8}
        strokeWidth={1.4}
        className={boxClass(snapshot.mode === 'idle' ? 'active' : 'idle')}
      />
      <text
        x={129}
        y={44}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        رخدادهای ورودی
      </text>
      {Array.from({ length: 100 }, (_, index) => {
        const col = index % 20
        const row = Math.floor(index / 20)
        const isPay = index < 90
        return (
          <circle
            key={index}
            cx={42 + col * 9}
            cy={64 + row * 10.5}
            r={3.1}
            className={
              isPay
                ? 'fill-primary-500 dark:fill-primary-400'
                : 'fill-amber-500 dark:fill-amber-400'
            }
          />
        )
      })}
      <circle cx={40} cy={129} r={3.4} className="fill-primary-500 dark:fill-primary-400" />
      <text x={48} y={133} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
        pay 90
      </text>
      <circle cx={126} cy={129} r={3.4} className="fill-amber-500 dark:fill-amber-400" />
      <text x={134} y={133} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
        search 10
      </text>
      <text x={129} y={152} textAnchor="middle" fontSize={10} className="fill-slate-500 dark:fill-slate-400">
        ۱۰۰ رخداد · ۳ شارد
      </text>

      <text
        x={ROW_X}
        y={44}
        fontSize={11}
        fontWeight={700}
        className="fill-slate-700 dark:fill-slate-200"
      >
        مسیریابی بر اساس کلید سرویس
      </text>
      <ShardColumns
        y={54}
        height={96}
        shards={snapshot.shards}
        marks={snapshot.marks}
      />
      {snapshot.shardCount === 5 ? (
        <text
          x={ROW_X + shardWidth - 6}
          y={166}
          textAnchor="end"
          fontSize={9}
          className="fill-amber-600 dark:fill-amber-400"
        >
          یک شارد ۹۰٪ بار؛ چهار شارد دیگر مجموعاً ۱۰٪
        </text>
      ) : null}

      {snapshot.showHashRow ? (
        <g>
          <text
            x={ROW_X}
            y={184}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-700 dark:fill-slate-200"
          >
            هش شناسه درخواست — مدل ایده‌آل مقایسه‌ای
          </text>
          <text
            x={ROW_X}
            y={198}
            fontSize={10}
            className="fill-primary-600 font-mono dark:fill-primary-300"
          >
            cityHash64(request_id) · ~34 / 33 / 33
          </text>
          <ShardColumns
            y={206}
            height={92}
            shards={HASH_3}
            marks={snapshot.mode === 'hash' || snapshot.mode === 'rule' ? ['ok', 'ok', 'ok'] : ['idle', 'idle', 'idle']}
          />
        </g>
      ) : null}

      {snapshot.mode === 'query' ? (
        <g>
          <rect
            x={24}
            y={310}
            width={632}
            height={84}
            rx={8}
            strokeWidth={1.2}
            className={boxClass('idle')}
          />
          <rect
            x={34}
            y={322}
            width={160}
            height={58}
            rx={6}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text x={114} y={344} textAnchor="middle" fontSize={10} className="fill-slate-900 font-mono dark:fill-slate-100">
            report: pay
          </text>
          <text x={114} y={364} textAnchor="middle" fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
            all 3 shards
          </text>
          {hashCenters.map((cx) => (
            <path
              key={cx}
              d={`M114 322 L${cx} 298`}
              fill="none"
              strokeDasharray="4 3"
              strokeWidth={1.6}
              className={edgeClass(true)}
            />
          ))}
          <text x={236} y={338} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
            SELECT … WHERE service = &apos;pay&apos;
          </text>
          <text x={236} y={360} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            هر سه شارد باید پاسخ دهند
          </text>
          <text x={236} y={380} fontSize={10} className="fill-primary-600 font-mono dark:fill-primary-300">
            local: ORDER BY (service, ts)
          </text>
        </g>
      ) : null}

      {snapshot.mode === 'risk' ? (
        <g>
          <rect
            x={24}
            y={310}
            width={632}
            height={84}
            rx={8}
            strokeWidth={1.2}
            className={boxClass('warn')}
          />
          <text x={40} y={332} fontSize={10} fontWeight={700} className="fill-amber-700 font-mono dark:fill-amber-300">
            empty / &apos;unknown&apos; ids
          </text>
          <text x={40} y={352} fontSize={10} className="fill-slate-700 dark:fill-slate-200">
            شناسه خالی یا ثابت همیشه به یک شارد هش می‌شود.
          </text>
          <text x={40} y={374} fontSize={10} className="fill-slate-700 dark:fill-slate-200">
            ردیف مساوی به معنی بایت مساوی نیست.
          </text>
          <text x={344} y={328} fontSize={9} className="fill-slate-500 font-mono dark:fill-slate-400">
            bytes per shard (rows 34/33/33)
          </text>
          {[
            { label: 's1', value: 52 },
            { label: 's2', value: 29 },
            { label: 's3', value: 19 },
          ].map((item, index) => {
            const barY = 338 + index * 18
            return (
              <g key={item.label}>
                <text x={344} y={barY + 9} fontSize={9} className="fill-slate-600 font-mono dark:fill-slate-300">
                  {item.label}
                </text>
                <rect x={368} y={barY} width={180} height={11} rx={3} className="fill-slate-200 dark:fill-slate-800" />
                <rect
                  x={368}
                  y={barY}
                  width={(item.value / 52) * 180}
                  height={11}
                  rx={3}
                  className="fill-primary-500 dark:fill-primary-400"
                />
                <text x={560} y={barY + 9} fontSize={9} className="fill-slate-700 font-mono dark:fill-slate-200">
                  {item.value}%
                </text>
              </g>
            )
          })}
        </g>
      ) : null}

      {snapshot.mode === 'idle' || snapshot.mode === 'service' || snapshot.mode === 'service5' || snapshot.mode === 'hash' || snapshot.mode === 'rule' ? (
        <g>
          <rect
            x={24}
            y={310}
            width={632}
            height={84}
            rx={8}
            strokeWidth={1.2}
            className={boxClass(snapshot.mode === 'rule' ? 'ok' : 'idle')}
          />
          {snapshot.mode === 'idle' ? (
            <>
              <text x={40} y={338} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
                100 events = 90 pay + 10 search
              </text>
              <text x={40} y={362} fontSize={11} className="fill-slate-600 dark:fill-slate-300">
                هنوز کلیدی اعمال نشده؛ سه شارد خالی‌اند و رخدادها فقط رنگ سرویس را نشان می‌دهند.
              </text>
            </>
          ) : null}
          {snapshot.mode === 'service' ? (
            <>
              <text x={40} y={338} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
                service → 90 / 10 / 0
              </text>
              <text x={40} y={362} fontSize={11} className="fill-slate-600 dark:fill-slate-300">
                هش کلید ثابت است؛ ۹۰٪ پرداخت‌ها روی یک شارد می‌مانند و قابل تقسیم نیستند.
              </text>
            </>
          ) : null}
          {snapshot.mode === 'service5' ? (
            <>
              <text x={40} y={338} fontSize={11} className="fill-slate-700 font-mono dark:fill-slate-200">
                5 shards: 90 / 10 / 0 / 0 / 0
              </text>
              <text x={40} y={362} fontSize={11} className="fill-slate-600 dark:fill-slate-300">
                شارد بیشتر گلوگاه کلید داغ را باز نمی‌کند؛ فقط چند شارد خالی اضافه می‌شود.
              </text>
            </>
          ) : null}
          {snapshot.mode === 'hash' ? (
            <>
              <text x={40} y={338} fontSize={11} className="fill-primary-700 font-mono dark:fill-primary-300">
                cityHash64(request_id): ~34 / 33 / 33 (ideal)
              </text>
              <text x={40} y={362} fontSize={11} className="fill-slate-600 dark:fill-slate-300">
                این مدل ایده‌آل مقایسه است؛ هش واقعی دو سرویس را هم می‌تواند روی یک شارد بیندازد.
              </text>
            </>
          ) : null}
          {snapshot.mode === 'rule' ? (
            <>
              <text x={40} y={338} fontSize={11} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
                قاعده کلی
              </text>
              <text x={40} y={362} fontSize={11} className="fill-slate-700 dark:fill-slate-200">
                کلید با کاردینالیتی بالا بار را پخش می‌کند؛ کلید کم‌تنوع یا داغ بار را روی یک شارد جمع می‌کند.
              </text>
            </>
          ) : null}
        </g>
      ) : null}
    </ExplainerFrame>
  )
}
