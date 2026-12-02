import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Comp =
  | 'cli'
  | 'dockerd'
  | 'registry'
  | 'containerd'
  | 'shim'
  | 'runc'
  | 'kernel'
  | 'process'

interface Snapshot {
  caption: ReactNode
  active: Comp[]
  done: Comp[]
  muted: Comp[]
  edges: string[]
  pulled: boolean
  imageLocal: boolean
}

const STEPS: Snapshot[] = [
  {
    caption: (
      <>
        شما <Ltr>docker run nginx</Ltr> را تایپ می‌کنید. CLI نام ایمیج را کامل
        می‌کند: <Ltr>docker.io/library/nginx:latest</Ltr>. هنوز هیچ درخواستی به
        Daemon نرسیده است.
      </>
    ),
    active: ['cli'],
    done: [],
    muted: ['shim', 'runc', 'process'],
    edges: [],
    pulled: false,
    imageLocal: false,
  },
  {
    caption: (
      <>
        CLI یک درخواست HTTP می‌سازد و روی سوکت{' '}
        <Ltr>/var/run/docker.sock</Ltr> به Daemon می‌فرستد:{' '}
        <Ltr>POST /containers/create</Ltr>.
      </>
    ),
    active: ['cli', 'dockerd'],
    done: [],
    muted: ['shim', 'runc', 'process'],
    edges: ['cli-daemon'],
    pulled: false,
    imageLocal: false,
  },
  {
    caption: (
      <>
        <Ltr>dockerd</Ltr> درخواست را می‌پذیرد و image store محلی را نگاه
        می‌کند. ایمیج <Ltr>nginx</Ltr> وجود ندارد، پس باید از Registry کشیده
        شود.
      </>
    ),
    active: ['dockerd'],
    done: ['cli'],
    muted: ['shim', 'runc', 'process'],
    edges: [],
    pulled: false,
    imageLocal: false,
  },
  {
    caption: (
      <>
        <Ltr>dockerd</Ltr> manifest ایمیج را از Registry می‌خواهد. manifest
        می‌گوید ایمیج از کدام لایه‌ها و کدام config ساخته شده است.
      </>
    ),
    active: ['dockerd', 'registry'],
    done: ['cli'],
    muted: ['shim', 'runc', 'process'],
    edges: ['daemon-registry'],
    pulled: false,
    imageLocal: false,
  },
  {
    caption: (
      <>
        لایه‌ها دانلود می‌شوند. در خروجی واقعی هر لایه یک خط{' '}
        <Ltr>Pull complete</Ltr> دارد. فقط لایه‌هایی که از قبل محلی نیستند
        دانلود می‌شوند.
      </>
    ),
    active: ['dockerd', 'registry'],
    done: ['cli'],
    muted: ['shim', 'runc', 'process'],
    edges: ['daemon-registry'],
    pulled: true,
    imageLocal: false,
  },
  {
    caption: (
      <>
        ایمیج در image store محلی ذخیره شد. اجرای دوبارهٔ همین ایمیج دیگر به
        Registry و شبکه نیاز ندارد.
      </>
    ),
    active: ['dockerd'],
    done: ['cli', 'registry'],
    muted: ['shim', 'runc', 'process'],
    edges: [],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        <Ltr>dockerd</Ltr> مدیریت چرخهٔ عمر کانتینر را به{' '}
        <Ltr>containerd</Ltr> می‌سپارد. <Ltr>containerd</Ltr> یک supervisor
        مستقل است و Kubernetes هم از آن استفاده می‌کند.
      </>
    ),
    active: ['dockerd', 'containerd'],
    done: ['cli', 'registry'],
    muted: ['shim', 'runc', 'process'],
    edges: ['daemon-containerd'],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        <Ltr>containerd</Ltr> یک <Ltr>containerd-shim</Ltr> می‌سازد. shim پدر
        فرایند کانتینر است و بعد از خروج <Ltr>runc</Ltr> زنده می‌ماند تا
        کانتینر را مدیریت کند.
      </>
    ),
    active: ['containerd', 'shim'],
    done: ['cli', 'registry', 'dockerd'],
    muted: ['runc', 'process'],
    edges: ['containerd-shim'],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        shim از <Ltr>runc</Ltr> می‌خواهد کانتینر را بسازد. <Ltr>runc</Ltr> یک
        bundle استاندارد OCI می‌خواند: فایل <Ltr>config.json</Ltr> و پوشهٔ{' '}
        <Ltr>rootfs</Ltr>.
      </>
    ),
    active: ['shim', 'runc'],
    done: ['cli', 'registry', 'dockerd', 'containerd'],
    muted: ['process'],
    edges: ['containerd-runc'],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        <Ltr>runc</Ltr> با فراخوانی مستقیم هسته، namespaceها (
        <Ltr>pid</Ltr>، <Ltr>net</Ltr>، <Ltr>mnt</Ltr>، <Ltr>uts</Ltr>،{' '}
        <Ltr>ipc</Ltr>) و cgroupها را تنظیم می‌کند و با{' '}
        <Ltr>pivot_root</Ltr> ریشهٔ فایل‌سیستم را عوض می‌کند.
      </>
    ),
    active: ['runc', 'kernel'],
    done: ['cli', 'registry', 'dockerd', 'containerd', 'shim'],
    muted: ['process'],
    edges: ['runc-kernel'],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        <Ltr>runc</Ltr> فرایند <Ltr>nginx</Ltr> را اجرا می‌کند و بلافاصله خارج
        می‌شود؛ عمر <Ltr>runc</Ltr> کوتاه است. از این لحظه shim والد فرایند
        کانتینر است.
      </>
    ),
    active: ['process', 'shim'],
    done: ['cli', 'registry', 'dockerd', 'containerd', 'runc'],
    muted: [],
    edges: ['runc-process', 'shim-process'],
    pulled: true,
    imageLocal: true,
  },
  {
    caption: (
      <>
        shim وضعیت <Ltr>Running</Ltr> را به <Ltr>containerd</Ltr> و{' '}
        <Ltr>dockerd</Ltr> گزارش می‌دهد و CLI شناسهٔ کانتینر را چاپ می‌کند.
        قاعدهٔ کلی: هر لایه فقط یک مسئولیت دارد و ری‌استارت{' '}
        <Ltr>dockerd</Ltr> کانتینر در حال اجرا را از بین نمی‌برد.
      </>
    ),
    active: ['process'],
    done: ['cli', 'dockerd', 'registry', 'containerd', 'shim', 'runc'],
    muted: [],
    edges: ['shim-process'],
    pulled: true,
    imageLocal: true,
  },
]

