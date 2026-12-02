import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { toPersianDigits } from '../../utils/persianDigits'

type Mark = 'ok' | 'acc' | 'no' | 'warn' | 'skip'
type Mode = 'user' | 'kernel'
type Kind = 'syscall' | 'fault'

type NodeKey =
  | 'process'
  | 'syscall'
  | 'entry'
  | 'table'
  | 'vfs'
  | 'cache'
  | 'disk'

type ArrowKey = 'call' | 'ret' | 'dispatch' | 'vfs' | 'cache' | 'disk' | 'copy'

interface SnapshotState {
  stage: 1 | 2 | 3
  marks: Partial<Record<NodeKey, Mark>>
  arrows: Partial<Record<ArrowKey, Mark>>
  mode: Mode
  kind: Kind
  regs: [string, string]
  call: string
  entryTitle: string
  tableTitle: string
  fd: number | null
  buffer: 'empty' | 'filled'
  cacheLabel: string
}

interface Snapshot extends SnapshotState {
  caption: string
}

const OPEN_REGS: [string, string] = [
  'rax=257  rdi=AT_FDCWD',
  'rsi=0x7ffd…  rdx=O_RDONLY',
]
const READ_REGS: [string, string] = [
  'rax=0  rdi=3',
  'rsi=0x7ffd…  rdx=4096',
]
const FAULT_REGS: [string, string] = [
  'rax=0x0  address=0x0',
  'mov [0x0], eax',
]

