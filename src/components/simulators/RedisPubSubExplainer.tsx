import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type SubscriberId = 'ali' | 'sara'

interface Snapshot {
  command: string
  result: string
  resultMark: Mark
  channelMark: Mark
  aliMark: Mark
  saraMark: Mark
  aliOnline: boolean
  saraOnline: boolean
  aliGot: number[]
  saraGot: number[]
  delivering: SubscriberId[]
  publishing: boolean
  lostGoal?: number
  caption: ReactNode
}

const GOAL_SCORES: Record<number, string> = {
  1: '1-0',
  2: '2-0',
  3: '3-0',
}

const SNAPSHOTS: Snapshot[] = [
  {
    command: 'SUBSCRIBE match:101',
    result: '"subscribe" · match:101 · count 1',
    resultMark: 'ok',
    channelMark: 'active',
    aliMark: 'ok',
    saraMark: 'ok',
    aliOnline: true,
    saraOnline: true,
    aliGot: [],
    saraGot: [],
    delivering: [],
    publishing: false,
    caption: (
      <>
        علی و سارا هر دو کانال <Ltr>match:101</Ltr> را مشترک شدند.{' '}
        <Ltr>Redis</Ltr> فقط فهرست همین دو اتصال را در حافظه دارد؛ هنوز پیامی
        منتشر نشده و هیچ تاریخی هم از پیام‌ها ذخیره نشده است.
      </>
    ),
  },
  {
    command: 'PUBLISH match:101 "goal 1-0"',
    result: '(integer) 2',
    resultMark: 'ok',
    channelMark: 'active',
    aliMark: 'active',
    saraMark: 'active',
    aliOnline: true,
    saraOnline: true,
    aliGot: [1],
    saraGot: [1],
    delivering: ['ali', 'sara'],
    publishing: true,
    caption: (
      <>
        پیام <Ltr>goal 1-0</Ltr> در همان لحظه به هر دو مشترک رسید. عدد بازگشتی
        ۲ یعنی دو گیرنده داشت. <Ltr>Redis</Ltr> بعد از تحویل هیچ نسخه‌ای از پیام
        نگه نمی‌دارد؛ تحویل تمام شده است.
      </>
    ),
  },
  {
    command: 'Sara: connection lost',
    result: 'subscription removed',
    resultMark: 'bad',
    channelMark: 'warn',
    aliMark: 'ok',
    saraMark: 'bad',
    aliOnline: true,
    saraOnline: false,
    aliGot: [1],
    saraGot: [1],
    delivering: [],
    publishing: false,
    caption: (
      <>
        اتصال سارا قطع شد. <Ltr>Redis</Ltr> از طریق <Ltr>TCP</Ltr> متوجه قطع
        اتصال می‌شود و اشتراک او را حذف می‌کند. هیچ پیامی برای تحویل بعدی کنار
        گذاشته نمی‌شود.
      </>
    ),
  },
  {
    command: 'PUBSUB NUMSUB match:101',
    result: 'match:101 → 1',
    resultMark: 'warn',
    channelMark: 'warn',
    aliMark: 'ok',
    saraMark: 'bad',
    aliOnline: true,
    saraOnline: false,
    aliGot: [1],
    saraGot: [1],
    delivering: [],
    publishing: false,
    caption: (
      <>
        <Ltr>PUBSUB NUMSUB</Ltr> فقط علی را می‌شمارد. کانال همچنان وجود دارد،
        اما سارا دیگر در فهرست مشترکان نیست؛ کسی هم از پیام‌های قبلی خبر ندارد.
      </>
    ),
  },
  {
    command: 'PUBLISH match:101 "goal 2-0"',
    result: '(integer) 1',
    resultMark: 'warn',
    channelMark: 'warn',
    aliMark: 'active',
    saraMark: 'bad',
    aliOnline: true,
    saraOnline: false,
    aliGot: [1, 2],
    saraGot: [1],
    delivering: ['ali'],
    publishing: true,
    lostGoal: 2,
    caption: (
      <>
        گل دوم فقط به علی رسید و <Ltr>PUBLISH</Ltr> عدد ۱ برگرداند. برای سارا
        این پیام اصلاً وجود ندارد: نه در صف، نه روی دیسک، نه در تاریخچه کانال.
      </>
    ),
  },
  {
    command: 'Sara: SUBSCRIBE match:101',
    result: '"subscribe" · match:101 · count 1',
    resultMark: 'ok',
    channelMark: 'active',
    aliMark: 'ok',
    saraMark: 'active',
    aliOnline: true,
    saraOnline: true,
    aliGot: [1, 2],
    saraGot: [1],
    delivering: [],
    publishing: false,
    lostGoal: 2,
    caption: (
      <>
        سارا دوباره وصل شد و همان کانال را مشترک کرد. فهرست دریافتی‌اش هنوز فقط
        گل اول است؛ <Ltr>Pub/Sub</Ltr> نه <Ltr>offset</Ltr> دارد و نه پیام‌های
        ازدست‌رفته را دوباره می‌فرستد.
      </>
    ),
  },
  {
    command: 'PUBLISH match:101 "goal 3-0"',
    result: '(integer) 2',
    resultMark: 'ok',
    channelMark: 'active',
    aliMark: 'active',
    saraMark: 'active',
    aliOnline: true,
    saraOnline: true,
    aliGot: [1, 2, 3],
    saraGot: [1, 3],
    delivering: ['ali', 'sara'],
    publishing: true,
    lostGoal: 2,
    caption: (
      <>
        گل سوم دوباره به هر دو رسید. سارا از این به بعد پیام‌ها را می‌گیرد، اما
        گل دوم برای همیشه از دست رفته است؛ هیچ دستوری نمی‌تواند آن را برگرداند.
      </>
    ),
  },
  {
    command: 'PUBSUB NUMSUB match:101',
    result: 'match:101 → 2',
    resultMark: 'ok',
    channelMark: 'idle',
    aliMark: 'ok',
    saraMark: 'warn',
    aliOnline: true,
    saraOnline: true,
    aliGot: [1, 2, 3],
    saraGot: [1, 3],
    delivering: [],
    publishing: false,
    lostGoal: 2,
    caption: (
      <>
        پایان داستان: علی سه گل را دید و سارا فقط دو گل. این همان تحویل{' '}
        <Ltr>at-most-once</Ltr> است: هر پیام حداکثر یک بار و فقط به مشترکان
        همان لحظه می‌رسد. اگر از دست رفتن پیام پذیرفتنی نیست، از{' '}
        <Ltr>Streams</Ltr> استفاده کنید.
      </>
    ),
  },
]

