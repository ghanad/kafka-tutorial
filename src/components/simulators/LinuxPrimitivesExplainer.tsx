import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Prim = 'ns' | 'cg' | 'ov'
type Feature = 'pid' | 'net' | 'host' | 'mem' | 'fs'

interface Snapshot {
  caption: ReactNode
  done: Feature[]
  changed?: Feature
  warn?: Feature
  prims: Prim[]
}

const STEPS: Snapshot[] = [
  {
    caption: (
      <>
        نقطهٔ شروع یک فرایند معمولی است: <Ltr>sleep 1000</Ltr> روی هستهٔ میزبان
        اجرا می‌شود. هنوز نه جداسازی‌ای هست و نه محدودیتی، پس فرایند همهٔ
        فرایندهای میزبان، شبکهٔ اصلی، نام میزبان و کل حافظه را می‌بیند. نمای
        کانتینر هنوز هیچ مقدار اختصاصی ندارد.
      </>
    ),
    done: [],
    prims: [],
  },
  {
    caption: (
      <>
        <Ltr>PID namespace</Ltr>: فرایند در فضای <Ltr>PID</Ltr> جدیدی قرار
        می‌گیرد. حالا فقط خودش را می‌بیند و <Ltr>PID 1</Ltr> می‌شود؛ اما روی
        میزبان همین فرایند یک <Ltr>PID</Ltr> معمولی مثل <Ltr>4242</Ltr> است و{' '}
        <Ltr>ps aux</Ltr> همچنان آن را نشان می‌دهد.
      </>
    ),
    done: ['pid'],
    changed: 'pid',
    prims: ['ns'],
  },
  {
    caption: (
      <>
        <Ltr>net namespace</Ltr>: فرایند یک پشتهٔ شبکهٔ کامل و جدا می‌گیرد:
        کارت <Ltr>eth0</Ltr>، آدرس <Ltr>172.17.0.2</Ltr> و جدول مسیریابی
        خودش. پورت‌هایی که باز می‌کند دیگر با پورت‌های میزبان و بقیهٔ
        کانتینرها تداخل ندارند.
      </>
    ),
    done: ['pid', 'net'],
    changed: 'net',
    prims: ['ns'],
  },
  {
    caption: (
      <>
        <Ltr>uts</Ltr> و <Ltr>mnt namespace</Ltr>: نام میزبان و نقاط اتصال
        فایل‌سیستم جدا می‌شوند. فرایند نام <Ltr>container-1</Ltr> را می‌بیند و
        از این لحظه ریشهٔ فایل‌سیستمش قرار است از لایه‌های ایمیج ساخته شود، نه
        از ریشهٔ میزبان.
      </>
    ),
    done: ['pid', 'net', 'host'],
    changed: 'host',
    prims: ['ns'],
  },
  {
    caption: (
      <>
        <Ltr>user namespace</Ltr> (لازم برای <Ltr>Rootless</Ltr>): با نگاشت
        شناسه‌ها، فرایند داخل کانتینر خودش را <Ltr>root</Ltr> (<Ltr>UID 0</Ltr>)
        می‌بیند، اما روی میزبان یک کاربر عادی است. حتی اگر از این مرز عبور
        کند، دسترسی واقعی <Ltr>root</Ltr> روی میزبان ندارد.
      </>
    ),
    done: ['pid', 'net', 'host'],
    prims: ['ns'],
  },
  {
    caption: (
      <>
        تا اینجا فقط «دید» جدا شد؛ منابع هنوز مهار نشده‌اند. یک حلقهٔ بی‌پایان
        یا نشتی حافظه می‌تواند همهٔ <Ltr>CPU</Ltr> و <Ltr>RAM</Ltr> میزبان را
        بخورد و بقیهٔ کانتینرها را با خود ببرد. دقیقاً اینجا است که{' '}
        <Ltr>cgroup</Ltr> لازم می‌شود.
      </>
    ),
    done: ['pid', 'net', 'host'],
    warn: 'mem',
    prims: ['ns'],
  },
  {
    caption: (
      <>
        <Ltr>cgroup</Ltr> حافظه: با گزینهٔ <Ltr>--memory 256m</Ltr> سقف حافظه
        تعیین می‌شود. اگر مصرف از این حد بگذرد، هسته با <Ltr>OOM killer</Ltr>{' '}
        فرایند را می‌کشد؛ پس نشتی حافظه در یک کانتینر، میزبان را از پا
        درنمی‌آورد.
      </>
    ),
    done: ['pid', 'net', 'host', 'mem'],
    changed: 'mem',
    prims: ['ns', 'cg'],
  },
  {
    caption: (
      <>
        <Ltr>cgroup</Ltr> <Ltr>CPU</Ltr> و فرایندها: <Ltr>--cpus 1.5</Ltr> سهم{' '}
        <Ltr>CPU</Ltr> را محدود می‌کند و <Ltr>--pids-limit</Ltr> جلوی انفجار
        تعداد فرایندها (حملات <Ltr>fork bomb</Ltr>) را می‌گیرد.{' '}
        <Ltr>cgroup</Ltr> مصرف را اندازه هم می‌گیرد؛ اعداد <Ltr>docker stats</Ltr>{' '}
        از همین‌جا می‌آید.
      </>
    ),
    done: ['pid', 'net', 'host', 'mem'],
    prims: ['ns', 'cg'],
  },
  {
    caption: (
      <>
        <Ltr>overlayfs</Ltr>، لایه‌های فقط‌خواندنی: ایمیج مجموعه‌ای از لایه‌های
        فقط‌خواندنی است و <Ltr>overlayfs</Ltr> آن‌ها را به‌عنوان{' '}
        <Ltr>lowerdir</Ltr> روی هم سوار می‌کند. همهٔ کانتینرهای یک ایمیج دقیقاً
        همین لایه‌ها را مشترک استفاده می‌کنند.
      </>
    ),
    done: ['pid', 'net', 'host', 'mem', 'fs'],
    changed: 'fs',
    prims: ['ns', 'cg', 'ov'],
  },
  {
    caption: (
      <>
        لایهٔ قابل نوشتن: یک <Ltr>upperdir</Ltr> نازک روی لایه‌ها می‌آید و{' '}
        <Ltr>merged</Ltr> را می‌سازد. اولین نوشتن روی فایلی که در لایهٔ پایین
        است، کل فایل را به <Ltr>upperdir</Ltr> کپی می‌کند (
        <Ltr>Copy-on-Write</Ltr>)؛ به همین دلیل نوشتن‌های سنگین روی فایل‌های
        بزرگ می‌تواند کند باشد.
      </>
    ),
    done: ['pid', 'net', 'host', 'mem', 'fs'],
    changed: 'fs',
    prims: ['ns', 'cg', 'ov'],
  },
  {
    caption: (
      <>
        قاعدهٔ کلی: کانتینر چیزی جز یک فرایند معمولی نیست که با{' '}
        <Ltr>namespace</Ltr>ها جدا شده، با <Ltr>cgroup</Ltr> محدود شده و
        فایل‌سیستمش از لایه‌های ایمیج ساخته شده است. میزبان همچنان آن را یک{' '}
        <Ltr>PID</Ltr> معمولی می‌بیند؛ هیچ ماشین مجازی‌ای در کار نیست.
      </>
    ),
    done: ['pid', 'net', 'host', 'mem', 'fs'],
    prims: ['ns', 'cg', 'ov'],
  },
]