function buildSnapshots(): Snapshot[] {
  const snapshots: Snapshot[] = []
  let state: SnapshotState = {
    stage: 1,
    marks: {},
    arrows: {},
    mode: 'user',
    kind: 'syscall',
    regs: ['rax=—', 'rdi=—'],
    call: 'openat(AT_FDCWD, "/etc/hosts", O_RDONLY)',
    entryTitle: 'entry_SYSCALL_64',
    tableTitle: 'sys_call_table[257] → ksys_openat',
    fd: null,
    buffer: 'empty',
    cacheLabel: 'empty',
  }

  const push = (caption: string, patch: Partial<SnapshotState> = {}) => {
    state = { ...state, ...patch }
    snapshots.push({ ...state, caption })
  }

  push(
    'برنامهٔ \u200ecat\u200e در user space و در ring 3 اجرا می‌شود. کد برنامه فقط به حافظهٔ خودش دسترسی دارد و برای خواندن فایل باید از هسته کمک بگیرد.',
    { marks: { process: 'acc' } },
  )
  push(
    'کتابخانهٔ C شمارهٔ فراخوانی \u200eopenat\u200e یعنی 257 را در rax و آرگومان‌ها را در ثبات‌های دیگر می‌گذارد. هنوز هیچ خطی از کد kernel اجرا نشده است.',
    { marks: { process: 'acc', syscall: 'acc' }, regs: OPEN_REGS },
  )
  push(
    'دستور \u200esyscall\u200e اجرا می‌شود و CPU از ring 3 به ring 0 می‌رود. هسته روی kernel stack همین فرایند بالا می‌آید؛ حافظهٔ user و kernel همچنان جداست.',
    {
      marks: { process: 'acc', syscall: 'acc', entry: 'acc' },
      arrows: { call: 'acc' },
      mode: 'kernel',
    },
  )
  push(
    'هسته شمارهٔ 257 را در sys_call_table پیدا می‌کند و به ksys_openat می‌رسد. ورودی‌های user قابل اعتماد نیستند؛ هسته pointer مسیر را با copy_from_user اعتبارسنجی و کپی می‌کند.',
    {
      marks: { entry: 'acc', table: 'acc' },
      arrows: { dispatch: 'acc' },
    },
  )
  push(
    'VFS مسیر /etc/hosts را resolve می‌کند، مجوزها را بررسی می‌کند و inode فایل را پیدا می‌کند. هنوز هیچ بایتی از محتوای فایل خوانده نشده است.',
    {
      marks: { table: 'acc', vfs: 'acc' },
      arrows: { vfs: 'acc' },
    },
  )
  push(
    'page cache miss است: هسته از block driver می‌خواهد بلوک را از دیسک بخواند. فرایند تا آماده شدن داده می‌خوابد و CPU به فرایند دیگری داده می‌شود.',
    {
      marks: { vfs: 'acc', cache: 'acc', disk: 'acc' },
      arrows: { cache: 'acc', disk: 'acc' },
      cacheLabel: 'miss',
    },
  )
  push(
    'داده با DMA در page cache قرار می‌گیرد. از این به بعد خواندن همان فایل از حافظهٔ kernel انجام می‌شود، نه از دیسک.',
    {
      marks: { cache: 'ok', disk: 'skip' },
      arrows: {},
      cacheLabel: 'filled',
    },
  )
  push(
    'هسته یک entry در fd table فرایند می‌سازد و fd=3 را آمادهٔ برگشت می‌کند. هنوز محتوای فایل به buffer برنامه کپی نشده است.',
    {
      marks: { process: 'acc', entry: 'acc' },
      fd: 3,
    },
  )
  push(
    'با sysret به ring 3 برمی‌گردیم و rax مقدار 3 دارد. برنامه حالا یک fd معتبر دارد و می‌تواند read را صدا بزند.',
    {
      marks: { process: 'acc', entry: 'ok' },
      arrows: { ret: 'ok' },
      mode: 'user',
      regs: ['rax=3', 'fd=3'],
    },
  )
  push(
    'برنامه read(3, buf, 4096) را صدا می‌زند. دوباره ثبات‌ها پر می‌شوند و مرز user/kernel رد می‌شود؛ این بار هدف خواندن داده است.',
    {
      stage: 2,
      marks: { process: 'acc', syscall: 'acc' },
      arrows: {},
      regs: READ_REGS,
      call: 'read(3, buf, 4096)',
      tableTitle: 'sys_call_table[0] → ksys_read',
      cacheLabel: 'hit',
    },
  )
  push(
    'این بار page cache hit است: هسته داده را از حافظهٔ kernel با copy_to_user به buffer برنامه کپی می‌کند. دیسک دخالتی ندارد.',
    {
      marks: { entry: 'acc', table: 'acc', vfs: 'acc', cache: 'ok' },
      arrows: {
        call: 'acc',
        dispatch: 'acc',
        vfs: 'acc',
        cache: 'acc',
        copy: 'acc',
      },
      mode: 'kernel',
    },
  )
  push(
    'read مقدار 4096 برمی‌گرداند و buffer در user space پر شده است. برنامه دوباره در ring 3 اجرا می‌شود.',
    {
      marks: { process: 'ok', entry: 'ok', cache: 'ok' },
      arrows: { ret: 'ok', copy: 'ok' },
      mode: 'user',
      regs: ['rax=4096', 'nread=4096'],
      buffer: 'filled',
    },
  )
  push(
    'اگر برنامه به آدرس نامعتبر مثل 0x0 دست بزند، CPU page fault می‌دهد. هسته تشخیص می‌دهد خطا از user space است و SIGSEGV می‌فرستد؛ فقط همان فرایند می‌میرد، نه کل سیستم.',
    {
      stage: 3,
      kind: 'fault',
      marks: { process: 'warn', entry: 'warn' },
      arrows: { call: 'warn' },
      mode: 'kernel',
      regs: FAULT_REGS,
      call: 'write to address 0x0',
      entryTitle: 'exc_page_fault',
      tableTitle: '#PF → do_user_addr_fault',
      fd: null,
      buffer: 'empty',
    },
  )
  push(
    'قاعدهٔ کلی: هر دسترسی به فایل، شبکه، حافظهٔ فرایند دیگر یا سخت‌افزار از user space با یک گذر از مرز و اجرای کد هسته انجام می‌شود. kernel space قدرت بیشتر و ریسک بیشتر دارد؛ به همین دلیل سطح تماس آن تا حد امکان باریک نگه داشته می‌شود.',
    {
      stage: 3,
      kind: 'syscall',
      marks: {},
      arrows: {},
      mode: 'user',
      regs: ['—', '—'],
      call: '—',
      entryTitle: 'entry_SYSCALL_64',
      tableTitle: 'sys_call_table[…]',
      fd: null,
      buffer: 'empty',
      cacheLabel: 'hit',
    },
  )

  return snapshots
}

const SNAPSHOTS = buildSnapshots()
const TOTAL_STEPS = SNAPSHOTS.length

