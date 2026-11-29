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
  web: { x: 24, y: 60, w: 150, h: 64, title: 'Pod web', sub: '10.0.2.9 · node-2' },
  kernel: {
    x: 240,
    y: 50,
    w: 200,
    h: 96,
    title: 'kernel · iptables',
    sub: 'node-2 · kube-proxy rules',
  },
  db: { x: 500, y: 60, w: 160, h: 64, title: 'Pod db-2', sub: '10.0.1.8:5432' },
  dns: { x: 24, y: 210, w: 150, h: 56, title: 'CoreDNS', sub: 'shop-db → 10.96.0.10' },
  vip: { x: 240, y: 210, w: 200, h: 56, title: 'Service shop-db', sub: '10.96.0.10:5432' },
  ct: { x: 500, y: 210, w: 160, h: 56, title: 'conntrack', sub: 'VIP ↔ 10.0.1.8:5432' },
}

const EDGES: Record<string, string> = {
  'web-dns': 'M99 124 V210',
  'web-kernel': 'M174 92 H240',
  'vip-kernel': 'M340 210 V146',
  'kernel-db': 'M440 98 H500',
  'kernel-ct': 'M440 120 H470 V238 H500',
}

interface Step {
  caption: ReactNode
  active: string | null
  done: string[]
  edge: string | null
  dst: string | null
}

