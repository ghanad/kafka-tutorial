import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface BoxDef {
  x: number
  y: number
  w: number
  h: number
  title: string
  sub?: string
  lines?: string[]
}

const NODE_FRAMES = [
  { x: 10, y: 80, w: 380, h: 340, label: 'Node 1' },
  { x: 410, y: 80, w: 380, h: 340, label: 'Node 2' },
]

const NODES: Record<string, BoxDef> = {
  api: { x: 20, y: 12, w: 170, h: 44, title: 'API Server' },
  dns: { x: 600, y: 12, w: 180, h: 44, title: 'CoreDNS', sub: '10.96.0.10' },
  pa: { x: 30, y: 125, w: 140, h: 62, title: 'Pod A', sub: '10.244.1.5' },
  kp: {
    x: 215,
    y: 115,
    w: 160,
    h: 50,
    title: 'kube-proxy',
    sub: 'daemon on every node',
  },
  nf: {
    x: 195,
    y: 215,
    w: 195,
    h: 100,
    title: 'iptables / netfilter',
    lines: [
      '10.96.0.50:80 → KUBE-SVC-B',
      'random → SEP-1 / SEP-2',
      'SEP-1: DNAT 10.244.2.7:8080',
      'SEP-2: DNAT 10.244.2.8:8080',
    ],
  },
  ct: {
    x: 195,
    y: 360,
    w: 195,
    h: 46,
    title: 'conntrack',
    sub: '10.96.0.50 ⇄ 10.244.2.7',
  },
  cni: {
    x: 30,
    y: 360,
    w: 140,
    h: 46,
    title: 'veth + CNI route',
    sub: 'no owner for 10.96.0.50',
  },
  pb: {
    x: 620,
    y: 225,
    w: 150,
    h: 62,
    title: 'Pod B',
    sub: '10.244.2.7:8080',
  },
  pb2: {
    x: 620,
    y: 315,
    w: 150,
    h: 50,
    title: 'Pod B-2',
    sub: '10.244.2.8:8080',
  },
}

const EDGES: Record<string, string> = {
  'api-kp': 'M105 56 V90 H240 V115',
  'kp-nf': 'M360 165 V215',
}

interface Packet {
  to: [number, number]
  label: string
}

interface Step {
  title: string
  body: ReactNode
  active: string[]
  edge: string[]
  packet: Packet | null
}

