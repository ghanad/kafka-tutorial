import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Feature = 'uts' | 'pid' | 'net' | 'mnt' | 'user'

interface Snapshot {
  caption: ReactNode
  created: Feature[]
  changed?: Feature
  entered?: boolean
}

const STEPS: Snapshot[] = [
  {
    caption: (
      <>
        نقطهٔ شروع یک فرایند معمولی است: <Ltr>sleep 1000</Ltr> با{' '}
        <Ltr>PID 4242</Ltr> روی میزبان اجرا می‌شود. هنوز هیچ namespaceی ساخته
        نشده، پس فرایند همان چیزی را می‌بیند که میزبان می‌بیند: نام میزبان{' '}
        <Ltr>server-01</Ltr>، آدرس <Ltr>192.168.1.10</Ltr>، ریشهٔ فایل‌سیستم
        میزبان و <Ltr>uid 1000</Ltr>. دو ستون نمودار عمداً یکسان‌اند.
      </>
    ),
    created: [],
  },
  {
    caption: (
      <>
        <Ltr>UTS namespace</Ltr> نام میزبان را جدا می‌کند. داخل آن{' '}
        <Ltr>hostname</Ltr> را به <Ltr>lab-uts</Ltr> تغییر می‌دهیم؛ میزبان
        همچنان <Ltr>server-01</Ltr> است. این تغییر فقط دید همان فرایند را عوض
        می‌کند و هیچ فایل یا تنظیم سیستمی روی میزبان تغییر نمی‌کند.
      </>
    ),
    created: ['uts'],
    changed: 'uts',
  },
  {
    caption: (
      <>
        <Ltr>PID namespace</Ltr> شماره‌گذاری فرایندها را از نو شروع می‌کند.
        فرایند داخل namespace خودش را <Ltr>PID 1</Ltr> می‌بیند، در حالی که
        میزبان همان فرایند را با <Ltr>PID 4242</Ltr> می‌شناسد. توجه کنید که
        فقط فرزندانِ بعد از <Ltr>unshare --fork</Ltr> وارد namespace جدید
        می‌شوند؛ خود فرایند والد در namespace قبلی می‌ماند.
      </>
    ),
    created: ['uts', 'pid'],
    changed: 'pid',
  },
  {
    caption: (
      <>
        <Ltr>Network namespace</Ltr> یک پشتهٔ شبکهٔ کامل جدا می‌سازد. داخل آن
        فقط <Ltr>lo</Ltr> با <Ltr>127.0.0.1</Ltr> وجود دارد و کارت{' '}
        <Ltr>eth0</Ltr> میزبان دیده نمی‌شود؛ آدرس‌ها، جدول مسیریابی و پورت‌های
        باز هم مستقل‌اند. برای اتصال این namespace به دنیای بیرون باید یک جفت{' '}
        <Ltr>veth</Ltr> بسازید.
      </>
    ),
    created: ['uts', 'pid', 'net'],
    changed: 'net',
  },
  {
    caption: (
      <>
        <Ltr>Mount namespace</Ltr> جدول mountها را جدا می‌کند. یک{' '}
        <Ltr>bind mount</Ltr> از <Ltr>/tmp/lab/a</Ltr> روی{' '}
        <Ltr>/tmp/lab/b</Ltr> فقط داخل namespace دیده می‌شود؛ میزبان همان مسیر
        را خالی می‌بیند. ریشهٔ فایل‌سیستم هم می‌تواند با{' '}
        <Ltr>pivot_root</Ltr> عوض شود، بدون اینکه ریشهٔ میزبان تغییر کند.
      </>
    ),
    created: ['uts', 'pid', 'net', 'mnt'],
    changed: 'mnt',
  },
  {
    caption: (
      <>
        <Ltr>User namespace</Ltr> شناسه‌ها را نگاشت می‌کند. با{' '}
        <Ltr>--map-root-user</Ltr> فرایند داخل namespace خودش را{' '}
        <Ltr>uid 0</Ltr> می‌بیند، اما میزبان همچنان <Ltr>uid 1000</Ltr> را
        می‌بیند. این همان پایهٔ کانتینرهای <Ltr>rootless</Ltr> است: root
        ظاهری، بدون دسترسی واقعی root روی میزبان.
      </>
    ),
    created: ['uts', 'pid', 'net', 'mnt', 'user'],
    changed: 'user',
  },
  {
    caption: (
      <>
        حالا همهٔ این‌ها با هم یک نمای ایزوله می‌سازند. با{' '}
        <Ltr>ls -l /proc/4242/ns</Ltr> می‌بینید هر نوع namespace یک{' '}
        <Ltr>inode</Ltr> جدا دارد؛ مثلاً <Ltr>net:[4026532504]</Ltr>. اما همهٔ
        فرایندها همچنان روی یک هستهٔ مشترک اجرا می‌شوند و namespace فقط دید را
        عوض کرده است.
      </>
    ),
    created: ['uts', 'pid', 'net', 'mnt', 'user'],
  },
  {
    caption: (
      <>
        <Ltr>nsenter -t 4242 -a</Ltr> یک شل جدید را وارد همان namespaceهای
        فرایند موجود می‌کند. شل تازه همان <Ltr>lab-uts</Ltr>، همان{' '}
        <Ltr>PID 1</Ltr> و همان شبکهٔ ایزوله را می‌بیند. نکتهٔ مهم: این دستور
        namespace جدیدی نمی‌سازد؛ فقط وارد namespaceهایی می‌شود که از قبل
        وجود دارند.
      </>
    ),
    created: ['uts', 'pid', 'net', 'mnt', 'user'],
    entered: true,
  },
  {
    caption: (
      <>
        دو فرایند وقتی عضو یک namespace هستند که <Ltr>inode</Ltr> یکسانی داشته
        باشند. <Ltr>readlink /proc/4242/ns/net</Ltr> و{' '}
        <Ltr>readlink /proc/1/ns/net</Ltr> مقادیر متفاوتی برمی‌گردانند، پس این
        دو در یک شبکه نیستند. قاعدهٔ کلی: namespace مرزِ دید است، نه مرزِ منابع؛
        برای سقف حافظه و <Ltr>CPU</Ltr> به <Ltr>cgroup</Ltr> نیاز دارید.
      </>
    ),
    created: ['uts', 'pid', 'net', 'mnt', 'user'],
  },
]