function boxClass(mark?: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/60 dark:stroke-emerald-500'
    case 'acc':
      return 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/60 dark:stroke-primary-400'
    case 'no':
      return 'fill-rose-50 stroke-rose-400 dark:fill-rose-950/60 dark:stroke-rose-500'
    case 'warn':
      return 'fill-amber-50 stroke-amber-500 dark:fill-amber-950/60 dark:stroke-amber-500'
    case 'skip':
      return 'fill-slate-100 stroke-slate-300 dark:fill-slate-800/60 dark:stroke-slate-700'
    default:
      return 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700'
  }
}

function arrowClass(mark?: Mark): string {
  switch (mark) {
    case 'acc':
      return 'stroke-primary-500 dark:stroke-primary-400'
    case 'ok':
      return 'stroke-emerald-500 dark:stroke-emerald-400'
    case 'warn':
      return 'stroke-amber-500 dark:stroke-amber-400'
    default:
      return 'stroke-slate-300 dark:stroke-slate-600'
  }
}

function arrowMarker(mark?: Mark): string {
  switch (mark) {
    case 'acc':
      return 'url(#uk-arrow-primary)'
    case 'ok':
      return 'url(#uk-arrow-emerald)'
    case 'warn':
      return 'url(#uk-arrow-amber)'
    default:
      return 'url(#uk-arrow-idle)'
  }
}

interface ArrowProps {
  d: string
  mark?: Mark
}

function Arrow({ d, mark }: ArrowProps) {
  const active = mark === 'acc' || mark === 'ok' || mark === 'warn'
  return (
    <path
      d={d}
      fill="none"
      strokeDasharray="4 3"
      strokeWidth={active ? 2.5 : 1.5}
      markerEnd={arrowMarker(mark)}
      className={`transition-colors duration-500 motion-reduce:transition-none ${arrowClass(
        mark,
      )}`}
    />
  )
}