const PANEL_A = { x: 20, y: 40, w: 300, h: 250 }
const PANEL_B = { x: 400, y: 40, w: 300, h: 250 }
const ROW_CENTERS = [92, 134, 176, 218, 260]

interface RowDef {
  key: Feature
  label: string
  host: string
  container: string
}

const ROWS: RowDef[] = [
  { key: 'pid', label: 'pids', host: '1..400', container: 'just self -> pid 1' },
  { key: 'net', label: 'net', host: 'eth0 172.17.0.1', container: 'eth0 172.17.0.2' },
  { key: 'host', label: 'host', host: 'host', container: 'container-1' },
  { key: 'mem', label: 'mem', host: '16 GiB', container: 'max 256 MiB' },
  { key: 'fs', label: 'fs', host: '/', container: 'merged (ro + rw)' },
]

const PILLS: Array<{ id: Prim; x: number; w: number; label: string; sub: string }> = [
  { id: 'ns', x: 20, w: 220, label: 'namespaces', sub: 'pid . net . uts . mnt . user' },
  { id: 'cg', x: 250, w: 220, label: 'cgroups', sub: 'memory . cpu . pids' },
  { id: 'ov', x: 480, w: 220, label: 'overlayfs', sub: 'lowerdir . upperdir' },
]

const PILL_Y = 312
const PILL_H = 58

function valueClass(mark: Mark): string {
  if (mark === 'active') return 'fill-primary-900 dark:fill-primary-100'
  if (mark === 'ok') return 'fill-emerald-800 dark:fill-emerald-100'
  if (mark === 'warn') return 'fill-amber-800 dark:fill-amber-200'
  if (mark === 'muted') return 'fill-slate-400 dark:fill-slate-500'
  return 'fill-slate-700 dark:fill-slate-300'
}