const PUBLISHER_X = 24
const PUBLISHER_Y = 150
const PUBLISHER_W = 150
const PUBLISHER_H = 112

const CHANNEL_X = 268
const CHANNEL_Y = 132
const CHANNEL_W = 224
const CHANNEL_H = 148

const SUB_X = 568
const SUB_W = 168
const SUB_H = 108
const ALI_Y = 90
const SARA_Y = 252

function Arrow({
  x1,
  y1,
  x2,
  y2,
  mark,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  mark: Mark
}) {
  const dx = x2 - x1
  const dy = y2 - y1
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length
  const px = -uy
  const py = ux
  const baseX = x2 - ux * 10
  const baseY = y2 - uy * 10

  const lineClass =
    mark === 'active'
      ? 'stroke-primary-500 dark:stroke-primary-400'
      : mark === 'bad'
        ? 'stroke-rose-400 dark:stroke-rose-500'
        : 'stroke-slate-300 dark:stroke-slate-700'
  const fillClass =
    mark === 'active'
      ? 'fill-primary-500 dark:fill-primary-400'
      : mark === 'bad'
        ? 'fill-rose-400 dark:fill-rose-500'
        : 'fill-slate-300 dark:fill-slate-700'

  return (
    <>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        strokeWidth={2}
        strokeDasharray={mark === 'bad' ? '5 4' : undefined}
        className={`transition-colors duration-500 motion-reduce:transition-none ${lineClass}`}
      />
      <polygon
        points={`${x2},${y2} ${baseX + px * 5},${baseY + py * 5} ${
          baseX - px * 5
        },${baseY - py * 5}`}
        className={`transition-colors duration-500 motion-reduce:transition-none ${fillClass}`}
      />
    </>
  )
}

