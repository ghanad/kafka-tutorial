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
  sub: string
}

const NODES: Record<string, BoxDef> = {
  web: { x: 24, y: 78, w: 140, h: 62, title: 'Pod web', sub: '10.0.2.9' },
  dp: { x: 204, y: 62, w: 196, h: 94, title: 'datapath', sub: 'node-2' },
  shop: { x: 440, y: 78, w: 156, h: 62, title: 'Pod database', sub: '10.0.1.5:8080' },
  vip: { x: 204, y: 206, w: 196, h: 60, title: 'Service database', sub: '10.96.0.10:80' },
}

const EDGES: Record<string, string> = {
  'web-dp': 'M164 109 H204',
  'dp-shop': 'M400 109 H440',
  'vip-dp': 'M302 206 V156',
}

interface StageDef {
  label: string
  dpTitle: string
  dpSub: string
  backend: string
}

const STAGES: StageDef[] = [
  {
    label: 'مسیر kube-proxy',
    dpTitle: 'iptables (kernel)',
    dpSub: 'rules from kube-proxy',
    backend: '10.0.1.5:8080',
  },
  {
    label: 'مسیر Cilium',
    dpTitle: 'eBPF',
    dpSub: 'Cilium · node-2',
    backend: '10.0.2.7:8080',
  },
]

interface Step {
  stage: number
  caption: ReactNode
  active: string | null
  done: string[]
  edge: string | null
  dst: string | null
}

const STEPS: Step[] = [
  {
    stage: 0,
    active: 'web',
    done: [],
    edge: 'web-dp',
    dst: '10.96.0.10:80',
    caption: (
      <>
        <Ltr>Pod web</Ltr> می‌خواهد به Service <Ltr>database</Ltr> وصل شود.{' '}
        <Ltr>DNS</Ltr> فقط یک نام را به آدرس تبدیل کرد؛ چیزی که برنامه می‌بیند{' '}
        <Ltr>ClusterIP</Ltr> است: <Ltr className="font-mono">10.96.0.10:80</Ltr>.
        بسته با همین مقصد از Pod خارج می‌شود.
      </>
    ),
  },
  {
    stage: 0,
    active: 'dp',
    done: ['web'],
    edge: 'web-dp',
    dst: '10.96.0.10:80',
    caption: (
      <>
        روی نود مبدأ، بسته به زنجیره‌های <Ltr>iptables</Ltr> می‌رسد.{' '}
        <Ltr>kube-proxy</Ltr> قبلاً برای این Service قاعده نوشته است: هر{' '}
        <Ltr>ClusterIP</Ltr> یک زنجیرهٔ مخصوص دارد که به زنجیرهٔ backendها وصل
        می‌شود.
      </>
    ),
  },
  {
    stage: 0,
    active: 'vip',
    done: ['web', 'dp'],
    edge: 'vip-dp',
    dst: '10.0.1.5:8080',
    caption: (
      <>
        قاعدهٔ <Ltr>DNAT</Ltr> مقصد بسته را عوض می‌کند:{' '}
        <Ltr className="font-mono">10.96.0.10:80</Ltr> به{' '}
        <Ltr className="font-mono">10.0.1.5:8080</Ltr> تبدیل می‌شود. انتخاب
        backend بین Podهای آماده انجام شده است؛ <Ltr>kube-proxy</Ltr> خودش بسته
        را عبور نمی‌دهد، فقط قاعده را از قبل نوشته بود.
      </>
    ),
  },
  {
    stage: 0,
    active: 'shop',
    done: ['web', 'dp', 'vip'],
    edge: 'dp-shop',
    dst: '10.0.1.5:8080',
    caption: (
      <>
        بسته حالا آدرس واقعی یک Pod را دارد و به آن می‌رسد. <Ltr>conntrack</Ltr>{' '}
        این ترجمه را ثبت کرده تا پاسخ هم از همان مسیر به <Ltr>ClusterIP</Ltr>{' '}
        برگردد و برنامهٔ مبدأ چیزی از <Ltr>DNAT</Ltr> نفهمد.
      </>
    ),
  },
  {
    stage: 0,
    active: null,
    done: ['web', 'dp', 'vip', 'shop'],
    edge: null,
    dst: null,
    caption: (
      <>
        هزینه‌اش این است: با هر تغییر Service یا Endpoint، <Ltr>kube-proxy</Ltr>{' '}
        قاعده‌ها را دوباره می‌نویسد و با هزاران Service، پیمایش زنجیره‌های{' '}
        <Ltr>iptables</Ltr> کند می‌شود. اینجا نقطهٔ ورود Cilium است.
      </>
    ),
  },
  {
    stage: 1,
    active: 'web',
    done: [],
    edge: 'web-dp',
    dst: '10.96.0.10:80',
    caption: (
      <>
        همان درخواست، همان <Ltr>ClusterIP</Ltr>:{' '}
        <Ltr className="font-mono">10.96.0.10:80</Ltr>. این بار{' '}
        <Ltr>kube-proxy</Ltr> اصلاً نصب نیست؛ Cilium با{' '}
        <Ltr>kubeProxyReplacement</Ltr> نقش آن را هم بر عهده گرفته است.
      </>
    ),
  },
  {
    stage: 1,
    active: 'dp',
    done: ['web'],
    edge: 'web-dp',
    dst: '10.96.0.10:80',
    caption: (
      <>
        برنامهٔ <Ltr>eBPF</Ltr> روی <Ltr>veth</Ltr> همان Pod اجرا می‌شود. به‌جای
        پیمایش زنجیره‌های <Ltr>iptables</Ltr>، یک lookup در map انجام می‌دهد:{' '}
        <Ltr>service map</Ltr> می‌گوید این <Ltr>ClusterIP</Ltr> کدام backendها را
        دارد.
      </>
    ),
  },
  {
    stage: 1,
    active: 'vip',
    done: ['web', 'dp'],
    edge: 'vip-dp',
    dst: '10.0.2.7:8080',
    caption: (
      <>
        انتخاب backend و <Ltr>DNAT</Ltr> در همان نقطه و درون هسته انجام می‌شود:{' '}
        <Ltr className="font-mono">10.96.0.10:80</Ltr> به{' '}
        <Ltr className="font-mono">10.0.2.7:8080</Ltr>. بسته برای این تصمیم از
        مسیرش خارج نمی‌شود و به فضای کاربر نمی‌رود.
      </>
    ),
  },
  {
    stage: 1,
    active: 'shop',
    done: ['web', 'dp', 'vip'],
    edge: 'dp-shop',
    dst: '10.0.2.7:8080',
    caption: (
      <>
        بسته به Pod مقصد می‌رسد و پاسخ با همان map به <Ltr>ClusterIP</Ltr>{' '}
        برمی‌گردد. از دید برنامه‌ها هیچ چیز عوض نشده؛ فقط مسیر رسیدن به Service
        ساده‌تر و کوتاه‌تر شده است.
      </>
    ),
  },
  {
    stage: 1,
    active: null,
    done: ['web', 'dp', 'vip', 'shop'],
    edge: null,
    dst: null,
    caption: (
      <>
        قاعدهٔ کلی: قواعدی که <Ltr>kube-proxy</Ltr> در زنجیره‌های{' '}
        <Ltr>iptables</Ltr> می‌نویسد، آدرس Service را به Pod ترجمه می‌کنند؛
        Cilium همان ترجمه و توزیع بار را با lookup در mapهای <Ltr>eBPF</Ltr>{' '}
        درون هسته انجام می‌دهد و می‌تواند جای <Ltr>kube-proxy</Ltr> را کامل
        بگیرد.
      </>
    ),
  },
]