const STEPS: Step[] = [
  {
    title: 'پیش از ارسال: kube-proxy نقشه را ساخته است',
    active: ['api', 'kp', 'nf'],
    edge: ['api-kp', 'kp-nf'],
    packet: { to: [295, 190], label: 'EndpointSlice' },
    body: (
      <>
        <Ltr>kube-proxy</Ltr> روی هر <Ltr>node</Ltr> با <Ltr>watch</Ltr> کردن{' '}
        <Ltr>API Server</Ltr>، <Ltr>Service</Ltr> و <Ltr>EndpointSlice</Ltr> را
        می‌شناسد و نقشهٔ <Ltr>Service</Ltr> ← پادها را به <Ltr>rule</Ltr>های{' '}
        <Ltr>iptables</Ltr> تبدیل می‌کند.
      </>
    ),
  },
  {
    title: 'Pod A فقط نام Service را می‌داند',
    active: ['pa', 'dns'],
    edge: [],
    packet: { to: [690, 76], label: 'A? svc-b' },
    body: (
      <>
        برنامه <Ltr>svc-b</Ltr> را صدا می‌زند و برای پیدا کردن <Ltr>IP</Ltr> از{' '}
        <Ltr>CoreDNS</Ltr> می‌پرسد.
      </>
    ),
  },
  {
    title: 'CoreDNS آدرس ClusterIP را می‌دهد',
    active: ['dns', 'pa'],
    edge: [],
    packet: { to: [100, 212], label: '10.96.0.50' },
    body: (
      <>
        برای یک <Ltr>Service</Ltr> معمولی، آدرس <strong>مجازی</strong> آن
        برمی‌گردد، نه <Ltr>IP</Ltr> یک <Ltr>Pod</Ltr>.
      </>
    ),
  },
  {
    title: 'بسته به سمت ClusterIP می‌رود',
    active: ['pa', 'nf'],
    edge: [],
    packet: { to: [292, 192], label: 'dst 10.96.0.50:80' },
    body: (
      <>
        از <Ltr>veth</Ltr> وارد <Ltr>node</Ltr> می‌شود. این <Ltr>IP</Ltr> روی
        هیچ <Ltr>interface</Ltr>ای تنظیم نشده و فقط در <Ltr>rule</Ltr>های{' '}
        <Ltr>kube-proxy</Ltr> وجود دارد.
      </>
    ),
  },
  {
    title: 'kube-proxy وارد ماجرا می‌شود: DNAT',
    active: ['kp', 'nf', 'ct'],
    edge: ['kp-nf'],
    packet: { to: [292, 192], label: 'dst 10.244.2.7:8080' },
    body: (
      <>
        <Ltr>rule</Ltr>ای که <Ltr>kube-proxy</Ltr> نوشته یک <Ltr>Pod</Ltr> را
        انتخاب می‌کند و <Ltr>dst</Ltr> را از{' '}
        <Ltr className="font-mono">10.96.0.50:80</Ltr> به{' '}
        <Ltr className="font-mono">10.244.2.7:8080</Ltr> بازنویسی می‌کند.{' '}
        <Ltr>conntrack</Ltr> این تبدیل را نگه می‌دارد.
      </>
    ),
  },
  {
    title: 'مسیریابی عادی به Node 2',
    active: ['nf'],
    edge: [],
    packet: { to: [520, 192], label: 'dst 10.244.2.7' },
    body: (
      <>
        مقصد حالا <Ltr>IP</Ltr> واقعی <Ltr>Pod</Ltr> است. کار{' '}
        <Ltr>kube-proxy</Ltr> تمام شده و <Ltr>CNI</Ltr> بسته را می‌رساند.
      </>
    ),
  },
  {
    title: 'بسته به Pod B می‌رسد',
    active: ['pb'],
    edge: [],
    packet: { to: [695, 200], label: '→ Pod B' },
    body: (
      <>
        <Ltr>Pod B</Ltr> بسته را با{' '}
        <Ltr className="font-mono">src 10.244.1.5</Ltr> می‌بیند، یعنی{' '}
        <Ltr>IP</Ltr> واقعی <Ltr>Pod A</Ltr>.
      </>
    ),
  },
  {
    title: 'جواب برمی‌گردد و NAT معکوس می‌شود',
    active: ['ct', 'nf'],
    edge: [],
    packet: { to: [292, 337], label: 'src → 10.96.0.50' },
    body: (
      <>
        <Ltr>conntrack</Ltr> در <Ltr>Node 1</Ltr> مقدار <Ltr>src</Ltr> را به{' '}
        <Ltr>ClusterIP</Ltr> برمی‌گرداند؛ برای همین <Ltr>Pod A</Ltr> همیشه با
        همان <Ltr>ClusterIP</Ltr> حرف می‌زند.
      </>
    ),
  },
  {
    title: 'جمع‌بندی: kube-proxy در مسیر داده نیست',
    active: ['kp'],
    edge: ['api-kp', 'kp-nf'],
    packet: null,
    body: (
      <>
        <Ltr>kube-proxy</Ltr> فقط <Ltr>rule</Ltr> می‌نویسد (
        <Ltr>control plane</Ltr>) و خود <Ltr>kernel</Ltr> کار{' '}
        <Ltr>DNAT</Ltr> را انجام می‌دهد. با <Ltr>Cilium</Ltr> و{' '}
        <Ltr>kube-proxy replacement</Ltr> همین نقشه در <Ltr>eBPF</Ltr> نگه
        داشته می‌شود.
      </>
    ),
  },
]

function packetWidth(label: string) {
  return Math.max(64, label.length * 7 + 24)
}

