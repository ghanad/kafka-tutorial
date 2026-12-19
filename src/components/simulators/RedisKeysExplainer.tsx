import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

interface TtlSnapshot {
  stage: 1
  command: string
  result: string
  resultMark: Mark
  caption: ReactNode
  exists: boolean
  value: string
  ttl: number
  elapsed: number
  keyMark: Mark
}

interface ScanSnapshot {
  stage: 2
  command: string
  result: string
  resultMark: Mark
  caption: ReactNode
  focusBuckets: number[]
  focusMark: Mark
  visitedBuckets: number[]
  returnedKeys: string[]
  foundKeys: string[]
  newKeyInserted: boolean
  scannedCount: number
}

type Snapshot = TtlSnapshot | ScanSnapshot

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    command: 'SET edu:cache:course:42 "Redis Fundamentals" EX 300',
    result: 'OK · TTL 300',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Fundamentals"',
    ttl: 300,
    elapsed: 0,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>SET edu:cache:course:42 "Redis Fundamentals" EX 300</Ltr> کلید را
        ساخت و انقضای آن را ۳۰۰ ثانیه بعد گذاشت. تا وقتی کلید زنده است،
        <Ltr> TTL</Ltr> عددی نامنفی برمی‌گرداند (اینجا <Ltr>300</Ltr>) و نوار
        انقضا از سقف <Ltr>300</Ltr> ثانیه شروع می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'TTL edu:cache:course:42',
    result: '(integer) 280',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Fundamentals"',
    ttl: 280,
    elapsed: 20,
    keyMark: 'idle',
    caption: (
      <>
        حدود ۲۰ ثانیه بعد <Ltr>TTL edu:cache:course:42</Ltr> عدد{' '}
        <Ltr>280</Ltr> را برگرداند. خواندن کلید انقضا را تازه نمی‌کند؛ فقط زمان
        گذشته کم شده است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'EXPIRE edu:cache:course:42 600',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Fundamentals"',
    ttl: 600,
    elapsed: 20,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>EXPIRE edu:cache:course:42 600</Ltr> زمان باقی‌مانده را از نو روی
        ۶۰۰ ثانیه تنظیم کرد؛ ۶۰۰ ثانیه به زمان قبلی اضافه نشد. خروجی{' '}
        <Ltr>1</Ltr> یعنی انقضا با موفقیت تعیین شد و نوار انقضا دوباره پر شد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SET edu:cache:course:42 "Redis Essentials"',
    result: 'OK · TTL -1',
    resultMark: 'warn',
    exists: true,
    value: '"Redis Essentials"',
    ttl: -1,
    elapsed: 20,
    keyMark: 'warn',
    caption: (
      <>
        حالا <Ltr>SET edu:cache:course:42 "Redis Essentials"</Ltr> بدون گزینه{' '}
        <Ltr>EX</Ltr> یا <Ltr>KEEPTTL</Ltr> اجرا شد و مقدار را عوض کرد، اما
        انقضای قبلی را هم پاک کرد: <Ltr>TTL</Ltr> حالا <Ltr>-1</Ltr> است، یعنی
        کلید دیگر منقضی نمی‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SET edu:cache:course:42 "Redis Fundamentals" EX 300',
    result: 'OK · TTL 300',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Fundamentals"',
    ttl: 300,
    elapsed: 20,
    keyMark: 'active',
    caption: (
      <>
        دوباره کلید را با انقضای ۳۰۰ ثانیه ساختیم تا اثر <Ltr>KEEPTTL</Ltr> را
        ببینیم. از این لحظه ۶۰ ثانیه می‌گذرد و بعد مقدار کش را به‌روزرسانی
        می‌کنیم.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SET edu:cache:course:42 "Redis Essentials" KEEPTTL',
    result: 'OK · TTL 240',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Essentials"',
    ttl: 240,
    elapsed: 80,
    keyMark: 'active',
    caption: (
      <>
        ۶۰ ثانیه بعد، <Ltr>SET ... KEEPTTL</Ltr> مقدار را به{' '}
        <Ltr>"Redis Essentials"</Ltr> تغییر داد اما انقضای قبلی را نگه داشت:
        <Ltr> TTL</Ltr> حالا <Ltr>240</Ltr> است؛ نه از بین رفته و نه از ابتدا
        شروع شده است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'PERSIST edu:cache:course:42',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Essentials"',
    ttl: -1,
    elapsed: 80,
    keyMark: 'warn',
    caption: (
      <>
        <Ltr>PERSIST edu:cache:course:42</Ltr> انقضا را کامل برداشت و{' '}
        <Ltr>(integer) 1</Ltr> برگرداند. از این به بعد <Ltr>TTL</Ltr> منفی یک
        است و کلید تا وقتی خودتان حذفش نکنید می‌ماند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'EXPIRE edu:cache:course:42 30',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"Redis Essentials"',
    ttl: 30,
    elapsed: 80,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>EXPIRE edu:cache:course:42 30</Ltr> یک انقضای تازه ۳۰ ثانیه‌ای
        گذاشت. <Ltr>Redis</Ltr> برای هر کلید تایمر جدا نمی‌سازد؛ این زمان در
        متادیتای کلید نگه داشته می‌شود و هنگام دسترسی و در چرخه پس‌زمینه بررسی
        می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GET edu:cache:course:42',
    result: '(nil) · TTL -2',
    resultMark: 'muted',
    exists: false,
    value: '(nil)',
    ttl: -2,
    elapsed: 110,
    keyMark: 'bad',
    caption: (
      <>
        پس از گذشت ۳۰ ثانیه، <Ltr>GET edu:cache:course:42</Ltr> مقدار{' '}
        <Ltr>(nil)</Ltr> و <Ltr>TTL</Ltr> عدد <Ltr>-2</Ltr> را برگرداند: کلید
        دیگر وجود ندارد. چون انقضا تقریبی است، آزادسازی حافظه ممکن است کمی
        دیرتر انجام شود، اما کلید منقضی دیگر در پاسخ‌ها برنمی‌گردد.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 0 MATCH edu:cache:course:* COUNT 2',
    result: 'cursor 2 · ["edu:cache:course:42"]',
    resultMark: 'ok',
    focusBuckets: [0, 1],
    focusMark: 'active',
    visitedBuckets: [],
    returnedKeys: ['edu:cache:course:42'],
    foundKeys: ['edu:cache:course:42'],
    newKeyInserted: false,
    scannedCount: 2,
    caption: (
      <>
        <Ltr>SCAN 0 MATCH edu:cache:course:* COUNT 2</Ltr> از cursor صفر شروع
        کرد و دو bucket اول (<Ltr>B0</Ltr> و <Ltr>B1</Ltr>) را گشت. کلید{' '}
        <Ltr>edu:user:12:name</Ltr> هم خوانده شد اما چون با الگوی{' '}
        <Ltr>edu:cache:course:*</Ltr> نمی‌خواند کنار گذاشته شد؛ تنها{' '}
        <Ltr>edu:cache:course:42</Ltr> برگشت و cursor بعدی <Ltr>2</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 2 MATCH edu:cache:course:* COUNT 2',
    result: 'cursor 4 · ["edu:cache:course:85"]',
    resultMark: 'ok',
    focusBuckets: [2, 3],
    focusMark: 'active',
    visitedBuckets: [0, 1],
    returnedKeys: ['edu:cache:course:85'],
    foundKeys: ['edu:cache:course:42', 'edu:cache:course:85'],
    newKeyInserted: false,
    scannedCount: 4,
    caption: (
      <>
        <Ltr>SCAN 2 MATCH edu:cache:course:* COUNT 2</Ltr> دو bucket بعدی را
        گشت: <Ltr>edu:session:abc123</Ltr> فیلتر شد و{' '}
        <Ltr>edu:cache:course:85</Ltr> برگشت. با اینکه <Ltr>COUNT 2</Ltr>
        داده‌ایم، تعداد آیتم برگشتی تضمین‌شده نیست؛ <Ltr>COUNT</Ltr> فقط یک
        راهنمای اندازه صفحه است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SET edu:cache:course:200 "Docker Basics" EX 300',
    result: 'OK',
    resultMark: 'ok',
    focusBuckets: [0],
    focusMark: 'warn',
    visitedBuckets: [0, 1, 2, 3],
    returnedKeys: [],
    foundKeys: ['edu:cache:course:42', 'edu:cache:course:85'],
    newKeyInserted: true,
    scannedCount: 4,
    caption: (
      <>
        در فاصله دو فراخوانی، کلاینت دیگری{' '}
        <Ltr>SET edu:cache:course:200 "Docker Basics" EX 300</Ltr> را اجرا کرد
        و این کلید در <Ltr>B0</Ltr> نشست؛ bucketی که قبلاً پیمایش شده بود. پس
        این پیمایش آن را نمی‌بیند: <Ltr>SCAN</Ltr> کلیدی را که وسط پیمایش اضافه
        شود تضمین نمی‌کند.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 4 MATCH edu:cache:course:* COUNT 2',
    result: 'cursor 6 · (empty)',
    resultMark: 'muted',
    focusBuckets: [4, 5],
    focusMark: 'active',
    visitedBuckets: [0, 1, 2, 3],
    returnedKeys: [],
    foundKeys: ['edu:cache:course:42', 'edu:cache:course:85'],
    newKeyInserted: true,
    scannedCount: 6,
    caption: (
      <>
        <Ltr>SCAN 4 MATCH edu:cache:course:* COUNT 2</Ltr> دو bucket خالی بعدی
        را گشت (<Ltr>edu:cart:18</Ltr> فیلتر شد و <Ltr>B5</Ltr> خالی بود) و این
        بار <Ltr>[]</Ltr> برگرداند، اما cursor هنوز <Ltr>6</Ltr> است و پیمایش
        تمام نشده. صفر آیتم در یک فراخوانی طبیعی است؛ حلقه را تا رسیدن cursor
        به <Ltr>0</Ltr> ادامه بدهید.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 6 MATCH edu:cache:course:* COUNT 2',
    result: 'cursor 0 · ["edu:cache:course:120"]',
    resultMark: 'ok',
    focusBuckets: [6, 7],
    focusMark: 'active',
    visitedBuckets: [0, 1, 2, 3, 4, 5],
    returnedKeys: ['edu:cache:course:120'],
    foundKeys: [
      'edu:cache:course:42',
      'edu:cache:course:85',
      'edu:cache:course:120',
    ],
    newKeyInserted: true,
    scannedCount: 8,
    caption: (
      <>
        <Ltr>SCAN 6 MATCH edu:cache:course:* COUNT 2</Ltr> دو bucket آخر را گشت
        و با برگرداندن <Ltr>edu:cache:course:120</Ltr> به cursor <Ltr>0</Ltr>{' '}
        رسید؛ یعنی پیمایش تمام شد. هر کلیدی که از ابتدا تا پایان وجود داشته
        دست‌کم یک بار برگشت، اما <Ltr>edu:cache:course:200</Ltr> که وسط راه
        اضافه شد دیده نشد.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.stage === 2,
)

const BUCKET_KEYS: string[][] = [
  ['edu:cache:course:42'],
  ['edu:user:12:name'],
  ['edu:session:abc123'],
  ['edu:cache:course:85'],
  ['edu:cart:18'],
  [],
  ['edu:cache:course:120'],
  [],
]

const BUCKET_X = [24, 196, 368, 540]
const BUCKET_W = 152
const BUCKET_H = 104
const BUCKET_ROW_Y = [104, 220]

const TTL_MAX = 600
const TTL_TRACK_X = 326
const TTL_TRACK_Y = 210
const TTL_TRACK_W = 338
const TTL_TRACK_H = 22

function keyTextClass(exists: boolean): string {
  return exists
    ? 'fill-slate-800 dark:fill-slate-100'
    : 'fill-slate-400 dark:fill-slate-600'
}

function buildBucketKeys(bucketIndex: number, newKeyInserted: boolean) {
  const keys = [...BUCKET_KEYS[bucketIndex]]
  if (bucketIndex === 0 && newKeyInserted) {
    keys.push('edu:cache:course:200')
  }
  return keys
}

function keyChipMark(
  key: string,
  bucketIndex: number,
  snapshot: ScanSnapshot,
): Mark {
  if (key === 'edu:cache:course:200') return 'warn'
  if (snapshot.returnedKeys.includes(key)) return 'ok'
  if (snapshot.foundKeys.includes(key)) return 'ok'
  if (snapshot.focusBuckets.includes(bucketIndex)) return 'muted'
  if (snapshot.visitedBuckets.includes(bucketIndex)) return 'muted'
  return 'idle'
}

function bucketMark(bucketIndex: number, snapshot: ScanSnapshot): Mark {
  if (snapshot.focusBuckets.includes(bucketIndex)) return snapshot.focusMark
  if (snapshot.visitedBuckets.includes(bucketIndex)) return 'muted'
  return 'idle'
}

export function RedisKeysExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const context =
    snapshot.stage === 1
      ? 'key: edu:cache:course:42 · type: string · ttl scale: 0..600s · elapsed clock in seconds'
      : 'SCAN cursor MATCH edu:cache:course:* COUNT 2 · buckets: B0..B7 · cursor is opaque'

  return (
    <ExplainerFrame
      title="TTL یک کلید چطور عوض می‌شود و SCAN چطور فضای کلید را تکه‌تکه می‌گردد؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={<span>{context}</span>}
      stages={[
        {
          label: '۱ · عمر کلید و TTL',
          active: snapshot.stage === 1,
          onSelect: () => goTo(0),
        },
        {
          label: '۲ · پیمایش با SCAN',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_TWO_START),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام عمر کلید و TTL در Redis و پیمایش تکه‌تکه فضای کلید با SCAN"
      viewBox="0 0 720 350"
      minWidth={660}
      footnote="نمودار ساده‌سازی شده است: TTL با بازه ۶۰۰ ثانیه و فضای کلید با ۸ bucket نمایش داده شده. cursor واقعی Redis مبهم است و ترتیب پیمایش bucketها می‌تواند متفاوت باشد، اما خروجی دستورها و تضمین‌های SCAN مطابق رفتار واقعی Redis است."
    >
      <text
        x={360}
        y={28}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-sm font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>

      {snapshot.result ? (
        <g>
          <rect
            x={snapshot.stage === 1 ? 180 : 50}
            y={42}
            width={snapshot.stage === 1 ? 360 : 620}
            height={28}
            rx={14}
            strokeWidth={1.4}
            className={boxClass(snapshot.resultMark ?? 'idle')}
          />
          <text
            x={360}
            y={60}
            textAnchor="middle"
            className="fill-slate-800 font-mono text-[11px] font-bold dark:fill-slate-100"
          >
            {snapshot.result}
          </text>
        </g>
      ) : null}

      {snapshot.stage === 1 ? (
        <>
          <rect
            x={36}
            y={108}
            width={246}
            height={152}
            rx={10}
            strokeWidth={2}
            className={boxClass(snapshot.keyMark)}
          />
          <text
            x={54}
            y={132}
            className="fill-slate-500 font-mono text-[10px] font-bold dark:fill-slate-400"
          >
            KEY
          </text>
          <text
            x={54}
            y={158}
            className="fill-slate-900 font-mono text-[13px] font-bold dark:fill-slate-100"
          >
            edu:cache:course:42
          </text>
          <text
            x={54}
            y={188}
            className="fill-slate-600 font-mono text-[11px] dark:fill-slate-300"
          >
            type: string
          </text>
          <text
            x={54}
            y={212}
            className={`font-mono text-[11px] font-bold ${keyTextClass(
              snapshot.exists,
            )}`}
          >
            value: {snapshot.value}
          </text>
          <text
            x={54}
            y={238}
            className={`font-mono text-[10px] font-bold ${
              snapshot.exists
                ? 'fill-emerald-700 dark:fill-emerald-300'
                : 'fill-rose-700 dark:fill-rose-300'
            }`}
          >
            status: {snapshot.exists ? 'exists' : 'missing'}
          </text>

          <rect
            x={306}
            y={108}
            width={378}
            height={152}
            rx={10}
            strokeWidth={1.6}
            className={boxClass('idle')}
          />
          <text
            x={326}
            y={136}
            className="fill-slate-600 font-mono text-xs font-bold dark:fill-slate-300"
          >
            TTL edu:cache:course:42
          </text>
          <text
            x={664}
            y={136}
            textAnchor="end"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            elapsed: {snapshot.elapsed}s
          </text>
          <text
            x={326}
            y={172}
            className={`font-mono text-2xl font-bold ${
              snapshot.ttl >= 0
                ? 'fill-primary-700 dark:fill-primary-300'
                : snapshot.ttl === -1
                  ? 'fill-amber-700 dark:fill-amber-300'
                  : 'fill-rose-700 dark:fill-rose-300'
            }`}
          >
            {snapshot.ttl >= 0
              ? `${snapshot.ttl}s`
              : snapshot.ttl === -1
                ? 'no expiry'
                : 'key missing'}
          </text>
          <text
            x={326}
            y={194}
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            {snapshot.ttl >= 0
              ? 'seconds remaining · counting down'
              : snapshot.ttl === -1
                ? 'TTL returns -1 · key persists'
                : 'TTL returns -2 · key does not exist'}
          </text>

          <rect
            x={TTL_TRACK_X}
            y={TTL_TRACK_Y}
            width={TTL_TRACK_W}
            height={TTL_TRACK_H}
            rx={11}
            strokeWidth={1.2}
            strokeDasharray={snapshot.ttl >= 0 ? undefined : '5 4'}
            className={boxClass(
              snapshot.ttl >= 0
                ? 'muted'
                : snapshot.ttl === -1
                  ? 'warn'
                  : 'bad',
            )}
          />
          {snapshot.ttl >= 0 ? (
            <rect
              x={TTL_TRACK_X}
              y={TTL_TRACK_Y}
              width={Math.max(
                8,
                (snapshot.ttl / TTL_MAX) * TTL_TRACK_W,
              )}
              height={TTL_TRACK_H}
              rx={11}
              className="fill-primary-500 dark:fill-primary-400"
            />
          ) : (
            <text
              x={TTL_TRACK_X + TTL_TRACK_W / 2}
              y={TTL_TRACK_Y + 15}
              textAnchor="middle"
              className={`font-mono text-[10px] font-bold ${
                snapshot.ttl === -1
                  ? 'fill-amber-700 dark:fill-amber-300'
                  : 'fill-rose-700 dark:fill-rose-300'
              }`}
            >
              {snapshot.ttl === -1 ? 'no expiry set' : 'expired · removed'}
            </text>
          )}
          {snapshot.ttl >= 0 ? (
            <>
              <text
                x={TTL_TRACK_X}
                y={250}
                className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
              >
                0s
              </text>
              <text
                x={TTL_TRACK_X + TTL_TRACK_W}
                y={250}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
              >
                {TTL_MAX}s
              </text>
            </>
          ) : null}
        </>
      ) : (
        <>
          {BUCKET_KEYS.map((_, bucketIndex) => {
            const column = bucketIndex % 4
            const row = bucketIndex < 4 ? 0 : 1
            const x = BUCKET_X[column]
            const y = BUCKET_ROW_Y[row]
            const keys = buildBucketKeys(
              bucketIndex,
              snapshot.newKeyInserted,
            )
            const mark = bucketMark(bucketIndex, snapshot)

            return (
              <g key={bucketIndex}>
                <rect
                  x={x}
                  y={y}
                  width={BUCKET_W}
                  height={BUCKET_H}
                  rx={10}
                  strokeWidth={2}
                  strokeDasharray={mark === 'idle' ? '4 4' : undefined}
                  className={boxClass(mark)}
                />
                <text
                  x={x + 12}
                  y={y + 20}
                  className="fill-slate-500 font-mono text-[10px] font-bold dark:fill-slate-400"
                >
                  B{bucketIndex}
                </text>
                {keys.length === 0 ? (
                  <text
                    x={x + BUCKET_W / 2}
                    y={y + 62}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-xs dark:fill-slate-600"
                  >
                    —
                  </text>
                ) : (
                  keys.map((key, keyIndex) => {
                    const chipY = y + 30 + keyIndex * 32
                    const chipMark = keyChipMark(
                      key,
                      bucketIndex,
                      snapshot,
                    )
                    return (
                      <g key={key}>
                        <rect
                          x={x + 8}
                          y={chipY}
                          width={BUCKET_W - 16}
                          height={26}
                          rx={6}
                          strokeWidth={1.4}
                          className={boxClass(chipMark)}
                        />
                        <text
                          x={x + 16}
                          y={chipY + 17}
                          className="fill-slate-800 font-mono text-[10px] font-bold dark:fill-slate-100"
                        >
                          {key}
                        </text>
                      </g>
                    )
                  })
                )}
              </g>
            )
          })}

          <text
            x={360}
            y={342}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            buckets scanned: {snapshot.scannedCount} / 8
          </text>
        </>
      )}
    </ExplainerFrame>
  )
}