export function LinuxPrimitivesExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const primActive = (id: Prim): boolean => step.prims.includes(id)

  const containerValue = (row: RowDef): string => {
    if (row.key === 'fs') {
      return step.done.includes('fs') ? row.container : row.host
    }
    if (row.key === 'mem') {
      return step.done.includes('mem') ? row.container : row.host
    }
    return step.done.includes(row.key) ? row.container : row.host
  }

  const containerMark = (row: RowDef): Mark => {
    if (step.warn === row.key) return 'warn'
    if (step.changed === row.key) return 'active'
    if (step.done.includes(row.key)) return 'ok'
    return 'muted'
  }

  return (
    <ExplainerFrame
      title="هستهٔ لینوکس چطور از یک فرایند ساده یک کانتینر می‌سازد؟"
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
          unshare --pid --fork --mount-proc · host pid 4242 · --memory 256m ·
          --cpus 1.5 · --pids-limit 256 · driver overlay2
        </span>
      }
      figureLabel="مقایسهٔ نمای میزبان و کانتینر و نقش namespaceها، cgroup و overlayfs در ساخت کانتینر"
      viewBox="0 0 720 460"
      minWidth={640}
      footnote="برای خوانایی فقط یک فرایند و چند ویژگی نشان داده شده؛ اما لایه‌بندی namespaceها، cgroup و overlayfs همان است که هستهٔ لینوکس هنگام ساخت کانتینر اجرا می‌کند."
    >
      <line
        x1={360}
        y1={48}
        x2={360}
        y2={282}
        strokeDasharray="6 4"
        strokeWidth={primActive('ns') ? 2.5 : 1.2}
        className={
          primActive('ns')
            ? 'stroke-primary-500 dark:stroke-primary-400'
            : 'stroke-slate-300 dark:stroke-slate-700'
        }
      />

      {[PANEL_A, PANEL_B].map((panel, panelIndex) => (
        <g key={panelIndex === 0 ? 'host' : 'container'}>
          <rect
            x={panel.x}
            y={panel.y}
            width={panel.w}
            height={panel.h}
            rx={12}
            strokeWidth={1.4}
            className={boxClass('idle')}
          />
          <text
            x={panel.x + 12}
            y={panel.y + 26}
            fontSize={13}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            {panelIndex === 0 ? 'host' : 'container'}
          </text>
        </g>
      ))}

      {ROWS.map((row, rowIndex) => {
        const y = ROW_CENTERS[rowIndex]
        const hostMark: Mark = 'idle'
        const contMark = containerMark(row)
        return (
          <g key={row.key}>
            <rect
              x={PANEL_A.x + 10}
              y={y - 16}
              width={PANEL_A.w - 20}
              height={32}
              rx={6}
              strokeWidth={1}
              className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
            />
            <text
              x={PANEL_A.x + 22}
              y={y + 4}
              fontSize={10}
              className="fill-slate-400 font-mono dark:fill-slate-500"
            >
              {row.label}
            </text>
            <text
              x={PANEL_A.x + PANEL_A.w - 20}
              y={y + 4}
              textAnchor="end"
              fontSize={11}
              className={`font-mono ${valueClass(hostMark)}`}
            >
              {row.host}
            </text>

            <rect
              x={PANEL_B.x + 10}
              y={y - 16}
              width={PANEL_B.w - 20}
              height={32}
              rx={6}
              strokeWidth={contMark === 'muted' ? 1 : 1.4}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                contMark,
              )}`}
            />
            <text
              x={PANEL_B.x + 22}
              y={y + 4}
              fontSize={10}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${
                contMark === 'muted'
                  ? 'fill-slate-400 dark:fill-slate-500'
                  : 'fill-slate-500 dark:fill-slate-400'
              }`}
            >
              {row.label}
            </text>
            <text
              x={PANEL_B.x + PANEL_B.w - 20}
              y={y + 4}
              textAnchor="end"
              fontSize={11}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${valueClass(
                contMark,
              )}`}
            >
              {containerValue(row)}
            </text>
          </g>
        )
      })}

      {PILLS.map((pill) => {
        const active = primActive(pill.id)
        return (
          <g key={pill.id}>
            <rect
              x={pill.x}
              y={PILL_Y}
              width={pill.w}
              height={PILL_H}
              rx={10}
              strokeWidth={active ? 1.6 : 1.2}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                active ? 'active' : 'idle',
              )}`}
            />
            <text
              x={pill.x + pill.w / 2}
              y={PILL_Y + 26}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${
                active
                  ? 'fill-primary-900 dark:fill-primary-100'
                  : 'fill-slate-600 dark:fill-slate-300'
              }`}
            >
              {pill.label}
            </text>
            <text
              x={pill.x + pill.w / 2}
              y={PILL_Y + 44}
              textAnchor="middle"
              fontSize={9.5}
              className="fill-slate-500 font-mono dark:fill-slate-400"
            >
              {pill.sub}
            </text>
          </g>
        )
      })}

      <g>
        <rect
          x={20}
          y={390}
          width={680}
          height={58}
          rx={10}
          strokeWidth={1.2}
          className={boxClass('idle')}
        />
        <text
          x={36}
          y={424}
          fontSize={12}
          fontWeight={700}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          Linux kernel
        </text>
        <rect
          x={250}
          y={404}
          width={430}
          height={30}
          rx={6}
          strokeWidth={1.2}
          className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
            step.prims.includes('ns') ? 'ok' : 'muted',
          )}`}
        />
        <text
          x={465}
          y={424}
          textAnchor="middle"
          fontSize={11}
          className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${
            step.prims.includes('ns')
              ? 'fill-emerald-800 dark:fill-emerald-100'
              : 'fill-slate-500 dark:fill-slate-400'
          }`}
        >
          ps aux | grep sleep -&gt; pid 4242
        </text>
      </g>
    </ExplainerFrame>
  )
}