function Box({ def, mark }: { def: BoxDef; mark: Mark }) {
  const centerX = def.x + def.w / 2
  const centerY = def.y + def.h / 2

  return (
    <g>
      <rect
        x={def.x}
        y={def.y}
        width={def.w}
        height={def.h}
        rx={8}
        strokeWidth={mark === 'active' ? 2 : 1.2}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(mark)}`}
      />
      {def.lines ? (
        <>
          <text
            x={centerX}
            y={def.y + 22}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-slate-900 dark:fill-slate-100"
          >
            {def.title}
          </text>
          {def.lines.map((line, index) => (
            <text
              key={line}
              x={def.x + 12}
              y={def.y + 44 + index * 16}
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-400"
            >
              {line}
            </text>
          ))}
        </>
      ) : def.sub ? (
        <>
          <text
            x={centerX}
            y={centerY - 3}
            textAnchor="middle"
            fontSize={12}
            fontWeight={600}
            className="fill-slate-900 dark:fill-slate-100"
          >
            {def.title}
          </text>
          <text
            x={centerX}
            y={centerY + 14}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {def.sub}
          </text>
        </>
      ) : (
        <text
          x={centerX}
          y={centerY + 4}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          className="fill-slate-900 dark:fill-slate-100"
        >
          {def.title}
        </text>
      )}
    </g>
  )
}

export function KubeProxyRequestPathExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const markFor = (id: string): Mark =>
    step.active.includes(id) ? 'active' : 'idle'

  const width = step.packet ? packetWidth(step.packet.label) : 0

  return (
    <ExplainerFrame
      title="یک بسته از Pod A تا Pod B؛ kube-proxy کجای کار است؟"
      step={stepIndex}
      total={STEPS.length}
      caption={
        <>
          <strong className="font-extrabold">{step.title}</strong>
          <br />
          {step.body}
        </>
      }
      onPrev={() => setStepIndex((current) => Math.max(0, current - 1))}
      onNext={() =>
        setStepIndex((current) => Math.min(STEPS.length - 1, current + 1))
      }
      onReset={() => setStepIndex(0)}
      context={
        <span>
          service: svc-b · vip: 10.96.0.50:80 · backends: 10.244.2.7:8080,
          10.244.2.8:8080 · src: 10.244.1.5
        </span>
      }
      figureLabel="مسیر یک بسته از Pod A روی Node 1 به Pod B روی Node 2؛ CoreDNS آدرس مجازی را برمی‌گرداند، iptables مقصد را به Pod B تغییر می‌دهد و conntrack پاسخ را به ClusterIP برمی‌گرداند"
      viewBox="0 0 800 430"
      minWidth={720}
      footnote="برای خوانایی فقط یک Service و دو backend نشان داده شده و شماره‌ها ساده‌شده‌اند؛ اما ترتیب تصمیم‌ها همان است که در کلاستر واقعی رخ می‌دهد."
    >
      {NODE_FRAMES.map((frame) => (
        <g key={frame.label}>
          <rect
            x={frame.x}
            y={frame.y}
            width={frame.w}
            height={frame.h}
            rx={14}
            fill="none"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            className="stroke-slate-300 dark:stroke-slate-700"
          />
          <text
            x={frame.x + 16}
            y={frame.y + 22}
            fontSize={13}
            fontWeight={800}
            className="fill-slate-500 dark:fill-slate-400"
          >
            {frame.label}
          </text>
        </g>
      ))}

      <text
        x={426}
        y={126}
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        Service svc-b = 10.96.0.50:80
      </text>

      {Object.entries(EDGES).map(([id, d]) => {
        const active = step.edge.includes(id)
        return (
          <path
            key={id}
            d={d}
            fill="none"
            strokeDasharray="7 5"
            strokeWidth={active ? 2.5 : 1.2}
            className={
              active
                ? 'stroke-primary-500 dark:stroke-primary-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
          />
        )
      })}

      {Object.entries(NODES).map(([id, def]) => (
        <Box key={id} def={def} mark={markFor(id)} />
      ))}

      {step.packet ? (
        <g
          className="transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none"
          style={{
            transform: `translate(${step.packet.to[0]}px, ${step.packet.to[1]}px)`,
          }}
        >
          <rect
            x={-width / 2}
            y={-12}
            width={width}
            height={24}
            rx={12}
            className="fill-primary-500 dark:fill-primary-400"
          />
          <text
            textAnchor="middle"
            y={4}
            fontSize={11}
            fontWeight={600}
            className="fill-white dark:fill-slate-900"
          >
            {step.packet.label}
          </text>
        </g>
      ) : null}
    </ExplainerFrame>
  )
}
