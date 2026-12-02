import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Comp = 'imageStore' | 'registry' | 'container' | 'process' | 'stdout' | 'ps'

type ContainerState = 'none' | 'created' | 'running' | 'exited'

interface Snapshot {
  caption: ReactNode
  active: Comp[]
  done: Comp[]
  edges: string[]
  miss: boolean
  pulled: number
  imageReady: boolean
  writable: boolean
  state: ContainerState
  stdout: boolean
  psRow: boolean
}

const STEPS: Snapshot[] = [
  {
    caption: (
      <>
        دستور <Ltr>docker run hello-world</Ltr> اجرا شد. Docker اول image store
        محلی را نگاه می‌کند؛ <Ltr>hello-world</Ltr> هنوز دانلود نشده است.
      </>
    ),
    active: ['imageStore'],
    done: [],
    edges: [],
    miss: true,
    pulled: 0,
    imageReady: false,
    writable: false,
    state: 'none',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        Docker manifest ایمیج را از Registry می‌گیرد. manifest می‌گوید ایمیج از
        یک config و یک لایه ساخته شده است.
      </>
    ),
    active: ['registry'],
    done: [],
    edges: ['registry-imageStore'],
    miss: true,
    pulled: 1,
    imageReady: false,
    writable: false,
    state: 'none',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        لایهٔ <Ltr>2db29710123e</Ltr> دانلود شد. در خروجی واقعی، خط{' '}
        <Ltr>Pull complete</Ltr> همین لحظه چاپ می‌شود.
      </>
    ),
    active: ['registry'],
    done: [],
    edges: ['registry-imageStore'],
    miss: true,
    pulled: 2,
    imageReady: false,
    writable: false,
    state: 'none',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        ایمیج حالا در image store محلی است: manifest، config و لایه. اجرای
        بعدی این ایمیج به شبکه نیاز ندارد.
      </>
    ),
    active: ['imageStore'],
    done: ['registry'],
    edges: ['registry-imageStore'],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: false,
    state: 'none',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        Docker روی لایه‌های فقط‌خواندنی ایمیج یک لایهٔ قابل نوشتن اضافه می‌کند.
        کانتینر ساخته شد ولی هنوز فرایندی اجرا نشده است:{' '}
        <Ltr>Created</Ltr>.
      </>
    ),
    active: ['container'],
    done: ['imageStore', 'registry'],
    edges: ['imageStore-container'],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'created',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        کانتینر start می‌شود و فرایند پیش‌فرض ایمیج (همان برنامهٔ hello) به‌عنوان{' '}
        <Ltr>PID 1</Ltr> اجرا می‌شود. وضعیت <Ltr>Running</Ltr> است.
      </>
    ),
    active: ['container', 'process'],
    done: ['imageStore', 'registry'],
    edges: ['container-process'],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'running',
    stdout: false,
    psRow: false,
  },
  {
    caption: (
      <>
        فرایند پیام <Ltr>Hello from Docker!</Ltr> را روی stdout می‌نویسد.
        Docker این خروجی را نگه می‌دارد تا بعداً <Ltr>docker logs</Ltr> همان را
        نشان دهد.
      </>
    ),
    active: ['process', 'stdout'],
    done: ['imageStore', 'registry', 'container'],
    edges: ['process-stdout'],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'running',
    stdout: true,
    psRow: false,
  },
  {
    caption: (
      <>
        برنامه تمام می‌شود و با کد خروج <Ltr>0</Ltr> خارج می‌شود. چون فرایند
        اصلی <Ltr>PID 1</Ltr> تمام شد، کانتینر هم متوقف می‌شود:{' '}
        <Ltr>Exited (0)</Ltr>.
      </>
    ),
    active: ['container'],
    done: ['imageStore', 'registry', 'process', 'stdout'],
    edges: [],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'exited',
    stdout: true,
    psRow: false,
  },
  {
    caption: (
      <>
        <Ltr>docker ps -a</Ltr> کانتینر متوقف‌شده را نشان می‌دهد و{' '}
        <Ltr>docker logs</Ltr> همان پیام را دوباره چاپ می‌کند. لایهٔ قابل نوشتن
        هنوز وجود دارد.
      </>
    ),
    active: ['ps'],
    done: ['imageStore', 'registry', 'container', 'process', 'stdout'],
    edges: ['container-ps'],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'exited',
    stdout: true,
    psRow: true,
  },
  {
    caption: (
      <>
        قاعدهٔ کلی: عمر کانتینر به عمر فرایند اصلی گره خورده است. اگر{' '}
        <Ltr>--rm</Ltr> داده بودیم، Docker بعد از خروج فرایند لایهٔ قابل نوشتن
        را هم پاک می‌کرد.
      </>
    ),
    active: [],
    done: ['imageStore', 'registry', 'container', 'process', 'stdout', 'ps'],
    edges: [],
    miss: false,
    pulled: 2,
    imageReady: true,
    writable: true,
    state: 'exited',
    stdout: true,
    psRow: true,
  },
]

