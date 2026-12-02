import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type RegionKey = 'stack' | 'mmap' | 'heap' | 'bss' | 'data' | 'rodata' | 'text'
type TargetKey = 'cache' | 'ram' | 'swap' | 'pt'

interface RegionDef {
  key: RegionKey
  label: string
  sub: string
  y: number
}

const REGIONS: RegionDef[] = [
  { key: 'stack', label: 'stack', sub: 'anonymous · private · grows down', y: 80 },
  { key: 'mmap', label: 'mmap', sub: 'file-backed · shared (libs)', y: 138 },
  { key: 'heap', label: 'heap', sub: 'anonymous · private · grows up', y: 196 },
  { key: 'bss', label: 'bss', sub: 'zero-filled · anonymous', y: 254 },
  { key: 'data', label: 'data', sub: 'initialized globals · COW', y: 312 },
  { key: 'rodata', label: 'rodata', sub: 'constants · read-only', y: 370 },
  { key: 'text', label: 'text', sub: 'code · read-only', y: 428 },
]

interface Snapshot {
  caption: ReactNode
  region?: RegionKey
  target?: TargetKey
  done: RegionKey[]
}

const STEPS: Snapshot[] = [
  {
    caption: (
      <>
        ناحیهٔ <Ltr>text</Ltr> کد ماشین برنامه است. در این مثال یک{' '}
        <Ltr>nginx</Ltr> با <Ltr>PID 4242</Ltr> اجرا شده و این ناحیه از فایل{' '}
        <Ltr>/usr/sbin/nginx</Ltr> می‌آید. چون <Ltr>read-only</Ltr> و{' '}
        <Ltr>file-backed</Ltr> است، صفحه‌هایش از <Ltr>page cache</Ltr> خوانده
        می‌شوند و بین همهٔ فرایندهایی که همین فایل را اجرا می‌کنند مشترک‌اند.
      </>
    ),
    region: 'text',
    target: 'cache',
    done: [],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>rodata</Ltr> ثابت‌ها و رشته‌های <Ltr>read-only</Ltr> را نگه
        می‌دارد. این هم بخشی از همان فایل اجرایی است: نوشتن در آن مجاز نیست و
        محتوایش از <Ltr>page cache</Ltr> می‌آید، نه از یک کپی خصوصی در RAM.
      </>
    ),
    region: 'rodata',
    target: 'cache',
    done: ['text'],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>data</Ltr> متغیرهای سراسریِ مقدارگرفته را نگه می‌دارد.
        محتوای اولیه از فایل اجرایی می‌آید، اما نگاشت <Ltr>private</Ltr> است:
        تا وقتی ننوشته باشیم، صفحه‌ها با <Ltr>page cache</Ltr> مشترک‌اند و فقط
        هنگام نوشتن کپی می‌شوند.
      </>
    ),
    region: 'data',
    target: 'cache',
    done: ['text', 'rodata'],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>bss</Ltr> متغیرهای سراسریِ بدون مقدار اولیه یا صفر است. این
        ناحیه در فایل اجرایی فضایی اشغال نمی‌کند؛ هسته هنگام اجرا صفحه‌های{' '}
        <Ltr>anonymous</Ltr> و صفرشده می‌سازد. پس منبعش <Ltr>page cache</Ltr>{' '}
        نیست، بلکه قاب‌های فیزیکی RAM است.
      </>
    ),
    region: 'bss',
    target: 'ram',
    done: ['text', 'rodata', 'data'],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>heap</Ltr> حافظهٔ پویاست که <Ltr>malloc</Ltr> از آن استفاده
        می‌کند. <Ltr>anonymous</Ltr> و <Ltr>private</Ltr> است و با{' '}
        <Ltr>brk</Ltr> یا <Ltr>mmap</Ltr> به سمت بالا رشد می‌کند. صفحه‌های تازه
        تا اولین دسترسی به قاب فیزیکی نگاشت نمی‌شوند.
      </>
    ),
    region: 'heap',
    target: 'ram',
    done: ['text', 'rodata', 'data', 'bss'],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>mmap</Ltr> نگاشت فایل‌ها و کتابخانه‌های مشترک است؛ مثلاً{' '}
        <Ltr>libc.so.6</Ltr> به‌صورت <Ltr>file-backed</Ltr> و{' '}
        <Ltr>shared</Ltr> نگاشت می‌شود. صفحه‌های آن از <Ltr>page cache</Ltr>{' '}
        می‌آیند و چند فرایند می‌توانند به همان قاب‌های فیزیکی اشاره کنند.
      </>
    ),
    region: 'mmap',
    target: 'cache',
    done: ['text', 'rodata', 'data', 'bss', 'heap'],
  },
  {
    caption: (
      <>
        ناحیهٔ <Ltr>stack</Ltr> متغیرهای محلی، آدرس برگشت و فریم‌های تابع را
        نگه می‌دارد. <Ltr>anonymous</Ltr> و <Ltr>private</Ltr> است و به سمت
        پایین رشد می‌کند. اندازهٔ پیش‌فرض آن معمولاً <Ltr>8 MiB</Ltr> است و همین
        محدودیت باعث خطای <Ltr>stack overflow</Ltr> می‌شود.
      </>
    ),
    region: 'stack',
    target: 'ram',
    done: ['text', 'rodata', 'data', 'bss', 'heap', 'mmap'],
  },
  {
    caption: (
      <>
        تا اینجا فقط آدرس مجازی داشتیم. واحد <Ltr>MMU</Ltr> با{' '}
        <Ltr>page table</Ltr> هر صفحهٔ مجازی (<Ltr>VPN</Ltr>) را به یک قاب
        فیزیکی (<Ltr>PFN</Ltr>) نگاشت می‌کند و مجوزهای <Ltr>r/w/x</Ltr> را
        بررسی می‌کند. خود <Ltr>page table</Ltr> در حافظهٔ هسته است و فرایند
        مستقیماً آن را نمی‌بیند.
      </>
    ),
    target: 'pt',
    done: ['text', 'rodata', 'data', 'bss', 'heap', 'mmap', 'stack'],
  },
  {
    caption: (
      <>
        وقتی در یک صفحهٔ <Ltr>data</Ltr> که هنوز با <Ltr>page cache</Ltr> مشترک
        است می‌نویسیم، هسته یک قاب <Ltr>anonymous</Ltr> جدید می‌سازد، محتوا را
        کپی می‌کند و نگاشت را خصوصی می‌کند. این همان{' '}
        <Ltr>copy-on-write</Ltr> است: فقط صفحه‌ای که تغییر کرده کپی می‌شود.
      </>
    ),
    region: 'data',
    target: 'ram',
    done: ['text', 'rodata', 'bss', 'heap', 'mmap', 'stack'],
  },
  {
    caption: (
      <>
        زیر فشار حافظه، هسته می‌تواند صفحه‌های <Ltr>anonymous</Ltr> مثل{' '}
        <Ltr>heap</Ltr> را به <Ltr>swap</Ltr> روی دیسک منتقل کند و ورودی{' '}
        <Ltr>page table</Ltr> را به swap عوض کند. دسترسی بعدی یک{' '}
        <Ltr>page fault</Ltr> می‌زند و صفحه را برمی‌گرداند؛ این مسیر از RAM
        بسیار کندتر است.
      </>
    ),
    region: 'heap',
    target: 'swap',
    done: ['text', 'rodata', 'data', 'bss', 'mmap', 'stack'],
  },
  {
    caption: (
      <>
        قاعدهٔ کلی: هر صفحه یا <Ltr>file-backed</Ltr> است و از{' '}
        <Ltr>page cache</Ltr> می‌آید، یا <Ltr>anonymous</Ltr> است و از RAM یا
        swap. <Ltr>private</Ltr> یعنی تغییرها با <Ltr>copy-on-write</Ltr> جدا
        می‌شوند و <Ltr>shared</Ltr> یعنی تغییرها برای همه دیده می‌شود.
      </>
    ),
    done: ['text', 'rodata', 'data', 'bss', 'heap', 'mmap', 'stack'],
  },
]