const PANEL_A = { x: 20, y: 40, w: 300, h: 250 }
const PANEL_B = { x: 400, y: 40, w: 300, h: 250 }
const ROW_CENTERS = [92, 134, 176, 218, 260]

interface RowDef {
  key: Feature
  label: string
  host: string
  isolated: string
}

const ROWS: RowDef[] = [
  { key: 'uts', label: 'hostname', host: 'server-01', isolated: 'lab-uts' },
  { key: 'pid', label: 'pid', host: '4242', isolated: '1' },
  {
    key: 'net',
    label: 'net',
    host: 'eth0 192.168.1.10',
    isolated: 'lo 127.0.0.1',
  },
  {
    key: 'mnt',
    label: 'mnt',
    host: '/tmp/lab/b: -',
    isolated: '/tmp/lab/b: file',
  },
  { key: 'user', label: 'uid', host: 'uid 1000', isolated: 'uid 0' },
]

const PILLS: Array<{ id: Feature; label: string; sub: string }> = [
  { id: 'uts', label: 'uts', sub: 'hostname' },
  { id: 'pid', label: 'pid', sub: 'process ids' },
  { id: 'net', label: 'net', sub: 'interfaces' },
  { id: 'mnt', label: 'mnt', sub: 'mounts' },
  { id: 'user', label: 'user', sub: 'uid map' },
]

const PILL_Y = 312
const PILL_H = 58
const PILL_W = 128
const PILL_GAP = 12

function valueClass(mark: Mark): string {
  if (mark === 'active') return 'fill-primary-900 dark:fill-primary-100'
  if (mark === 'ok') return 'fill-emerald-800 dark:fill-emerald-100'
  if (mark === 'muted') return 'fill-slate-400 dark:fill-slate-500'
  return 'fill-slate-700 dark:fill-slate-300'
}

