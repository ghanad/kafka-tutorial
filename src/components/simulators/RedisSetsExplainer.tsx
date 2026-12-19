import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2 | 3

interface Snapshot {
  stage: Stage
  command: string
  output: string
  outputMark: Mark
  redis: number[]
  python: number[]
  redisMarks?: Record<number, Mark>
  pythonMarks?: Record<number, Mark>
  resultSet?: number[]
  resultLabel?: string
  caption: ReactNode
}

const ALL_MEMBERS = [101, 102, 103, 104]

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    command: 'SADD course:redis 101 102 103',
    output: '(integer) 3',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [],
    redisMarks: { 101: 'active', 102: 'active', 103: 'active' },
    caption: (
      <>
        <Ltr>SADD course:redis 101 102 103</Ltr> سه شناسه تازه را به مجموعه اضافه
        کرد و چون کلید وجود نداشت، آن را ساخت. خروجی <Ltr>3</Ltr> است، یعنی هر
        سه عضو واقعاً اضافه شدند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SADD course:redis 102',
    output: '(integer) 0',
    outputMark: 'warn',
    redis: [101, 102, 103],
    python: [],
    redisMarks: { 102: 'active' },
    caption: (
      <>
        شناسه ۱۰۲ از قبل عضو مجموعه بود. <Ltr>Redis</Ltr> چیزی اضافه نکرد و
        <Ltr>0</Ltr> برگرداند. همین رفتار یعنی برای جلوگیری از ثبت تکراری،
        نیازی به بررسی جداگانه پیش از <Ltr>SADD</Ltr> نیست.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SADD course:redis 102 104',
    output: '(integer) 1',
    outputMark: 'ok',
    redis: [101, 102, 103, 104],
    python: [],
    redisMarks: { 102: 'warn', 104: 'active' },
    caption: (
      <>
        در این فراخوانی، ۱۰۲ تکراری بود و نادیده گرفته شد؛ فقط ۱۰۴ اضافه شد.
        خروجی <Ltr>1</Ltr> است، نه تعداد کل اعضا. حالا مجموعه چهار عضو یکتا دارد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SISMEMBER course:redis 102',
    output: '(integer) 1',
    outputMark: 'ok',
    redis: [101, 102, 103, 104],
    python: [],
    redisMarks: { 102: 'active' },
    caption: (
      <>
        <Ltr>1</Ltr> یعنی شناسه ۱۰۲ عضو مجموعه است. این بررسی به‌طور میانگین
        <Ltr>O(1)</Ltr> است و با بزرگ شدن مجموعه به نسبت تعداد اعضا کند نمی‌شود؛
        به همین دلیل برای دکمه «ثبت‌نام» یا «ادامه یادگیری» مناسب است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SISMEMBER course:redis 999',
    output: '(integer) 0',
    outputMark: 'warn',
    redis: [101, 102, 103, 104],
    python: [],
    caption: (
      <>
        شناسه ۹۹۹ در مجموعه نیست و پاسخ <Ltr>0</Ltr> است. توجه کنید که برای این
        پرسش، تمام اعضا با <Ltr>SMEMBERS</Ltr> خوانده نشدند؛ فقط یک جست‌وجوی
        مستقیم انجام شد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SCARD course:redis',
    output: '(integer) 4',
    outputMark: 'ok',
    redis: [101, 102, 103, 104],
    python: [],
    caption: (
      <>
        <Ltr>SCARD</Ltr> تعداد اعضای یکتا را در <Ltr>O(1)</Ltr> برمی‌گرداند.
        چون <Ltr>Set</Ltr> عضو تکراری ندارد، این عدد همان تعداد شناسه‌های یکتای
        ثبت‌نام‌شده است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SREM course:redis 104',
    output: '(integer) 1',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [],
    caption: (
      <>
        کاربر ۱۰۴ از دوره انصراف داد و <Ltr>SREM course:redis 104</Ltr> او را
        حذف کرد. اگر همین دستور دوباره اجرا شود، خروجی <Ltr>0</Ltr> است؛ چون
        عضوی برای حذف وجود ندارد. اگر آخرین عضو مجموعه حذف شود، <Ltr>Redis</Ltr> خود
        کلید را پاک می‌کند.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SADD course:python 102 103 104',
    output: '(integer) 3',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    pythonMarks: { 102: 'active', 103: 'active', 104: 'active' },
    caption: (
      <>
        مجموعه دوره <Ltr>Python</Ltr> هم ساخته شد. حالا ۱۰۲ و ۱۰۳ در هر دو دوره
        هستند؛ ۱۰۱ فقط در <Ltr>Redis</Ltr> و ۱۰۴ فقط در <Ltr>Python</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SINTER course:redis course:python',
    output: '{102, 103}',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    redisMarks: { 102: 'active', 103: 'active' },
    pythonMarks: { 102: 'active', 103: 'active' },
    resultSet: [102, 103],
    resultLabel: 'SINTER result',
    caption: (
      <>
        اشتراک فقط اعضای مشترک را برمی‌گرداند: ۱۰۲ و ۱۰۳. ۱۰۱ در
        <Ltr>Python</Ltr> نیست و ۱۰۴ در <Ltr>Redis</Ltr> نیست، پس هیچ‌کدام در
        نتیجه نمی‌آیند. اشتراک معادل شرط منطقی <Ltr>AND</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SUNION course:redis course:python',
    output: '{101, 102, 103, 104}',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    redisMarks: { 101: 'active', 102: 'active', 103: 'active' },
    pythonMarks: { 102: 'active', 103: 'active', 104: 'active' },
    resultSet: [101, 102, 103, 104],
    resultLabel: 'SUNION result',
    caption: (
      <>
        اجتماع همه اعضای متمایز را برمی‌گرداند: چهار عضو، نه شش عضو. ۱۰۲ و ۱۰۳
        با اینکه در هر دو مجموعه هستند، فقط یک بار در نتیجه ظاهر می‌شوند. اجتماع
        معادل شرط منطقی <Ltr>OR</Ltr> است.
      </>
    ),
  },
  {
    stage: 3,
    command: 'SDIFF course:redis course:python',
    output: '{101}',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    redisMarks: { 101: 'active', 102: 'bad', 103: 'bad' },
    resultSet: [101],
    resultLabel: 'SDIFF result',
    caption: (
      <>
        تفاضل، اعضای مجموعه اول را که در مجموعه‌های بعدی نیستند برمی‌گرداند.
        ۱۰۲ و ۱۰۳ چون در <Ltr>Python</Ltr> هم هستند کنار گذاشته می‌شوند و فقط
        ۱۰۱ می‌ماند.
      </>
    ),
  },
  {
    stage: 3,
    command: 'SDIFF course:python course:redis',
    output: '{104}',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    pythonMarks: { 104: 'active', 102: 'bad', 103: 'bad' },
    resultSet: [104],
    resultLabel: 'SDIFF result',
    caption: (
      <>
        با عوض کردن ترتیب مجموعه‌ها، نتیجه هم عوض می‌شود: این بار ۱۰۴ تنها عضوی
        است که در <Ltr>Python</Ltr> هست و در <Ltr>Redis</Ltr> نیست. برخلاف
        اشتراک و اجتماع، تفاضل جابه‌جایی‌پذیر نیست.
      </>
    ),
  },
  {
    stage: 3,
    command: 'SINTERSTORE workshop:eligible course:redis course:python',
    output: '(integer) 2',
    outputMark: 'ok',
    redis: [101, 102, 103],
    python: [102, 103, 104],
    redisMarks: { 102: 'active', 103: 'active' },
    pythonMarks: { 102: 'active', 103: 'active' },
    resultSet: [102, 103],
    resultLabel: 'workshop:eligible',
    caption: (
      <>
        <Ltr>SINTERSTORE</Ltr> نتیجه اشتراک را در کلید <Ltr>workshop:eligible</Ltr>{' '}
        ذخیره کرد و تعداد اعضای آن، یعنی ۲، را برگرداند. این مجموعه به‌صورت
        خودکار به‌روز نمی‌شود؛ اگر عضویت‌ها تغییر کنند باید دستور دوباره اجرا
        شود.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 2)
const STAGE_THREE_START = SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 3)

const MEMBER_X = [176, 264, 352, 440]
const CHIP_W = 76
const CHIP_H = 40
const REDIS_Y = 84
const PYTHON_Y = 152
const RESULT_Y = 244

function memberMark(present: boolean, override?: Mark): Mark {
  if (!present) return 'muted'
  return override ?? 'idle'
}

function MemberRow({
  y,
  label,
  members,
  marks,
}: {
  y: number
  label: string
  members: number[]
  marks?: Record<number, Mark>
}) {
  return (
    <g>
      <text
        x={20}
        y={y + CHIP_H / 2 + 4}
        className="fill-slate-600 font-mono text-xs font-bold dark:fill-slate-300"
      >
        {label}
      </text>
      <text
        x={544}
        y={y + CHIP_H / 2 + 4}
        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
      >
        {`SCARD ${members.length}`}
      </text>
      {ALL_MEMBERS.map((id, index) => {
        const present = members.includes(id)
        const mark = memberMark(present, marks?.[id])
        return (
          <g key={id}>
            <rect
              x={MEMBER_X[index]}
              y={y}
              width={CHIP_W}
              height={CHIP_H}
              rx={9}
              strokeWidth={2}
              strokeDasharray={present ? undefined : '4 4'}
              className={boxClass(mark)}
            />
            <text
              x={MEMBER_X[index] + CHIP_W / 2}
              y={y + CHIP_H / 2 + 4}
              textAnchor="middle"
              className={`font-mono text-[12px] font-bold ${
                present
                  ? 'fill-slate-800 dark:fill-slate-100'
                  : 'fill-slate-400 dark:fill-slate-600'
              }`}
            >
              {id}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function RedisSetsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const hasResult = snapshot.resultSet !== undefined
  const resultMarks: Record<number, Mark> = {}
  for (const id of snapshot.resultSet ?? []) resultMarks[id] = 'ok'

  return (
    <ExplainerFrame
      title="چرا Set تکراری‌ها را نگه نمی‌دارد و اشتراک، اجتماع و تفاضل چطور محاسبه می‌شوند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={
        <span>
          keys: course:redis, course:python · members: 101, 102, 103, 104 ·
          SADD, SREM, SISMEMBER, SCARD, SMEMBERS, SINTER, SUNION, SDIFF,
          SINTERSTORE
        </span>
      }
      stages={[
        {
          label: '۱ · عضویت',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · اشتراک و اجتماع',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
        {
          label: '۳ · تفاضل و ذخیره',
          active: snapshot.stage === 3,
          onSelect: () => goTo(STAGE_THREE_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام عضویت در مجموعه‌های Redis و محاسبه اشتراک، اجتماع و تفاضل دو دوره"
      viewBox="0 0 720 360"
      minWidth={660}
      footnote="برای خوانایی فقط چهار شناسه و دو مجموعه نمایش داده شده است. ترتیب نمایش اعضا در Set تضمین‌شده نیست و صرفاً برای مقایسه ثابت نگه داشته شده است. خروجی دستورها همان رفتار واقعی Redis است."
    >
      <text
        x={360}
        y={26}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-sm font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      <g>
        <rect
          x={200}
          y={38}
          width={320}
          height={28}
          rx={14}
          strokeWidth={1.4}
          className={boxClass(snapshot.outputMark)}
        />
        <text
          x={360}
          y={56}
          textAnchor="middle"
          className="fill-slate-800 font-mono text-xs font-bold dark:fill-slate-100"
        >
          {snapshot.output}
        </text>
      </g>

      <MemberRow
        y={REDIS_Y}
        label="course:redis"
        members={snapshot.redis}
        marks={snapshot.redisMarks}
      />

      {snapshot.stage > 1 ? (
        <MemberRow
          y={PYTHON_Y}
          label="course:python"
          members={snapshot.python}
          marks={snapshot.pythonMarks}
        />
      ) : (
        <text
          x={360}
          y={218}
          textAnchor="middle"
          className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
        >
          unique members · order is not guaranteed
        </text>
      )}

      {hasResult ? (
        <>
          <line
            x1={360}
            y1={198}
            x2={360}
            y2={234}
            strokeDasharray="5 4"
            strokeWidth={2.4}
            className="stroke-primary-500 dark:stroke-primary-400"
          />
          <polygon
            points="360,238 354,226 366,226"
            className="fill-primary-500 dark:fill-primary-400"
          />
          <MemberRow
            y={RESULT_Y}
            label={snapshot.resultLabel ?? 'result'}
            members={snapshot.resultSet ?? []}
            marks={resultMarks}
          />
        </>
      ) : null}

      <text
        x={360}
        y={338}
        textAnchor="middle"
        className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
      >
        SADD returns the number of members actually added · SISMEMBER returns 0 or
        1
      </text>
    </ExplainerFrame>
  )
}
