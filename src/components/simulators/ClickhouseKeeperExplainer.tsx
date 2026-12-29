import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'

interface KeeperNode {
  name: string
  online: boolean
  leader: boolean
  meta: string
}

interface KeeperSnapshot {
  caption: ReactNode
  groupSize: 2 | 3
  quorum: number
  nodes: KeeperNode[]
  quorumMet: boolean
  colocated: boolean
  hostDown: boolean
  writeStatus: 'commit' | 'paused'
  formula: string
}

const SNAPSHOTS: KeeperSnapshot[] = [
  {
    caption: (
      <>
        گروه <Ltr>Keeper</Ltr> سه عضو دارد: <Ltr>K1</Ltr>، <Ltr>K2</Ltr> و{' '}
        <Ltr>K3</Ltr>. حد نصاب رأی{' '}
        <Ltr>quorum = floor(3 / 2) + 1 = 2</Ltr> است. هر سه آنلاین‌اند،{' '}
        <Ltr>K1</Ltr> رهبر شده و تغییرهای هماهنگ‌شده‌ی metadata با حداقل دو رأی
        ثبت (commit) می‌شوند.
      </>
    ),
    groupSize: 3,
    quorum: 2,
    nodes: [
      { name: 'K1', online: true, leader: true, meta: 'v7' },
      { name: 'K2', online: true, leader: false, meta: 'v7' },
      { name: 'K3', online: true, leader: false, meta: 'v7' },
    ],
    quorumMet: true,
    colocated: false,
    hostDown: false,
    writeStatus: 'commit',
    formula: 'quorum = floor(3/2)+1 = 2',
  },
  {
    caption: (
      <>
        <Ltr>K3</Ltr> از کار می‌افتد. دو عضو آنلاین مانده‌اند و{' '}
        <Ltr>2 ≥ 2</Ltr> است، پس حدنصاب برقرار است؛ <Ltr>K1</Ltr> و{' '}
        <Ltr>K2</Ltr> همچنان رأی می‌دهند و نوشتن هماهنگ‌شده‌ی metadata ادامه
        دارد.
      </>
    ),
    groupSize: 3,
    quorum: 2,
    nodes: [
      { name: 'K1', online: true, leader: true, meta: 'v7' },
      { name: 'K2', online: true, leader: false, meta: 'v7' },
      { name: 'K3', online: false, leader: false, meta: '—' },
    ],
    quorumMet: true,
    colocated: false,
    hostDown: false,
    writeStatus: 'commit',
    formula: 'quorum = floor(3/2)+1 = 2',
  },
  {
    caption: (
      <>
        حالا <Ltr>K2</Ltr> هم از کار می‌افتد و فقط <Ltr>K1</Ltr> آنلاین می‌ماند:{' '}
        <Ltr>1 &lt; 2</Ltr>، پس حدنصاب از دست رفته است. رأی‌گیری برای نوشتن
        هماهنگ‌شده‌ی metadata ممکن نیست و آن نوشتن‌ها متوقف می‌شوند، اما{' '}
        <Ltr>K1</Ltr> داده‌ی محلی موجود خود را هنوز می‌تواند بخواند.
      </>
    ),
    groupSize: 3,
    quorum: 2,
    nodes: [
      { name: 'K1', online: true, leader: true, meta: 'v7' },
      { name: 'K2', online: false, leader: false, meta: '—' },
      { name: 'K3', online: false, leader: false, meta: '—' },
    ],
    quorumMet: false,
    colocated: false,
    hostDown: false,
    writeStatus: 'paused',
    formula: 'quorum = floor(3/2)+1 = 2',
  },
  {
    caption: (
      <>
        مقایسه با گروه دوعضوی: <Ltr>quorum = floor(2 / 2) + 1 = 2</Ltr> است. با
        از کار افتادن یک عضو فقط <Ltr>1 &lt; 2</Ltr> رأی می‌ماند، پس گروه دوتایی
        عملاً صفر خرابی را تحمل می‌کند؛ برای تحمل یک خرابی حداقل سه عضو لازم
        است.
      </>
    ),
    groupSize: 2,
    quorum: 2,
    nodes: [
      { name: 'K1', online: true, leader: true, meta: 'v7' },
      { name: 'K2', online: false, leader: false, meta: '—' },
    ],
    quorumMet: false,
    colocated: false,
    hostDown: false,
    writeStatus: 'paused',
    formula: 'group = 2 · quorum = floor(2/2)+1 = 2',
  },
  {
    caption: (
      <>
        هر سه فرایند روی یک میزبان قرار گرفته‌اند. با خرابی همان میزبان هر سه
        همزمان از دست می‌روند: <Ltr>0 &lt; 2</Ltr> و اکثریت نداریم. اعضای{' '}
        <Ltr>Keeper</Ltr> را روی دامنه‌های خرابی جدا (میزبان یا رک متفاوت) پخش
        کنید تا خرابی یک میزبان فقط یک رأی را ببرد.
      </>
    ),
    groupSize: 3,
    quorum: 2,
    nodes: [
      { name: 'K1', online: false, leader: false, meta: '—' },
      { name: 'K2', online: false, leader: false, meta: '—' },
      { name: 'K3', online: false, leader: false, meta: '—' },
    ],
    quorumMet: false,
    colocated: true,
    hostDown: true,
    writeStatus: 'paused',
    formula: 'online = 0 · quorum = 2',
  },
  {
    caption: (
      <>
        قاعده کلی: اکثریت <Ltr>Keeper</Ltr> برای ثبت هماهنگ metadata با{' '}
        <Ltr>insert_quorum</Ltr> یک <Ltr>INSERT</Ltr> فرق دارد. تا وقتی حداقل{' '}
        <Ltr>floor(n / 2) + 1</Ltr> عضو سالم باشد، نوشتن هماهنگ ادامه دارد؛ با از
        دست رفتن اکثریت، آن نوشتن متوقف می‌شود ولی خواندن داده‌ی محلی موجود هنوز
        ممکن است.
      </>
    ),
    groupSize: 3,
    quorum: 2,
    nodes: [
      { name: 'K1', online: true, leader: true, meta: 'v7' },
      { name: 'K2', online: true, leader: false, meta: 'v7' },
      { name: 'K3', online: true, leader: false, meta: 'v7' },
    ],
    quorumMet: true,
    colocated: false,
    hostDown: false,
    writeStatus: 'commit',
    formula: 'quorum = floor(3/2)+1 = 2',
  },
]