const EDGES: Record<string, string> = {
  'cli-daemon': 'M170 52 H250',
  'daemon-registry': 'M450 52 H540',
  'daemon-containerd': 'M350 84 V150',
  'containerd-shim': 'M450 182 H540',
  'containerd-runc': 'M350 210 V270',
  'shim-process': 'M620 210 V270',
  'runc-process': 'M450 300 H540',
  'runc-kernel': 'M350 330 V360',
  'process-kernel': 'M620 330 V360',
}

interface BoxDef {
  x: number
  y: number
  w: number
  h: number
  title: string
  sub?: string
}

const NODES: Record<Exclude<Comp, 'kernel'>, BoxDef> = {
  cli: { x: 20, y: 20, w: 150, h: 64, title: 'docker', sub: 'CLI' },
  dockerd: {
    x: 250,
    y: 20,
    w: 200,
    h: 64,
    title: 'dockerd',
    sub: 'image store: miss',
  },
  registry: {
    x: 540,
    y: 20,
    w: 160,
    h: 64,
    title: 'registry',
    sub: 'library/nginx:latest',
  },
  containerd: {
    x: 250,
    y: 150,
    w: 200,
    h: 60,
    title: 'containerd',
    sub: 'container supervisor',
  },
  shim: {
    x: 540,
    y: 150,
    w: 160,
    h: 60,
    title: 'shim',
    sub: 'parent of pid 1',
  },
  runc: { x: 250, y: 270, w: 200, h: 60, title: 'runc', sub: 'OCI runtime' },
  process: {
    x: 540,
    y: 270,
    w: 160,
    h: 60,
    title: 'nginx',
    sub: 'pid 4242',
  },
}