export function UserKernelSpaceExplainer() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2200)

  const snapshot = SNAPSHOTS[step]
  const isLast = step === TOTAL_STEPS - 1
  const autoPlaying = playing && !isLast

  useEffect(() => {
    if (!autoPlaying) return
    const timer = window.setTimeout(
      () => setStep((current) => Math.min(current + 1, TOTAL_STEPS - 1)),
      speed,
    )
    return () => window.clearTimeout(timer)
  }, [autoPlaying, step, speed])

  function goTo(nextStep: number) {
    setPlaying(false)
    setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)))
  }

  function toggleAutoPlay() {
    if (autoPlaying) {
      setPlaying(false)
      return
    }
    if (isLast) setStep(0)
    setPlaying(true)
  }

  const stageLabels = [
    '۱ · باز کردن فایل',
    '۲ · خواندن از page cache',
    '۳ · خطای آدرس',
  ]

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col items-start gap-2 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            توضیح تعاملی گام‌به‌گام
          </span>
          <h3 className="m-0 text-lg font-extrabold text-slate-900 dark:text-white">
            یک system call چطور از user space به kernel space می‌رود؟
          </h3>
        </div>
        <Badge variant="primary">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </Badge>
      </div>

      <div className="mt-4 flex gap-2">
        {stageLabels.map((label, index) => (
          <div
            key={label}
            className={`flex-1 rounded-lg border px-2 py-2 text-center text-[13px] transition-colors ${
              snapshot.stage === index + 1
                ? 'border-primary-400 bg-primary-50 text-primary-700 dark:border-primary-600 dark:bg-primary-950/50 dark:text-primary-200'
                : 'border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => goTo(step - 1)}
          disabled={step === 0}
          startIcon={<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          گام قبل
        </Button>
        <Button
          size="sm"
          onClick={() => goTo(step + 1)}
          disabled={isLast}
          startIcon={<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          گام بعد
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={toggleAutoPlay}
          startIcon={
            autoPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )
          }
        >
          {autoPlaying ? 'توقف' : 'اجرای خودکار'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => goTo(0)}
          startIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          از اول
        </Button>
        <label className="ms-auto flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          سرعت
          <select
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value={3200}>آهسته</option>
            <option value={2200}>متوسط</option>
            <option value={1100}>سریع</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="whitespace-nowrap tabular-nums">
          گام {toPersianDigits(step + 1)} از {toPersianDigits(TOTAL_STEPS)}
        </span>
        <div className="relative flex h-6 w-full items-center">
          <div
            className="absolute inset-x-0 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700"
            aria-hidden="true"
          />
          <div
            className="absolute h-1.5 rounded-full bg-primary-500 dark:bg-primary-400"
            style={{
              insetInlineStart: 0,
              width: `${(step / (TOTAL_STEPS - 1)) * 100}%`,
            }}
            aria-hidden="true"
          />
          <input
            type="range"
            min={0}
            max={TOTAL_STEPS - 1}
            step={1}
            value={step}
            onChange={(event) => goTo(Number(event.target.value))}
            aria-label="انتخاب گام توضیح"
            className="relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-primary-600 dark:[&::-moz-range-thumb]:border-slate-900 dark:[&::-moz-range-thumb]:bg-primary-400 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:shadow-md dark:[&::-webkit-slider-thumb]:border-slate-900 dark:[&::-webkit-slider-thumb]:bg-primary-400"
          />
        </div>
      </div>

      <div className="mt-3 min-h-[6.5rem] rounded-xl border border-primary-100 bg-primary-50/70 p-3 text-primary-950 dark:border-primary-900/60 dark:bg-primary-950/40 dark:text-primary-100">
        <p className="mb-1 text-[10px] font-black text-primary-700 dark:text-primary-300">
          توضیح این گام
        </p>
        <p aria-live="polite" className="m-0 text-sm leading-7">
          {snapshot.caption}
        </p>
      </div>

      <div
        dir="ltr"
        className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-950/40"
      >
        <svg
          viewBox="0 0 720 470"
          role="img"
          aria-label="نمودار مرز user space و kernel space و مسیر یک system call از برنامه تا فایل"
          className="h-auto w-full min-w-[620px]"
        >
          <defs>
            <marker
              id="uk-arrow-idle"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path d="M0 0 L8 4 L0 8 z" className="fill-slate-300 dark:fill-slate-600" />
            </marker>
            <marker
              id="uk-arrow-primary"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path
                d="M0 0 L8 4 L0 8 z"
                className="fill-primary-500 dark:fill-primary-400"
              />
            </marker>
            <marker
              id="uk-arrow-emerald"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path
                d="M0 0 L8 4 L0 8 z"
                className="fill-emerald-500 dark:fill-emerald-400"
              />
            </marker>
            <marker
              id="uk-arrow-amber"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
            >
              <path
                d="M0 0 L8 4 L0 8 z"
                className="fill-amber-500 dark:fill-amber-400"
              />
            </marker>
          </defs>

          <text
            x={20}
            y={20}
            fontSize={12}
            fontWeight={700}
            className="fill-primary-600 dark:fill-primary-400"
          >
            User space
          </text>
          <text
            x={20}
            y={210}
            fontSize={12}
            fontWeight={700}
            className="fill-slate-500 dark:fill-slate-400"
          >
            Kernel space
          </text>

          <line
            x1={16}
            y1={185}
            x2={704}
            y2={185}
            strokeDasharray="6 4"
            strokeWidth={1.5}
            className="stroke-slate-300 dark:stroke-slate-600"
          />
          <text
            x={360}
            y={178}
            textAnchor="middle"
            fontSize={11}
            className="fill-slate-500 dark:fill-slate-400"
          >
            مرز user / kernel
          </text>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={20}
              y={30}
              width={300}
              height={135}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.process)}
            />
            <text
              x={36}
              y={54}
              fontSize={14}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              cat · PID 4242
            </text>
            <text
              x={36}
              y={78}
              fontSize={11}
              className="fill-slate-700 font-mono dark:fill-slate-300"
            >
              mode: ring 3
            </text>
            <text
              x={36}
              y={100}
              fontSize={11}
              className="fill-slate-700 font-mono dark:fill-slate-300"
            >
              fd table: 0 1 2{snapshot.fd !== null ? ` [${snapshot.fd}]` : ''}
            </text>
            <text
              x={36}
              y={122}
              fontSize={11}
              className="fill-slate-700 font-mono dark:fill-slate-300"
            >
              buffer: {snapshot.buffer === 'filled' ? '4096 B' : 'empty'}
            </text>
            <text
              x={36}
              y={146}
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              user stack · heap · text
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={360}
              y={45}
              width={340}
              height={105}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.syscall)}
            />
            <text
              x={376}
              y={66}
              fontSize={13}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {snapshot.kind === 'fault' ? 'exception' : 'syscall'}
            </text>
            <text
              x={376}
              y={88}
              fontSize={11}
              className="fill-slate-700 font-mono dark:fill-slate-300"
            >
              {snapshot.regs[0]}
            </text>
            <text
              x={376}
              y={106}
              fontSize={11}
              className="fill-slate-700 font-mono dark:fill-slate-300"
            >
              {snapshot.regs[1]}
            </text>
            <text
              x={376}
              y={128}
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-400"
            >
              {snapshot.call}
            </text>
            <text
              x={376}
              y={144}
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              CPU mode: {snapshot.mode === 'kernel' ? 'ring 0' : 'ring 3'}
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={360}
              y={205}
              width={340}
              height={55}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.entry)}
            />
            <text
              x={376}
              y={226}
              fontSize={12}
              fontWeight={700}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {snapshot.entryTitle}
            </text>
            <text
              x={376}
              y={245}
              fontSize={10}
              className="fill-slate-500 dark:fill-slate-400"
            >
              ring 0 · kernel stack
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={360}
              y={275}
              width={340}
              height={45}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.table)}
            />
            <text
              x={376}
              y={302}
              fontSize={11}
              className="fill-slate-900 font-mono dark:fill-slate-100"
            >
              {snapshot.tableTitle}
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={360}
              y={335}
              width={140}
              height={55}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.vfs)}
            />
            <text
              x={376}
              y={357}
              fontSize={12}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-100"
            >
              VFS
            </text>
            <text
              x={376}
              y={375}
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-400"
            >
              inode /etc/hosts
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={515}
              y={335}
              width={185}
              height={55}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.cache)}
            />
            <text
              x={531}
              y={357}
              fontSize={12}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-100"
            >
              page cache
            </text>
            <text
              x={531}
              y={375}
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-400"
            >
              {snapshot.cacheLabel}
            </text>
          </g>

          <g className="transition-colors duration-500 motion-reduce:transition-none">
            <rect
              x={515}
              y={405}
              width={185}
              height={45}
              rx={10}
              strokeWidth={1.5}
              className={boxClass(snapshot.marks.disk)}
            />
            <text
              x={531}
              y={426}
              fontSize={12}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-100"
            >
              block driver
            </text>
            <text
              x={531}
              y={441}
              fontSize={10}
              className="fill-slate-600 font-mono dark:fill-slate-400"
            >
              disk · DMA
            </text>
          </g>

          <Arrow d="M530 150 V205" mark={snapshot.arrows.call} />
          <text
            x={540}
            y={181}
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            syscall
          </text>

          <Arrow d="M360 232 H340 V100 H320" mark={snapshot.arrows.ret} />
          <text
            x={336}
            y={170}
            textAnchor="end"
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            sysret
          </text>

          <Arrow d="M530 260 V275" mark={snapshot.arrows.dispatch} />
          <Arrow d="M430 320 V335" mark={snapshot.arrows.vfs} />
          <Arrow d="M500 362 H515" mark={snapshot.arrows.cache} />
          <Arrow d="M607 390 V405" mark={snapshot.arrows.disk} />
          <Arrow d="M700 362 H712 V172 H300 V165" mark={snapshot.arrows.copy} />
          <text
            x={500}
            y={166}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            copy_to_user
          </text>
        </svg>
      </div>
      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500 sm:hidden">
        برای دیدن کل نمودار، آن را افقی بکشید.
      </p>

      <p className="mt-3 text-[10px] leading-5 text-slate-400 dark:text-slate-500">
        برای خوانایی، اندازهٔ buffer و بلوک‌های دیسک کوچک شده‌اند؛ منطق همان چیزی
        است که لینوکس اجرا می‌کند: تغییر حلقهٔ CPU، dispatch از طریق syscall
        table، page cache و کپی صریح بین حافظهٔ user و kernel.
      </p>
    </div>
  )
}