const EDGES: Record<string, string> = {
  'registry-imageStore': 'M110 80 V140',
  'imageStore-container': 'M220 200 H300',
  'container-process': 'M520 110 H580',
  'process-stdout': 'M645 140 V175',
  'container-ps': 'M410 340 V380',
}

const STATE_LABEL: Record<ContainerState, string> = {
  none: '—',
  created: 'Created',
  running: 'Running',
  exited: 'Exited (0)',
}

function textClass(mark: Mark): string {
  if (mark === 'active') return 'fill-primary-900 dark:fill-primary-100'
  if (mark === 'ok') return 'fill-emerald-900 dark:fill-emerald-100'
  return 'fill-slate-700 dark:fill-slate-300'
}

function stateClass(state: ContainerState): string {
  if (state === 'running') return 'fill-emerald-700 dark:fill-emerald-300'
  if (state === 'exited') return 'fill-slate-600 dark:fill-slate-300'
  if (state === 'created') return 'fill-primary-700 dark:fill-primary-300'
  return 'fill-slate-400 dark:fill-slate-500'
}

export function FirstContainerExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const markFor = (id: Comp): Mark => {
    if (step.active.includes(id)) return 'active'
    if (step.done.includes(id)) return 'ok'
    return 'idle'
  }

  const imageStoreMark: Mark = step.miss
    ? 'warn'
    : markFor('imageStore')

  return (
    <ExplainerFrame
      title="اولین docker run دقیقاً چه مرحله‌هایی را پشت سر می‌گذارد؟"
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
          docker run hello-world · image: docker.io/library/hello-world:latest ·
          layers: 1 · digest: sha256:2498fce1...
        </span>
      }
      figureLabel="چرخهٔ اولین کانتینر hello-world؛ کشیدن ایمیج از registry، ساخت لایهٔ قابل نوشتن، اجرای فرایند، چاپ پیام و توقف کانتینر"
      viewBox="0 0 720 440"
      minWidth={640}
      footnote="اندازهٔ لایه‌ها و شناسه‌ها برای خوانایی ساده شده‌اند؛ اما ترتیب مراحل و رابطهٔ عمر کانتینر با فرایند اصلی همان است که Docker واقعی اجرا می‌کند."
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

      <g>
        <rect
          x={20}
          y={20}
          width={180}
          height={60}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('registry'),
          )}`}
        />
        <text
          x={110}
          y={45}
          textAnchor="middle"
          fontSize={13}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('registry'),
          )}`}
        >
          registry
        </text>
        <text
          x={110}
          y={64}
          textAnchor="middle"
          fontSize={10}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          library/hello-world
        </text>
      </g>

      <g>
        <rect
          x={20}
          y={140}
          width={200}
          height={180}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            imageStoreMark,
          )}`}
        />
        <text
          x={120}
          y={164}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          className={`transition-colors duration-500 motion-reduce:transition-none ${textClass(
            imageStoreMark,
          )}`}
        >
          local image store
        </text>
        {[
          { y: 178, label: 'manifest' },
          { y: 208, label: 'config' },
          { y: 238, label: 'layer 2db29710123e' },
        ].map((row, index) => {
          const visible = index < step.pulled
          return (
            <g
              key={row.label}
              className={`transition-opacity duration-500 motion-reduce:transition-none ${
                visible ? 'opacity-100' : 'opacity-25'
              }`}
            >
              <rect
                x={32}
                y={row.y}
                width={176}
                height={24}
                rx={5}
                strokeWidth={1}
                className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              />
              <text
                x={120}
                y={row.y + 16}
                textAnchor="middle"
                fontSize={10}
                className="fill-slate-700 font-mono dark:fill-slate-300"
              >
                {row.label}
              </text>
            </g>
          )
        })}
        <text
          x={120}
          y={296}
          textAnchor="middle"
          fontSize={10}
          className={
            step.miss
              ? 'fill-amber-600 dark:fill-amber-400'
              : 'fill-emerald-600 dark:fill-emerald-400'
          }
        >
          {step.miss ? 'not found' : 'cached'}
        </text>
      </g>

      <g>
        <rect
          x={300}
          y={60}
          width={220}
          height={280}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('container'),
          )}`}
        />
        <text
          x={410}
          y={84}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('container'),
          )}`}
        >
          container 7c9a1f2e
        </text>
        <text
          x={410}
          y={102}
          textAnchor="middle"
          fontSize={10}
          className={`font-mono ${stateClass(step.state)}`}
        >
          {STATE_LABEL[step.state]}
        </text>

        <g
          className={`transition-opacity duration-500 motion-reduce:transition-none ${
            step.writable ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <rect
            x={316}
            y={116}
            width={188}
            height={30}
            rx={5}
            strokeWidth={1}
            className="fill-amber-50 stroke-amber-500 dark:fill-amber-950/60 dark:stroke-amber-500"
          />
          <text
            x={410}
            y={136}
            textAnchor="middle"
            fontSize={10}
            className="fill-amber-800 font-mono dark:fill-amber-200"
          >
            writable layer (rw)
          </text>
        </g>

        {['layer 2db29710123e (ro)', 'config (ro)', 'manifest (ro)'].map(
          (label, index) => (
            <g
              key={label}
              className={`transition-opacity duration-500 motion-reduce:transition-none ${
                step.imageReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <rect
                x={316}
                y={158 + index * 40}
                width={188}
                height={30}
                rx={5}
                strokeWidth={1}
                className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700"
              />
              <text
                x={410}
                y={178 + index * 40}
                textAnchor="middle"
                fontSize={10}
                className="fill-slate-600 font-mono dark:fill-slate-300"
              >
                {label}
              </text>
            </g>
          ),
        )}

        <text
          x={410}
          y={316}
          textAnchor="middle"
          fontSize={10}
          className="fill-slate-500 dark:fill-slate-400"
        >
          image layers + one writable layer
        </text>
      </g>

      <g>
        <rect
          x={580}
          y={80}
          width={130}
          height={60}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('process'),
          )}`}
        />
        <text
          x={645}
          y={104}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('process'),
          )}`}
        >
          PID 1
        </text>
        <text
          x={645}
          y={122}
          textAnchor="middle"
          fontSize={10}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          ./hello
        </text>
      </g>

      <g>
        <rect
          x={580}
          y={175}
          width={130}
          height={120}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('stdout'),
          )}`}
        />
        <text
          x={645}
          y={197}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('stdout'),
          )}`}
        >
          stdout
        </text>
        <g
          className={`transition-opacity duration-500 motion-reduce:transition-none ${
            step.stdout ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <text
            x={645}
            y={228}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-300"
          >
            Hello from
          </text>
          <text
            x={645}
            y={244}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-300"
          >
            Docker!
          </text>
        </g>
      </g>

      <g>
        <rect
          x={20}
          y={380}
          width={680}
          height={48}
          rx={10}
          strokeWidth={1.4}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            markFor('ps'),
          )}`}
        />
        <text
          x={40}
          y={402}
          fontSize={11}
          fontWeight={700}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${textClass(
            markFor('ps'),
          )}`}
        >
          $ docker ps -a
        </text>
        <text
          x={40}
          y={419}
          fontSize={10}
          className={`font-mono transition-opacity duration-500 motion-reduce:transition-none ${
            step.psRow ? 'opacity-100' : 'opacity-0'
          } fill-slate-600 dark:fill-slate-300`}
        >
          7c9a1f2e · hello-world · Exited (0) 2 seconds ago
        </text>
      </g>
    </ExplainerFrame>
  )
}
