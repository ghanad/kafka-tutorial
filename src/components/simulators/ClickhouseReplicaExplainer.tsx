import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'

interface ReplicaSnapshot {
  caption: ReactNode
  time: string
  quorumText: string
  quorumMark: Mark
  hasA: boolean
  hasB: boolean
  writeActive: boolean
  acked: boolean
  waiting: boolean
  fetchActive: boolean
  readTarget: 'A' | 'B' | null
  readResult: 'stale' | 'fresh' | null
  bDown: boolean
  aMark: Mark
  bMark: Mark
}

const SNAPSHOTS: ReplicaSnapshot[] = [
  {
    caption: (
      <>
        در <Ltr>t = 0s</Ltr> دسته‌ی <Ltr>INSERT batch_01</Ltr> روی{' '}
        <Ltr>Replica A</Ltr> نوشته می‌شود و A قطعه (part) را ذخیره می‌کند. چون{' '}
        <Ltr>insert_quorum = 1</Ltr> است، فرستنده همین یک تأیید را کافی می‌داند
        و <Ltr>ack</Ltr> می‌گیرد؛ <Ltr>Replica B</Ltr> هنوز این دسته را ندارد.
      </>
    ),
    time: 't = 0s',
    quorumText: 'insert_quorum = 1',
    quorumMark: 'ok',
    hasA: true,
    hasB: false,
    writeActive: true,
    acked: true,
    waiting: false,
    fetchActive: false,
    readTarget: null,
    readResult: null,
    bDown: false,
    aMark: 'active',
    bMark: 'idle',
  },
  {
    caption: (
      <>
        در <Ltr>t = 2s</Ltr> کلاینت از <Ltr>Replica B</Ltr> می‌خواند. B هنوز دسته
        را نگرفته، پس نتیجه قدیمی است و <Ltr>batch_01</Ltr> در پاسخ نیست. این
        عقب‌افتادگی <Ltr>replication lag</Ltr> است، نه از دست رفتن داده؛ نسخه‌ی
        سالم هنوز روی A قرار دارد.
      </>
    ),
    time: 't = 2s',
    quorumText: 'insert_quorum = 1',
    quorumMark: 'ok',
    hasA: true,
    hasB: false,
    writeActive: false,
    acked: true,
    waiting: false,
    fetchActive: false,
    readTarget: 'B',
    readResult: 'stale',
    bDown: false,
    aMark: 'ok',
    bMark: 'warn',
  },
  {
    caption: (
      <>
        در <Ltr>t = 5s</Ltr>، B قطعه را از A می‌گیرد (fetch) و هر دو نسخه{' '}
        <Ltr>batch_01</Ltr> را دارند. حالا خواندن از B هم نتیجه تازه می‌دهد؛ فاصله‌ی
        ۵ ثانیه‌ای همان تأخیر همگام‌سازی بود.
      </>
    ),
    time: 't = 5s',
    quorumText: 'insert_quorum = 1',
    quorumMark: 'ok',
    hasA: true,
    hasB: true,
    writeActive: false,
    acked: true,
    waiting: false,
    fetchActive: true,
    readTarget: 'B',
    readResult: 'fresh',
    bDown: false,
    aMark: 'ok',
    bMark: 'ok',
  },
  {
    caption: (
      <>
        حالا <Ltr>insert_quorum = 2</Ltr> است. در <Ltr>t = 0s</Ltr> دسته روی A
        ذخیره می‌شود، ولی فرستنده <Ltr>ack</Ltr> نمی‌گیرد تا B هم در{' '}
        <Ltr>t = 5s</Ltr> نسخه‌ی خود را ذخیره کند. تا رسیدن تأیید دوم، نوشتن از
        دید فرستنده کامل نشده است.
      </>
    ),
    time: 't = 0s → 5s',
    quorumText: 'insert_quorum = 2',
    quorumMark: 'warn',
    hasA: true,
    hasB: false,
    writeActive: true,
    acked: false,
    waiting: true,
    fetchActive: true,
    readTarget: null,
    readResult: null,
    bDown: false,
    aMark: 'active',
    bMark: 'warn',
  },
  {
    caption: (
      <>
        اگر B از کار بیفتد و <Ltr>insert_quorum = 2</Ltr> باشد، ثبت موفق باید تأیید
        دوم را بگیرد؛ در این مدل <Ltr>timeout</Ltr> نداریم، پس فرستنده منتظر
        می‌ماند. با <Ltr>insert_quorum = 1</Ltr> همان ثبت موفق می‌شود، اما B در
        دسترس نیست و خواندن از آن کهنه است؛ پس مسیر کلاینت باید نسخه‌ی سالم (A)
        را انتخاب کند.
      </>
    ),
    time: 'B down',
    quorumText: 'insert_quorum = 2',
    quorumMark: 'bad',
    hasA: true,
    hasB: false,
    writeActive: true,
    acked: false,
    waiting: true,
    fetchActive: false,
    readTarget: 'A',
    readResult: 'fresh',
    bDown: true,
    aMark: 'active',
    bMark: 'bad',
  },
  {
    caption: (
      <>
        قاعده کلی: <Ltr>replication lag</Ltr> یعنی نسخه‌ی دیگر هنوز نرسیده، نه اینکه
        داده از دست رفته باشد. <Ltr>insert_quorum</Ltr> را بر اساس قرارداد داده
        انتخاب کنید — تحمل خرابی در برابر خواندن تازه — و مسیر اتصال کلاینت را
        طوری بسازید که در صورت خرابی یک نسخه، نسخه‌ی سالم را انتخاب کند.
      </>
    ),
    time: 't = 5s',
    quorumText: 'insert_quorum = 1 یا 2',
    quorumMark: 'idle',
    hasA: true,
    hasB: true,
    writeActive: false,
    acked: true,
    waiting: false,
    fetchActive: false,
    readTarget: 'B',
    readResult: 'fresh',
    bDown: false,
    aMark: 'ok',
    bMark: 'ok',
  },
]