function textClass(mark: Mark): string {
  if (mark === 'active') return 'fill-primary-900 dark:fill-primary-100'
  if (mark === 'ok') return 'fill-emerald-900 dark:fill-emerald-100'
  if (mark === 'muted') return 'fill-slate-400 dark:fill-slate-500'
  return 'fill-slate-700 dark:fill-slate-300'
}

function NodeBox({ def, mark }: { def: BoxDef; mark: Mark }) {
  const cx = def.x + def.w / 2
  return (
    <g>
      <rect
        x={def.x}
        y={def.y}
        width={def.w}
        height={def.h}
        rx={10}
        strokeWidth={1.4}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          mark,
        )}`}
      />
      <text
        x={cx}
        y={def.y + (def.sub ? 27 : def.h / 2 + 4)}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
          mark,
        )}`}
      >
        {def.title}
      </text>
      {def.sub ? (
        <text
          x={cx}
          y={def.y + 45}
          textAnchor="middle"
          fontSize={10}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          {def.sub}
        </text>
      ) : null}
    </g>
  )
}

export function DockerRunPathExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const markFor = (id: Comp): Mark => {
    if (step.active.includes(id)) return 'active'
    if (step.done.includes(id)) return 'ok'
    if (step.muted.includes(id)) return 'muted'
    return 'idle'
  }

  return (
    <ExplainerFrame
      title="یک docker run از ترمینال تا اجرای واقعی فرایند چه مسیری را طی می‌کند؟"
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
          docker run nginx · image: docker.io/library/nginx:latest · socket:
          /var/run/docker.sock · runtime: runc
        </span>
      }
      figureLabel="مسیر یک دستور docker run از CLI و dockerd تا registry، containerd، shim، runc و فرایند nginx روی هستهٔ لینوکس"
      viewBox="0 0 720 440"
      minWidth={640}
      footnote="برای خوانایی فقط یک لایه و یک کانتینر نشان داده شده و شناسه‌ها ساده‌شده‌اند؛ اما ترتیب اجزا همان است که Docker واقعی اجرا می‌کند."
    >
      {Object.entries(EDGES).map(([id, d]) => {
        const active = step.edges.includes(id)
        return (
          <path
            key={id}
            d={d}
            fill="none"
            strokeDasharray="6 4"
            strokeWidth={active ? 2.5 : 1.2}
            className={
              active
                ? 'stroke-primary-500 dark:stroke-primary-400'
                : 'stroke-slate-300 dark:stroke-slate-700'
            }
          />
        )
      })}

      {(Object.keys(NODES) as Array<Exclude<Comp, 'kernel'>>).map((id) => {
        const def =
          id === 'dockerd'
            ? {
                ...NODES.dockerd,
                sub: step.imageLocal ? 'image store: hit' : 'image store: miss',
              }
            : NODES[id]
        return <NodeBox key={id} def={def} mark={markFor(id)} />
      })}

      {step.pulled ? (
        <text
          x={620}
          y={104}
          textAnchor="middle"
          fontSize={10}
          className="fill-emerald-600 font-mono dark:fill-emerald-400"
        >
          layer a1b2c3d4e5f6 ✓
        </text>
      ) : null}

      <g>
        <rect
          x={20}
          y={360}
          width={680}
          height={70}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('kernel'),
          )}`}
        />
        <text
          x={40}
          y={384}
          fontSize={12}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('kernel'),
          )}`}
        >
          Linux kernel
        </text>
        {[
          { x: 60, w: 150, label: 'namespaces' },
          { x: 230, w: 120, label: 'cgroups' },
          { x: 370, w: 130, label: 'pivot_root' },
        ].map((chip) => (
          <g key={chip.label}>
            <rect
              x={chip.x}
              y={394}
              width={chip.w}
              height={24}
              rx={6}
              strokeWidth={1}
              className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700"
            />
            <text
              x={chip.x + chip.w / 2}
              y={410}
              textAnchor="middle"
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-300"
            >
              {chip.label}
            </text>
          </g>
        ))}
      </g>
    </ExplainerFrame>
  )
}