function gotLabel(goals: number[]): string {
  if (goals.length === 0) return 'got: —'
  return `got: ${goals.map((goal) => GOAL_SCORES[goal]).join(' · ')}`
}

export function RedisPubSubExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const subscriberCount =
    Number(snapshot.aliOnline) + Number(snapshot.saraOnline)

  const publisherArrow: Mark = snapshot.publishing ? 'active' : 'idle'
  const aliArrow: Mark = snapshot.delivering.includes('ali')
    ? 'active'
    : snapshot.aliOnline
      ? 'idle'
      : 'bad'
  const saraArrow: Mark = snapshot.delivering.includes('sara')
    ? 'active'
    : snapshot.saraOnline
      ? 'idle'
      : 'bad'

  return (
    <ExplainerFrame
      title="مشترکی که موقع انتشار آفلاین است، چه چیزی از دست می‌دهد؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={
        <span>
          channel: match:101 · subscribers: ali, sara · publisher: score-server ·
          history: none
        </span>
      }
      figureLabel="نمایش گام‌به‌گام تحویل پیام Pub/Sub در Redis؛ قطع اتصال یک مشترک، انتشار گل در زمان آفلاین بودن او و نبود تاریخچه برای بازیابی"
      viewBox="0 0 760 430"
      minWidth={680}
      footnote="برای خوانایی فقط دو مشترک و سه گل نمایش داده شده است؛ حذف اشتراک هنگام قطع اتصال، عدد بازگشتی PUBLISH و نبود هرگونه تاریخچه، همان رفتار واقعی Redis Pub/Sub است."
    >
      <text
        x={380}
        y={25}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      <rect
        x={160}
        y={37}
        width={440}
        height={27}
        rx={13}
        strokeWidth={1.4}
        className={boxClass(snapshot.resultMark)}
      />
      <text
        x={380}
        y={55}
        textAnchor="middle"
        className="fill-slate-800 font-mono text-[11px] font-bold dark:fill-slate-100"
      >
        {snapshot.result}
      </text>

      <rect
        x={PUBLISHER_X}
        y={PUBLISHER_Y}
        width={PUBLISHER_W}
        height={PUBLISHER_H}
        rx={12}
        strokeWidth={2}
        className={boxClass('idle')}
      />
      <text
        x={PUBLISHER_X + 12}
        y={PUBLISHER_Y + 22}
        className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
      >
        PUBLISHER
      </text>
      <text
        x={PUBLISHER_X + 12}
        y={PUBLISHER_Y + 44}
        className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        score-server
      </text>
      <text
        x={PUBLISHER_X + 12}
        y={PUBLISHER_Y + 66}
        className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
      >
        PUBLISH match:101
      </text>
      <text
        x={PUBLISHER_X + 12}
        y={PUBLISHER_Y + 86}
        className="fill-slate-400 font-mono text-[8.5px] dark:fill-slate-500"
      >
        fan-out to all subscribers
      </text>

      <Arrow
        x1={PUBLISHER_X + PUBLISHER_W}
        y1={PUBLISHER_Y + PUBLISHER_H / 2}
        x2={CHANNEL_X}
        y2={CHANNEL_Y + CHANNEL_H / 2}
        mark={publisherArrow}
      />
      <text
        x={(PUBLISHER_X + PUBLISHER_W + CHANNEL_X) / 2}
        y={PUBLISHER_Y + PUBLISHER_H / 2 - 8}
        textAnchor="middle"
        className={`font-mono text-[8.5px] font-bold ${
          snapshot.publishing
            ? 'fill-primary-600 dark:fill-primary-300'
            : 'fill-slate-400 dark:fill-slate-500'
        }`}
      >
        PUBLISH
      </text>

      <rect
        x={CHANNEL_X}
        y={CHANNEL_Y}
        width={CHANNEL_W}
        height={CHANNEL_H}
        rx={14}
        strokeWidth={2}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          snapshot.channelMark,
        )}`}
      />
      <text
        x={CHANNEL_X + CHANNEL_W / 2}
        y={CHANNEL_Y + 24}
        textAnchor="middle"
        className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
      >
        CHANNEL
      </text>
      <text
        x={CHANNEL_X + CHANNEL_W / 2}
        y={CHANNEL_Y + 52}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[16px] font-bold dark:fill-slate-100"
      >
        match:101
      </text>
      <text
        x={CHANNEL_X + CHANNEL_W / 2}
        y={CHANNEL_Y + 78}
        textAnchor="middle"
        className="fill-slate-600 font-mono text-[10px] dark:fill-slate-300"
      >
        {`subscribers: ${subscriberCount}`}
      </text>
      <text
        x={CHANNEL_X + CHANNEL_W / 2}
        y={CHANNEL_Y + 102}
        textAnchor="middle"
        className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
      >
        history: none
      </text>
      <text
        x={CHANNEL_X + CHANNEL_W / 2}
        y={CHANNEL_Y + 126}
        textAnchor="middle"
        className="fill-slate-400 font-mono text-[8.5px] dark:fill-slate-500"
      >
        no buffer · no replay
      </text>

      <Arrow
        x1={CHANNEL_X + CHANNEL_W}
        y1={CHANNEL_Y + 40}
        x2={SUB_X}
        y2={ALI_Y + SUB_H / 2}
        mark={aliArrow}
      />
      <Arrow
        x1={CHANNEL_X + CHANNEL_W}
        y1={CHANNEL_Y + CHANNEL_H - 40}
        x2={SUB_X}
        y2={SARA_Y + SUB_H / 2}
        mark={saraArrow}
      />

      <rect
        x={SUB_X}
        y={ALI_Y}
        width={SUB_W}
        height={SUB_H}
        rx={12}
        strokeWidth={2}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          snapshot.aliMark,
        )}`}
      />
      <text
        x={SUB_X + 12}
        y={ALI_Y + 20}
        className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
      >
        SUBSCRIBER
      </text>
      <text
        x={SUB_X + 12}
        y={ALI_Y + 42}
        className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        ali
      </text>
      <text
        x={SUB_X + 12}
        y={ALI_Y + 62}
        className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-300"
      >
        subscribed
      </text>
      <text
        x={SUB_X + 12}
        y={ALI_Y + 86}
        className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-300"
      >
        {gotLabel(snapshot.aliGot)}
      </text>

      <rect
        x={SUB_X}
        y={SARA_Y}
        width={SUB_W}
        height={SUB_H}
        rx={12}
        strokeWidth={2}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          snapshot.saraMark,
        )}`}
      />
      <text
        x={SUB_X + 12}
        y={SARA_Y + 20}
        className="fill-slate-400 font-mono text-[9px] font-bold dark:fill-slate-500"
      >
        SUBSCRIBER
      </text>
      <text
        x={SUB_X + 12}
        y={SARA_Y + 42}
        className="fill-slate-800 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        sara
      </text>
      <text
        x={SUB_X + 12}
        y={SARA_Y + 62}
        className={`font-mono text-[9.5px] font-bold ${
          snapshot.saraOnline
            ? 'fill-emerald-700 dark:fill-emerald-300'
            : 'fill-rose-600 dark:fill-rose-400'
        }`}
      >
        {snapshot.saraOnline ? 'subscribed' : 'disconnected'}
      </text>
      <text
        x={SUB_X + 12}
        y={SARA_Y + 86}
        className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-300"
      >
        {gotLabel(snapshot.saraGot)}
      </text>

      {snapshot.lostGoal !== undefined ? (
        <g>
          <rect
            x={CHANNEL_X}
            y={296}
            width={CHANNEL_W}
            height={34}
            rx={10}
            strokeWidth={1.6}
            className={boxClass('bad')}
          />
          <text
            x={CHANNEL_X + CHANNEL_W / 2}
            y={318}
            textAnchor="middle"
            className="fill-rose-700 font-mono text-[10px] font-bold dark:fill-rose-300"
          >
            {`goal ${GOAL_SCORES[snapshot.lostGoal]} · lost forever`}
          </text>
        </g>
      ) : null}

      <text
        x={380}
        y={404}
        textAnchor="middle"
        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
      >
        at-most-once · delivered only to subscribers online at publish time
      </text>
    </ExplainerFrame>
  )
}