export function ClickhouseReplicaExplainer() {
  const [step, setStep] = useState(0)
  const s = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا خواندن از Replica عقب‌افتاده خطا نیست و insert_quorum چه چیزی را منتظر می‌گذارد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={s.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="دو نسخه Replica A و Replica B، دسته insert، تأخیر پنج ثانیه‌ای، تأیید insert_quorum و مسیر خواندن کلاینت"
      viewBox="0 0 680 380"
      minWidth={620}
      context={
        <span>Replica A + Replica B · batch_01 · replication delay: 5s · insert_quorum: 1 / 2</span>
      }
      footnote="داده‌ی دسته در دو نسخه یکی است؛ فقط زمان رسیدن آن به B پنج ثانیه دیرتر است. مدل timeout برای انتظار تأیید دوم ندارد."
    >
      <defs>
        <marker
          id="replica-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-slate-400 dark:fill-slate-500" />
        </marker>
        <marker
          id="replica-arrow-active"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-primary-500 dark:fill-primary-400" />
        </marker>
      </defs>

      <rect
        x={40}
        y={12}
        width={180}
        height={44}
        rx={8}
        strokeWidth={1.5}
        className={`${boxClass(s.writeActive ? 'active' : 'idle')} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={130}
        y={31}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        sender · INSERT
      </text>
      <text
        x={130}
        y={47}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        batch_01
      </text>

      <path
        d="M130 56 L130 92"
        fill="none"
        strokeWidth={s.writeActive ? 2.5 : 1.2}
        strokeDasharray="4 3"
        markerEnd={s.writeActive ? 'url(#replica-arrow-active)' : 'url(#replica-arrow)'}
        className={`${edgeClass(s.writeActive)} transition-colors duration-300 motion-reduce:transition-none`}
      />

      {s.acked || s.waiting ? (
        <g>
          <rect
            x={200}
            y={63}
            width={180}
            height={22}
            rx={11}
            strokeWidth={1.2}
            className={`${boxClass(s.acked ? 'ok' : 'warn')} transition-colors duration-300 motion-reduce:transition-none`}
          />
          <text
            x={290}
            y={78}
            textAnchor="middle"
            fontSize={9}
            className={
              s.acked
                ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
                : 'fill-amber-700 font-mono dark:fill-amber-300'
            }
          >
            {s.acked ? 'ack ✓' : 'waiting for 2nd ack'}
          </text>
        </g>
      ) : null}

      <rect
        x={420}
        y={12}
        width={220}
        height={44}
        rx={8}
        strokeWidth={1.5}
        className={`${boxClass(s.quorumMark)} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={530}
        y={30}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {s.time}
      </text>
      <text
        x={530}
        y={46}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        {s.quorumText}
      </text>

      <rect
        x={40}
        y={96}
        width={220}
        height={148}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(s.aMark)} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={56}
        y={120}
        fontSize={12}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        Replica A
      </text>
      <text
        x={244}
        y={120}
        textAnchor="end"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {s.hasA ? 'has part' : 'empty'}
      </text>
      <rect
        x={56}
        y={134}
        width={188}
        height={50}
        rx={6}
        strokeWidth={1.2}
        className={boxClass(s.hasA ? 'ok' : 'muted')}
      />
      <text
        x={150}
        y={156}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {s.hasA ? 'batch_01' : 'no batch'}
      </text>
      <text
        x={150}
        y={173}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-600 dark:fill-slate-300"
      >
        {s.hasA ? 'part stored' : 'empty'}
      </text>

      <path
        d="M264 165 L414 165"
        fill="none"
        strokeWidth={s.fetchActive ? 2.5 : 1.2}
        strokeDasharray="5 4"
        markerEnd={s.fetchActive ? 'url(#replica-arrow-active)' : 'url(#replica-arrow)'}
        className={`${edgeClass(s.fetchActive)} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={340}
        y={153}
        textAnchor="middle"
        fontSize={9}
        className={
          s.fetchActive
            ? 'fill-primary-600 font-mono dark:fill-primary-300'
            : 'fill-slate-400 font-mono dark:fill-slate-500'
        }
      >
        fetch part
      </text>
      <text
        x={340}
        y={184}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        {s.hasB ? 'synced @ t = 5s' : 'delay 5s'}
      </text>

      <rect
        x={420}
        y={96}
        width={220}
        height={148}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(s.bMark)} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={436}
        y={120}
        fontSize={12}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        Replica B
      </text>
      <text
        x={624}
        y={120}
        textAnchor="end"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {s.bDown ? 'offline' : s.hasB ? 'has part' : 'waiting'}
      </text>
      <rect
        x={436}
        y={134}
        width={188}
        height={50}
        rx={6}
        strokeWidth={1.2}
        className={boxClass(s.bDown ? 'bad' : s.hasB ? 'ok' : 'muted')}
      />
      <text
        x={530}
        y={156}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {s.bDown ? 'B down' : s.hasB ? 'batch_01' : 'no batch'}
      </text>
      <text
        x={530}
        y={173}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-600 dark:fill-slate-300"
      >
        {s.bDown ? 'unreachable' : s.hasB ? 'part stored' : 'replication lag'}
      </text>

      <path
        d="M282 292 C240 274 190 260 152 244"
        fill="none"
        strokeWidth={s.readTarget === 'A' ? 2.5 : 1.2}
        strokeDasharray="4 3"
        markerEnd={
          s.readTarget === 'A' ? 'url(#replica-arrow-active)' : 'url(#replica-arrow)'
        }
        className={`${edgeClass(s.readTarget === 'A')} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <path
        d="M398 292 C440 274 490 260 528 244"
        fill="none"
        strokeWidth={s.readTarget === 'B' ? 2.5 : 1.2}
        strokeDasharray="4 3"
        markerEnd={
          s.readTarget === 'B' ? 'url(#replica-arrow-active)' : 'url(#replica-arrow)'
        }
        className={`${edgeClass(s.readTarget === 'B')} transition-colors duration-300 motion-reduce:transition-none`}
      />

      <rect
        x={230}
        y={292}
        width={220}
        height={58}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(
          s.readResult === 'stale' ? 'warn' : s.readResult === 'fresh' ? 'ok' : 'idle',
        )} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={340}
        y={314}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        client read
      </text>
      <text
        x={340}
        y={333}
        textAnchor="middle"
        fontSize={10}
        className={
          s.readResult === 'stale'
            ? 'fill-amber-700 font-mono dark:fill-amber-300'
            : s.readResult === 'fresh'
              ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
              : 'fill-slate-500 font-mono dark:fill-slate-400'
        }
      >
        {s.readResult === 'stale'
          ? 'stale result · batch missing'
          : s.readResult === 'fresh'
            ? 'fresh result'
            : '—'}
      </text>
    </ExplainerFrame>
  )
}