const GROUP3_X = [55, 265, 475]
const GROUP2_X = [160, 370]
const NODE_Y = 80
const NODE_W = 150
const NODE_H = 104

function nodeMark(node: KeeperNode, quorumMet: boolean): Mark {
  if (!node.online) return 'bad'
  if (!quorumMet) return 'warn'
  return node.leader ? 'active' : 'ok'
}

function nodeArrowPath(index: number, groupSize: 2 | 3): string {
  if (groupSize === 2) {
    return index === 0
      ? 'M235 184 C235 222 280 216 300 246'
      : 'M445 184 C445 222 400 216 380 246'
  }
  if (index === 0) return 'M130 184 C130 224 230 214 265 246'
  if (index === 1) return 'M340 184 L340 246'
  return 'M550 184 C550 224 450 214 415 246'
}

export function ClickhouseKeeperExplainer() {
  const [step, setStep] = useState(0)
  const s = SNAPSHOTS[step]
  const xPositions = s.groupSize === 3 ? GROUP3_X : GROUP2_X
  const onlineCount = s.nodes.filter((node) => node.online).length

  return (
    <ExplainerFrame
      title="گروه سه‌عضوی Keeper چطور با خرابی اعضا رأی‌گیری را حفظ می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={s.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="گروه Keeper با اعضای آنلاین و خراب، حد نصاب اکثریت، رأی‌گیری برای نوشتن metadata و خواندن محلی"
      viewBox="0 0 680 390"
      minWidth={620}
      context={<span>Keeper group: K1, K2, K3 · quorum = floor(n/2)+1 · metadata log: v7</span>}
      footnote="رأی‌ها فقط برای ثبت هماهنگ metadata شمرده می‌شوند؛ رسیدن به حدنصاب به معنی سالم بودن همه‌ی داده روی Replicaهای ClickHouse نیست."
    >
      <defs>
        <marker
          id="keeper-arrow"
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
          id="keeper-arrow-active"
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

      <text
        x={30}
        y={28}
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        Keeper group
      </text>

      <rect
        x={400}
        y={10}
        width={250}
        height={32}
        rx={16}
        strokeWidth={1.5}
        className={`${boxClass(s.quorumMet ? 'ok' : 'bad')} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={525}
        y={30}
        textAnchor="middle"
        fontSize={10}
        className={
          s.quorumMet
            ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
            : 'fill-rose-700 font-mono dark:fill-rose-300'
        }
      >
        {s.formula}
      </text>

      {s.colocated ? (
        <g>
          <rect
            x={36}
            y={60}
            width={608}
            height={134}
            rx={12}
            strokeWidth={1.5}
            strokeDasharray="6 4"
            className={boxClass(s.hostDown ? 'bad' : 'warn')}
          />
          <text
            x={48}
            y={75}
            fontSize={10}
            fontWeight={700}
            className={
              s.hostDown
                ? 'fill-rose-700 font-mono dark:fill-rose-300'
                : 'fill-amber-700 font-mono dark:fill-amber-300'
            }
          >
            host-1 (all Keeper processes)
          </text>
        </g>
      ) : null}

      {s.nodes.map((node, index) => {
        const x = xPositions[index]
        const mark = nodeMark(node, s.quorumMet)
        return (
          <g key={node.name}>
            <rect
              x={x}
              y={NODE_Y}
              width={NODE_W}
              height={NODE_H}
              rx={10}
              strokeWidth={1.5}
              className={`${boxClass(mark)} transition-colors duration-300 motion-reduce:transition-none`}
            />
            <text
              x={x + 14}
              y={NODE_Y + 24}
              fontSize={13}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-100"
            >
              {node.name}
            </text>
            {node.leader && node.online ? (
              <text
                x={x + NODE_W - 12}
                y={NODE_Y + 24}
                textAnchor="end"
                fontSize={9}
                className="fill-primary-600 font-mono dark:fill-primary-300"
              >
                leader
              </text>
            ) : null}
            <text
              x={x + 14}
              y={NODE_Y + 48}
              fontSize={11}
              className={
                node.online
                  ? 'fill-emerald-700 dark:fill-emerald-300'
                  : 'fill-rose-700 dark:fill-rose-300'
              }
            >
              {node.online ? 'online' : 'failed'}
            </text>
            <text
              x={x + 14}
              y={NODE_Y + 68}
              fontSize={9}
              className="fill-slate-600 font-mono dark:fill-slate-300"
            >
              {node.online ? 'vote: yes' : 'vote: —'}
            </text>
            <text
              x={x + 14}
              y={NODE_Y + 86}
              fontSize={9}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              {node.online ? `log: ${node.meta}` : 'log: unreachable'}
            </text>
          </g>
        )
      })}

      {s.nodes.map((node, index) => {
        const active = node.online && s.quorumMet
        return (
          <path
            key={`arrow-${node.name}`}
            d={nodeArrowPath(index, s.groupSize)}
            fill="none"
            strokeWidth={active ? 2.2 : 1.2}
            strokeDasharray="4 3"
            markerEnd={active ? 'url(#keeper-arrow-active)' : 'url(#keeper-arrow)'}
            className={`${edgeClass(active)} transition-colors duration-300 motion-reduce:transition-none`}
          />
        )
      })}

      <rect
        x={240}
        y={246}
        width={200}
        height={56}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(
          s.writeStatus === 'commit' ? 'ok' : 'bad',
        )} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={340}
        y={268}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        metadata write
      </text>
      <text
        x={340}
        y={287}
        textAnchor="middle"
        fontSize={10}
        className={
          s.writeStatus === 'commit'
            ? 'fill-emerald-700 font-mono dark:fill-emerald-300'
            : 'fill-rose-700 font-mono dark:fill-rose-300'
        }
      >
        {s.writeStatus === 'commit' ? 'commit ✓ (quorum met)' : 'stopped: no quorum'}
      </text>

      <rect
        x={60}
        y={322}
        width={560}
        height={48}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(s.quorumMet ? 'ok' : 'warn')} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={340}
        y={341}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        online = {onlineCount} / {s.groupSize} · quorum = {s.quorum}
      </text>
      <text
        x={340}
        y={358}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-600 dark:fill-slate-300"
      >
        {s.quorumMet
          ? 'coordinated metadata write: continues · local read: OK'
          : 'coordinated metadata write: paused · local read: OK'}
      </text>
    </ExplainerFrame>
  )
}