function Box({ def, mark }: { def: BoxDef; mark: Mark }) {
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
      <text
        x={def.x + def.w / 2}
        y={centerY - 3}
        textAnchor="middle"
        fontSize={12}
        fontWeight={600}
        className="fill-slate-900 dark:fill-slate-100"
      >
        {def.title}
      </text>
      <text
        x={def.x + def.w / 2}
        y={centerY + 14}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        {def.sub}
      </text>
    </g>
  )
}

export function KubeProxyVsCiliumExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]
  const stage = STAGES[step.stage]

  const nodes: Record<string, BoxDef> = {
    ...NODES,
    dp: { ...NODES.dp, title: stage.dpTitle, sub: stage.dpSub },
    shop: { ...NODES.shop, sub: stage.backend },
  }

  const markFor = (id: string): Mark => {
    if (step.active === id) return 'active'
    if (step.done.includes(id)) return 'ok'
    return 'idle'
  }

  return (
    <ExplainerFrame
      title="آدرس Service چطور به یک Pod می‌رسد؛ با kube-proxy یا با Cilium؟"
      step={stepIndex}
      total={STEPS.length}
      caption={step.caption}
      onPrev={() => setStepIndex((current) => Math.max(0, current - 1))}
      onNext={() =>
        setStepIndex((current) => Math.min(STEPS.length - 1, current + 1))
      }
      onReset={() => setStepIndex(0)}
      stages={STAGES.map((item, index) => ({
        label: item.label,
        active: index === step.stage,
        onSelect: () =>
          setStepIndex(STEPS.findIndex((candidate) => candidate.stage === index)),
      }))}
      context={
        <span>
          service: database · vip: 10.96.0.10:80 · backends: 10.0.1.5:8080,
          10.0.2.7:8080
        </span>
      }
      figureLabel="مقایسهٔ مسیر بستهٔ Service؛ در kube-proxy با زنجیره‌های iptables و در Cilium با lookup در mapهای eBPF"
      viewBox="0 0 620 290"
      minWidth={560}
      footnote="برای خوانایی فقط یک Service و دو backend نشان داده شده است؛ شماره‌ها ساده‌شده‌اند، اما ترتیب تصمیم‌ها همان است که در کلاستر واقعی رخ می‌دهد."
    >
      {step.dst ? (
        <text
          x={310}
          y={34}
          textAnchor="middle"
          fontSize={11}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {`dst: ${step.dst}`}
        </text>
      ) : null}

      {Object.entries(EDGES).map(([id, d]) => {
        const active = step.edge === id
        return (
          <path
            key={id}
            d={d}
            fill="none"
            strokeDasharray={active ? undefined : '4 3'}
            strokeWidth={active ? 2.5 : 1.2}
            className={
              active
                ? 'stroke-primary-500 dark:stroke-primary-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
          />
        )
      })}

      {Object.entries(nodes).map(([id, def]) => (
        <Box key={id} def={def} mark={markFor(id)} />
      ))}
    </ExplainerFrame>
  )
}