export function NamespaceExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const step = STEPS[stepIndex]

  const isolatedValue = (row: RowDef): string =>
    step.created.includes(row.key) ? row.isolated : row.host

  const isolatedMark = (row: RowDef): Mark => {
    if (step.changed === row.key) return 'active'
    if (step.created.includes(row.key)) return 'ok'
    return 'muted'
  }

  return (
    <ExplainerFrame
      title="Namespace چه چیزی را از دید یک فرایند پنهان می‌کند؟"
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
          unshare --uts --pid --fork --mount-proc --net --mount --user
          --map-root-user · host pid 4242 · uid 1000
        </span>
      }
      figureLabel="مقایسهٔ نمای میزبان و نمای فرایند داخل namespace برای نام میزبان، PID، شبکه، mount و شناسهٔ کاربر"
      viewBox="0 0 720 460"
      minWidth={640}
      footnote="برای خوانایی، هر گام یک نوع namespace را جدا نشان می‌دهد؛ در عمل می‌توانید همه را با یک دستور unshare بسازید. مقادیر کوچک‌سازی شده‌اند، اما رفتار هسته همان است که اینجا می‌بینید."
    >
      <line
        x1={360}
        y1={48}
        x2={360}
        y2={282}
        strokeDasharray="6 4"
        strokeWidth={step.created.length > 0 ? 2.5 : 1.2}
        className={
          step.created.length > 0
            ? 'stroke-primary-500 dark:stroke-primary-400'
            : 'stroke-slate-300 dark:stroke-slate-700'
        }
      />

      {[PANEL_A, PANEL_B].map((panel, panelIndex) => (
        <g key={panelIndex === 0 ? 'host' : 'isolated'}>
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
            {panelIndex === 0 ? 'host view' : 'process view'}
          </text>
          {panelIndex === 1 && step.entered ? (
            <text
              x={panel.x + panel.w - 12}
              y={panel.y + 26}
              textAnchor="end"
              fontSize={10}
              className="fill-primary-600 font-mono dark:fill-primary-300"
            >
              entered via nsenter
            </text>
          ) : null}
        </g>
      ))}

      {ROWS.map((row, rowIndex) => {
        const y = ROW_CENTERS[rowIndex]
        const mark = isolatedMark(row)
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
              className={`font-mono ${valueClass('idle')}`}
            >
              {row.host}
            </text>

            <rect
              x={PANEL_B.x + 10}
              y={y - 16}
              width={PANEL_B.w - 20}
              height={32}
              rx={6}
              strokeWidth={mark === 'muted' ? 1 : 1.4}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                mark,
              )}`}
            />
            <text
              x={PANEL_B.x + 22}
              y={y + 4}
              fontSize={10}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${
                mark === 'muted'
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
                mark,
              )}`}
            >
              {isolatedValue(row)}
            </text>
          </g>
        )
      })}

      {PILLS.map((pill, pillIndex) => {
        const created = step.created.includes(pill.id)
        const active = created && step.changed === pill.id
        const x = 20 + pillIndex * (PILL_W + PILL_GAP)
        return (
          <g key={pill.id}>
            <rect
              x={x}
              y={PILL_Y}
              width={PILL_W}
              height={PILL_H}
              rx={10}
              strokeWidth={active ? 1.8 : 1.2}
              className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                active ? 'active' : created ? 'ok' : 'idle',
              )}`}
            />
            <text
              x={x + PILL_W / 2}
              y={PILL_Y + 26}
              textAnchor="middle"
              fontSize={12}
              fontWeight={700}
              className={`font-mono transition-colors duration-500 motion-reduce:transition-none ${
                active
                  ? 'fill-primary-900 dark:fill-primary-100'
                  : created
                    ? 'fill-emerald-800 dark:fill-emerald-100'
                    : 'fill-slate-600 dark:fill-slate-300'
              }`}
            >
              {pill.label}
            </text>
            <text
              x={x + PILL_W / 2}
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
          Linux kernel (shared)
        </text>
        <text
          x={684}
          y={424}
          textAnchor="end"
          fontSize={10}
          className="fill-slate-500 font-mono dark:fill-slate-400"
        >
          one kernel · namespaces only change visibility
        </text>
      </g>
    </ExplainerFrame>
  )
}