const TOTAL_STEPS = STEPS.length

function regionMark(key: RegionKey, snapshot: Snapshot): Mark {
  if (snapshot.region === key) return 'active'
  if (snapshot.done.includes(key)) return 'ok'
  return 'idle'
}

function targetMark(key: TargetKey, snapshot: Snapshot): Mark {
  return snapshot.target === key ? 'active' : 'idle'
}

function arrowClass(active: boolean): string {
  return active
    ? 'stroke-primary-500 dark:stroke-primary-400'
    : 'stroke-slate-300 dark:stroke-slate-600'
}

interface ArrowProps {
  d: string
  active: boolean
}

function Arrow({ d, active }: ArrowProps) {
  return (
    <path
      d={d}
      fill="none"
      strokeDasharray="4 3"
      strokeWidth={active ? 2.5 : 1.5}
      markerEnd={active ? 'url(#mem-arrow-active)' : 'url(#mem-arrow-idle)'}
      className={`transition-colors duration-500 motion-reduce:transition-none ${arrowClass(
        active,
      )}`}
    />
  )
}

export function LinuxMemoryExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = STEPS[step]

  const activeRegion = snapshot.region
    ? REGIONS.find((region) => region.key === snapshot.region)
    : undefined
  const activeRegionY = activeRegion ? activeRegion.y + 25 : null

  const toPtActive = activeRegion !== undefined
  const ptToCacheActive = snapshot.target === 'cache'
  const ptToRamActive = snapshot.target === 'ram'
  const ptToSwapActive = snapshot.target === 'swap'

  function goTo(nextStep: number) {
    setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)))
  }

  return (
    <ExplainerFrame
      title="حافظهٔ یک فرایند از چه بخش‌هایی تشکیل شده و هر بخش از کجا می‌آید؟"
      step={step}
      total={TOTAL_STEPS}
      caption={snapshot.caption}
      onPrev={() => goTo(step - 1)}
      onNext={() => goTo(step + 1)}
      onReset={() => goTo(0)}
      figureLabel="نقشهٔ حافظهٔ مجازی یک فرایند، جدول صفحه و نگاشت آن به حافظهٔ فیزیکی، page cache و swap"
      viewBox="0 0 780 540"
      minWidth={700}
      context={
        <span>
          process: nginx · pid: 4242 · page: 4 KiB · arch: x86_64
        </span>
      }
      footnote="برای خوانایی، اندازهٔ صفحه‌ها، آدرس‌ها و تعداد قاب‌ها ساده شده‌اند؛ منطق همان چیزی است که لینوکس اجرا می‌کند: نگاشت صفحهٔ مجازی به قاب فیزیکی، page cache برای دادهٔ فایل، و swap برای صفحه‌های anonymous."
    >
      <defs>
        <marker
          id="mem-arrow-idle"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 z" className="fill-slate-300 dark:fill-slate-600" />
        </marker>
        <marker
          id="mem-arrow-active"
          markerWidth="8"
          markerHeight="8"
          refX="7"
          refY="4"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 z" className="fill-primary-500 dark:fill-primary-400" />
        </marker>
      </defs>

      <rect
        x={20}
        y={20}
        width={260}
        height={500}
        rx={12}
        strokeWidth={1.5}
        className="fill-slate-50 stroke-slate-300 dark:fill-slate-950/40 dark:stroke-slate-700"
      />
      <text
        x={36}
        y={44}
        fontSize={12}
        fontWeight={700}
        className="fill-primary-600 dark:fill-primary-400"
      >
        Virtual address space
      </text>
      <text
        x={36}
        y={62}
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        pid 4242 · 0x0000…0x7fff…
      </text>

      {REGIONS.map((region) => (
        <g
          key={region.key}
          className="transition-colors duration-500 motion-reduce:transition-none"
        >
          <rect
            x={36}
            y={region.y}
            width={228}
            height={50}
            rx={8}
            strokeWidth={1.5}
            className={boxClass(regionMark(region.key, snapshot))}
          />
          <text
            x={48}
            y={region.y + 21}
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            {region.label}
          </text>
          <text
            x={48}
            y={region.y + 39}
            fontSize={9}
            className="fill-slate-600 font-mono dark:fill-slate-400"
          >
            {region.sub}
          </text>
        </g>
      ))}

      <g className="transition-colors duration-500 motion-reduce:transition-none">
        <rect
          x={340}
          y={200}
          width={150}
          height={140}
          rx={10}
          strokeWidth={1.5}
          className={boxClass(targetMark('pt', snapshot))}
        />
        <text
          x={356}
          y={226}
          fontSize={12}
          fontWeight={700}
          className="fill-slate-900 dark:fill-slate-100"
        >
          page table
        </text>
        <text
          x={356}
          y={246}
          fontSize={10}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          MMU · VPN → PFN
        </text>
        <text
          x={356}
          y={266}
          fontSize={10}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          perms: r/w/x
        </text>
        <text
          x={356}
          y={286}
          fontSize={10}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          present bit
        </text>
      </g>

      <g className="transition-colors duration-500 motion-reduce:transition-none">
        <rect
          x={540}
          y={20}
          width={220}
          height={300}
          rx={12}
          strokeWidth={1.5}
          className="fill-slate-50 stroke-slate-300 dark:fill-slate-950/40 dark:stroke-slate-700"
        />
        <text
          x={556}
          y={44}
          fontSize={12}
          fontWeight={700}
          className="fill-primary-600 dark:fill-primary-400"
        >
          Physical RAM
        </text>

        <rect
          x={555}
          y={64}
          width={190}
          height={100}
          rx={8}
          strokeWidth={1.5}
          className={boxClass(targetMark('cache', snapshot))}
        />
        <text
          x={568}
          y={86}
          fontSize={11}
          fontWeight={700}
          className="fill-slate-900 dark:fill-slate-100"
        >
          page cache
        </text>
        <text
          x={568}
          y={104}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          file-backed pages
        </text>
        <text
          x={568}
          y={122}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          shared · reclaimable
        </text>

        <rect
          x={555}
          y={180}
          width={190}
          height={120}
          rx={8}
          strokeWidth={1.5}
          className={boxClass(targetMark('ram', snapshot))}
        />
        <text
          x={568}
          y={202}
          fontSize={11}
          fontWeight={700}
          className="fill-slate-900 dark:fill-slate-100"
        >
          anonymous frames
        </text>
        <text
          x={568}
          y={220}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          heap · stack · bss
        </text>
        <text
          x={568}
          y={238}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          private · not reclaimable
        </text>
      </g>

      <g className="transition-colors duration-500 motion-reduce:transition-none">
        <rect
          x={540}
          y={350}
          width={220}
          height={150}
          rx={12}
          strokeWidth={1.5}
          className={boxClass(targetMark('swap', snapshot))}
        />
        <text
          x={556}
          y={376}
          fontSize={12}
          fontWeight={700}
          className="fill-slate-900 dark:fill-slate-100"
        >
          swap (disk)
        </text>
        <text
          x={556}
          y={396}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          evicted anonymous pages
        </text>
        <text
          x={556}
          y={414}
          fontSize={9}
          className="fill-slate-600 font-mono dark:fill-slate-400"
        >
          slow · fault back on access
        </text>
      </g>

      {activeRegionY !== null ? (
        <Arrow
          d={`M264 ${activeRegionY} C 300 ${activeRegionY}, 300 270, 340 270`}
          active={toPtActive}
        />
      ) : null}
      <Arrow d="M490 230 C 520 230, 520 114, 555 114" active={ptToCacheActive} />
      <Arrow d="M490 270 C 520 270, 520 240, 555 240" active={ptToRamActive} />
      <Arrow d="M490 310 C 520 310, 520 425, 555 425" active={ptToSwapActive} />
    </ExplainerFrame>
  )
}
