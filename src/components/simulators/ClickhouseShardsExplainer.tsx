import { useState } from 'react'
import type { ReactNode } from 'react'
import { Ltr } from '../ui/Ltr'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'

interface ShardsSnapshot {
  caption: ReactNode
  shards: number
  replicas: number
  highlight: 'all' | 'newCol' | 'none'
  newCol?: number
  bottomLines: [string, string]
  bottomMark: Mark
}

const TOTAL_DATA = 12

const SNAPSHOTS: ShardsSnapshot[] = [
  {
    caption: (
      <>
        <Ltr>12 TB</Ltr> داده‌ی فشرده داریم و فعلاً یک شارد با دو{' '}
        <Ltr>Replica</Ltr> داریم: دو ماشین که هر کدام کل <Ltr>12 TB</Ltr> را
        به‌صورت یک کپی کامل نگه می‌دارند. پس مصرف کل دیسک{' '}
        <Ltr>2 × 12 = 24 TB</Ltr> است.
      </>
    ),
    shards: 1,
    replicas: 2,
    highlight: 'all',
    bottomLines: [
      'per machine = 12 TB / 1 shard = 12 TB',
      'total stored = 2 machines × 12 TB = 24 TB',
    ],
    bottomMark: 'idle',
  },
  {
    caption: (
      <>
        یک <Ltr>Replica</Ltr> سوم اضافه می‌کنیم: حالا <Ltr>1 × 3</Ltr> یعنی سه
        ماشین داریم. هر ماشین همچنان <Ltr>12 TB</Ltr> کامل دارد و مصرف کل به{' '}
        <Ltr>3 × 12 = 36 TB</Ltr> می‌رسد؛ افزودن <Ltr>Replica</Ltr> داده را بین
        ماشین‌ها تقسیم نمی‌کند و فقط یک کپی دیگر می‌سازد.
      </>
    ),
    shards: 1,
    replicas: 3,
    highlight: 'newCol',
    newCol: 2,
    bottomLines: [
      'per machine = 12 TB / 1 shard = 12 TB (unchanged)',
      'total stored = 3 machines × 12 TB = 36 TB',
    ],
    bottomMark: 'warn',
  },
  {
    caption: (
      <>
        به جای کپی بیشتر، داده را شارد می‌کنیم: <Ltr>2</Ltr> شارد × <Ltr>2</Ltr>{' '}
        <Ltr>Replica</Ltr> یعنی چهار ماشین. سهم هر شارد{' '}
        <Ltr>12 ÷ 2 = 6 TB</Ltr> است و هر ماشین فقط <Ltr>6 TB</Ltr> دارد؛ مصرف
        کل <Ltr>4 × 6 = 24 TB</Ltr> می‌شود.
      </>
    ),
    shards: 2,
    replicas: 2,
    highlight: 'all',
    bottomLines: [
      'per machine = 12 TB / 2 shards = 6 TB',
      'total stored = 4 machines × 6 TB = 24 TB',
    ],
    bottomMark: 'ok',
  },
  {
    caption: (
      <>
        روی همین دو شارد، <Ltr>Replica</Ltr> سوم را اضافه می‌کنیم:{' '}
        <Ltr>2 × 3 = 6</Ltr> ماشین. حجم هر ماشین همان <Ltr>6 TB</Ltr> می‌ماند و
        مصرف کل <Ltr>6 × 6 = 36 TB</Ltr> می‌شود.
      </>
    ),
    shards: 2,
    replicas: 3,
    highlight: 'newCol',
    newCol: 2,
    bottomLines: [
      'per machine = 12 TB / 2 shards = 6 TB (unchanged)',
      'total stored = 6 machines × 6 TB = 36 TB',
    ],
    bottomMark: 'warn',
  },
  {
    caption: (
      <>
        یک شارد دیگر اضافه می‌کنیم: <Ltr>3</Ltr> شارد × <Ltr>2</Ltr>{' '}
        <Ltr>Replica</Ltr> یعنی شش ماشین. سهم هر شارد <Ltr>12 ÷ 3 = 4 TB</Ltr>{' '}
        است، پس هر ماشین <Ltr>4 TB</Ltr> دارد و مصرف کل{' '}
        <Ltr>6 × 4 = 24 TB</Ltr> می‌شود.
      </>
    ),
    shards: 3,
    replicas: 2,
    highlight: 'all',
    bottomLines: [
      'per machine = 12 TB / 3 shards = 4 TB',
      'total stored = 6 machines × 4 TB = 24 TB',
    ],
    bottomMark: 'ok',
  },
  {
    caption: (
      <>
        افزودن شارد تازه، <Ltr>12 TB</Ltr> داده‌ی موجود را خودبه‌خود نصف نمی‌کند؛
        داده‌ی قدیمی باید با یک برنامه‌ی <Ltr>reshard</Ltr> و توزیع مجدد جابه‌جا
        شود. اگر گلوگاه فقط تعداد خواننده‌هاست و داده در یک شارد جا می‌شود، پخش
        خواندن بین <Ltr>Replica</Ltr>ها ممکن است ساده‌تر باشد.
      </>
    ),
    shards: 3,
    replicas: 2,
    highlight: 'none',
    bottomLines: [
      'adding a shard does not split existing 12 TB automatically',
      'existing data needs a resharding / distribution plan',
    ],
    bottomMark: 'warn',
  },
  {
    caption: (
      <>
        قاعده کلی: <Ltr>Replica</Ltr> کپی داده برای تحمل خرابی و مقیاس خواندن است
        و <Ltr>Shard</Ltr> تقسیم خود داده برای ظرفیت و مقیاس نوشتن. تعداد کپی
        حجم هر ماشین را کم نمی‌کند و افزودن شارد بدون برنامه‌ی توزیع، داده‌ی
        قدیمی را جابه‌جا نمی‌کند.
      </>
    ),
    shards: 3,
    replicas: 2,
    highlight: 'none',
    bottomLines: [
      'replicas = copies: HA + read scale',
      'shards = partitions of data: capacity + write scale',
    ],
    bottomMark: 'ok',
  },
]