const STEPS: Step[] = [
  {
    active: 'dns',
    done: [],
    edge: 'web-dns',
    dst: null,
    caption: (
      <>
        <Ltr>Pod web</Ltr> نام <Ltr>shop-db</Ltr> را از <Ltr>CoreDNS</Ltr> می‌پرسد.{' '}
        <Ltr>CoreDNS</Ltr> فقط نام را به آدرس تبدیل می‌کند و{' '}
        <Ltr>ClusterIP</Ltr> سرویس را برمی‌گرداند:{' '}
        <Ltr className="font-mono">10.96.0.10:5432</Ltr>. هنوز هیچ بسته‌ای به سمت
        دیتابیس نرفته است.
      </>
    ),
  },
  {
    active: 'web',
    done: ['dns'],
    edge: 'web-kernel',
    dst: '10.96.0.10:5432',
    caption: (
      <>
        <Ltr>Pod web</Ltr> یک اتصال <Ltr>TCP</Ltr> به <Ltr>ClusterIP</Ltr> باز
        می‌کند و بسته با مقصد <Ltr className="font-mono">10.96.0.10:5432</Ltr> از
        سوکت خارج می‌شود. برنامه فقط همین آدرس مجازی را می‌شناسد و از{' '}
        <Ltr>IP</Ltr> واقعی پادها خبر ندارد.
      </>
    ),
  },
  {
    active: 'kernel',
    done: ['dns', 'web'],
    edge: 'web-kernel',
    dst: '10.96.0.10:5432',
    caption: (
      <>
        بسته به <Ltr>kernel</Ltr> همان نود (<Ltr>node-2</Ltr>) می‌رسد. زنجیره‌های{' '}
        <Ltr>iptables</Ltr> که <Ltr>kube-proxy</Ltr> از قبل نوشته‌اند با مقصد{' '}
        <Ltr>ClusterIP</Ltr> تطبیق می‌خورند. خود <Ltr>kube-proxy</Ltr> در مسیر
        بسته نیست؛ فقط قاعده را نوشته بود.
      </>
    ),
  },
  {
    active: 'vip',
    done: ['dns', 'web', 'kernel'],
    edge: 'vip-kernel',
    dst: '10.0.1.8:5432',
    caption: (
      <>
        قاعدهٔ <Ltr>DNAT</Ltr> مقصد را از آدرس مجازی به <Ltr>IP</Ltr> واقعی یکی از
        پادهای آماده تغییر می‌دهد: <Ltr className="font-mono">10.96.0.10:5432</Ltr>{' '}
        به <Ltr className="font-mono">10.0.1.8:5432</Ltr> یعنی <Ltr>db-2</Ltr>.
        این انتخاب برای هر <strong>اتصال</strong> انجام می‌شود، نه برای هر درخواست.
      </>
    ),
  },
  {
    active: 'ct',
    done: ['dns', 'web', 'kernel', 'vip'],
    edge: 'kernel-ct',
    dst: '10.0.1.8:5432',
    caption: (
      <>
        <Ltr>kernel</Ltr> این ترجمه را در <Ltr>conntrack</Ltr> ثبت می‌کند:{' '}
        <Ltr>ClusterIP</Ltr> ↔ <Ltr className="font-mono">10.0.1.8:5432</Ltr>.
        همین یادداشت باعث می‌شود پاسخ بعداً بتواند دوباره به آدرس مجازی برگردد.
      </>
    ),
  },
  {
    active: 'db',
    done: ['dns', 'web', 'kernel', 'vip', 'ct'],
    edge: 'kernel-db',
    dst: '10.0.1.8:5432',
    caption: (
      <>
        بسته حالا یک مقصد واقعی دارد. <Ltr>CNI</Ltr> آن را به پاد <Ltr>db-2</Ltr>{' '}
        می‌رساند؛ اگر <Ltr>db-2</Ltr> روی نود دیگری باشد، بسته با همین{' '}
        <Ltr>IP</Ltr> واقعی بین نودها می‌رود و آدرس مجازی هیچ‌جا روی شبکه دیده
        نمی‌شود.
      </>
    ),
  },
  {
    active: 'kernel',
    done: ['dns', 'web', 'vip', 'ct', 'db'],
    edge: 'kernel-db',
    dst: '10.0.2.9:43110',
    caption: (
      <>
        پاسخ از <Ltr>db-2</Ltr> برمی‌گردد. <Ltr>kernel</Ltr> روی <Ltr>node-2</Ltr>{' '}
        با نگاه به <Ltr>conntrack</Ltr> آدرس مبدأ پاسخ را از{' '}
        <Ltr className="font-mono">10.0.1.8:5432</Ltr> به{' '}
        <Ltr className="font-mono">10.96.0.10:5432</Ltr> برمی‌گرداند.
      </>
    ),
  },
  {
    active: 'web',
    done: ['dns', 'kernel', 'vip', 'ct', 'db'],
    edge: 'web-kernel',
    dst: '10.0.2.9:43110',
    caption: (
      <>
        <Ltr>Pod web</Ltr> پاسخ را از <Ltr className="font-mono">10.96.0.10:5432</Ltr>{' '}
        دریافت می‌کند. از دید برنامه همان شمارهٔ مرکزی جواب داده است؛{' '}
        <Ltr>DNAT</Ltr> و <Ltr>conntrack</Ltr> کاملاً پنهان مانده‌اند.
      </>
    ),
  },
  {
    active: null,
    done: ['dns', 'web', 'kernel', 'vip', 'ct', 'db'],
    edge: null,
    dst: null,
    caption: (
      <>
        قاعدهٔ کلی: <Ltr>kube-proxy</Ltr> فقط جدول قاعده می‌نویسد و{' '}
        <Ltr>kernel</Ltr> آن را اجرا می‌کند. ترجمهٔ <Ltr>ClusterIP</Ltr> به پاد و
        برعکس روی همان نود مبدأ انجام می‌شود و انتخاب <Ltr>backend</Ltr> برای هر
        اتصال است؛ پس یک اتصال طولانی تا آخر به همان پاد می‌چسبد.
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

export function KubeProxyRequestPathExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const markFor = (id: string): Mark => {
    if (step.active === id) return 'active'
    if (step.done.includes(id)) return 'ok'
    return 'idle'
  }

  return (
    <ExplainerFrame
      title="یک درخواست از Pod تا دیتابیس چطور از ClusterIP به Pod واقعی می‌رسد؟"
      step={stepIndex}
      total={STEPS.length}
      caption={step.caption}
      onPrev={() => setStepIndex((current) => Math.max(0, current - 1))}
      onNext={() =>
        setStepIndex((current) => Math.min(STEPS.length - 1, current + 1))
      }
      onReset={() => setStepIndex(0)}
      context={
        <span>
          service: shop-db · vip: 10.96.0.10:5432 · backends: 10.0.1.7,
          10.0.1.8, 10.0.2.3 · src: 10.0.2.9
        </span>
      }
      figureLabel="مسیر یک درخواست از Pod web روی node-2 به Service shop-db؛ CoreDNS آدرس مجازی را برمی‌گرداند، iptables مقصد را به Pod db-2 تغییر می‌دهد و conntrack پاسخ را به ClusterIP برمی‌گرداند"
      viewBox="0 0 680 300"
      minWidth={600}
      footnote="برای خوانایی فقط یک Service و سه backend نشان داده شده و شماره‌ها ساده‌شده‌اند؛ اما ترتیب تصمیم‌ها همان است که در کلاستر واقعی رخ می‌دهد."
    >
      {step.dst ? (
        <text
          x={340}
          y={30}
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

      {Object.entries(NODES).map(([id, def]) => (
        <Box key={id} def={def} mark={markFor(id)} />
      ))}
    </ExplainerFrame>
  )
}