export function ClickhouseShardsExplainer() {
  const [step, setStep] = useState(0)
  const s = SNAPSHOTS[step]
  const perMachine = TOTAL_DATA / s.shards
  const totalStored = TOTAL_DATA * s.replicas
  const machines = s.shards * s.replicas

  return (
    <ExplainerFrame
      title="کپی تازه یا شارد تازه کدام حجم هر ماشین را کم می‌کند؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={s.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="ماتریس شاردها و Replicaها با حجم داده هر ماشین و مصرف کل دیسک برای ۱۲ ترابایت داده"
      viewBox="0 0 680 380"
      minWidth={620}
      context={<span>logical data: 12 TB compressed · rows: shards · columns: replicas</span>}
      footnote="حجم‌ها فرض می‌کنند داده کاملاً یکنواخت بین شاردها تقسیم شده است؛ هر خانه یک ماشین است."
    >
      <text
        x={30}
        y={28}
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        {s.shards} shards × {s.replicas} replicas = {machines} machines
      </text>
      <text
        x={650}
        y={28}
        textAnchor="end"
        fontSize={10}
        className="fill-slate-500 font-mono dark:fill-slate-400"
      >
        12 TB logical
      </text>

      {Array.from({ length: s.replicas }, (_, col) => (
        <text
          key={`col-${col}`}
          x={120 + col * 122 + 56}
          y={78}
          textAnchor="middle"
          fontSize={10}
          className="fill-slate-500 dark:fill-slate-400"
        >
          Replica {col + 1}
        </text>
      ))}

      {Array.from({ length: s.shards }, (_, row) => {
        const rowY = 92 + row * 66
        return (
          <g key={`row-${row}`}>
            <text
              x={24}
              y={rowY + 32}
              fontSize={11}
              fontWeight={700}
              className="fill-slate-700 dark:fill-slate-200"
            >
              Shard {row + 1}
            </text>
            {Array.from({ length: s.replicas }, (_, col) => {
              const x = 120 + col * 122
              const highlighted =
                s.highlight === 'all' || (s.highlight === 'newCol' && s.newCol === col)
              return (
                <g key={`tile-${row}-${col}`}>
                  <rect
                    x={x}
                    y={rowY}
                    width={112}
                    height={56}
                    rx={8}
                    strokeWidth={highlighted ? 2 : 1.2}
                    className={`${boxClass(
                      highlighted ? 'active' : 'idle',
                    )} transition-colors duration-300 motion-reduce:transition-none`}
                  />
                  <text
                    x={x + 56}
                    y={rowY + 19}
                    textAnchor="middle"
                    fontSize={9}
                    className="fill-slate-500 font-mono dark:fill-slate-400"
                  >
                    S{row + 1} · R{col + 1}
                  </text>
                  <text
                    x={x + 56}
                    y={rowY + 40}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={700}
                    className="fill-slate-900 font-mono dark:fill-slate-100"
                  >
                    {perMachine} TB
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}

      <rect
        x={498}
        y={92}
        width={162}
        height={188}
        rx={10}
        strokeWidth={1.5}
        className={boxClass('idle')}
      />
      <text
        x={579}
        y={118}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        machines: {machines}
      </text>
      <text
        x={579}
        y={135}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-400 font-mono dark:fill-slate-500"
      >
        {s.shards} shards × {s.replicas} replicas
      </text>
      <text
        x={579}
        y={170}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        per machine
      </text>
      <text
        x={579}
        y={191}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        className="fill-slate-900 font-mono dark:fill-slate-100"
      >
        {perMachine} TB
      </text>
      <text
        x={579}
        y={222}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        total stored
      </text>
      <text
        x={579}
        y={243}
        textAnchor="middle"
        fontSize={15}
        fontWeight={700}
        className={
          s.bottomMark === 'warn'
            ? 'fill-amber-700 font-mono dark:fill-amber-300'
            : 'fill-slate-900 font-mono dark:fill-slate-100'
        }
      >
        {totalStored} TB
      </text>
      <text
        x={579}
        y={266}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-400 font-mono dark:fill-slate-500"
      >
        {s.replicas} copies of 12 TB
      </text>

      <rect
        x={40}
        y={304}
        width={620}
        height={50}
        rx={10}
        strokeWidth={1.5}
        className={`${boxClass(s.bottomMark)} transition-colors duration-300 motion-reduce:transition-none`}
      />
      <text
        x={350}
        y={325}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-800 font-mono dark:fill-slate-100"
      >
        {s.bottomLines[0]}
      </text>
      <text
        x={350}
        y={342}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        {s.bottomLines[1]}
      </text>
    </ExplainerFrame>
  )
}
