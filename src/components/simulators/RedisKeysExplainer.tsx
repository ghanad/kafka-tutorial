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
    command: 'SET code 1234 EX 300',
    result: 'OK',
    resultMark: 'ok',
    exists: true,
    value: '"1234"',
    ttl: 300,
    elapsed: 0,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>SET code 1234 EX 300</Ltr> کلید <Ltr>code</Ltr> را ساخت و انقضای آن
        را ۳۰۰ ثانیه بعد گذاشت. تا وقتی کلید زنده است، <Ltr>TTL code</Ltr> عددی
        نامنفی برمی‌گرداند (اینجا <Ltr>300</Ltr>) و نوار انقضا از سقف
        <Ltr> 300</Ltr> ثانیه شروع می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GET code',
    result: '"1234"',
    resultMark: 'ok',
    exists: true,
    value: '"1234"',
    ttl: 240,
    elapsed: 60,
    keyMark: 'idle',
    caption: (
      <>
        ۶۰ ثانیه بعد <Ltr>GET code</Ltr> مقدار <Ltr>"1234"</Ltr> را برگرداند.
        خواندن کلید انقضا را تازه نمی‌کند؛ فقط زمان گذشته کم شده و
        <Ltr> TTL code</Ltr> حالا <Ltr>240</Ltr> است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'SET code 5678',
    result: 'OK',
    resultMark: 'ok',
    exists: true,
    value: '"5678"',
    ttl: -1,
    elapsed: 60,
    keyMark: 'warn',
    caption: (
      <>
        حالا <Ltr>SET code 5678</Ltr> بدون گزینه <Ltr>EX</Ltr> اجرا شد و مقدار را
        به <Ltr>5678</Ltr> تغییر داد، اما انقضای قبلی هم پاک شد:
        <Ltr> TTL code</Ltr> حالا <Ltr>-1</Ltr> است، یعنی کلید دیگر منقضی
        نمی‌شود. برای نگه‌داشتن انقضای قبلی باید <Ltr>KEEPTTL</Ltr> می‌دادید.
      </>
    ),
  },
  {
    stage: 1,
    command: 'EXPIRE code 120',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"5678"',
    ttl: 120,
    elapsed: 60,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>EXPIRE code 120</Ltr> روی کلید موجود یک انقضای تازه ۱۲۰ ثانیه‌ای
        گذاشت و <Ltr>(integer) 1</Ltr> برگرداند. اگر کلید وجود نداشت، خروجی
        <Ltr> 0</Ltr> بود. نوار انقضا حالا از <Ltr>120</Ltr> ثانیه شروع می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GETEX code EX 300',
    result: '"5678"',
    resultMark: 'ok',
    exists: true,
    value: '"5678"',
    ttl: 300,
    elapsed: 60,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>GETEX code EX 300</Ltr> مقدار <Ltr>"5678"</Ltr> را خواند و همان
        انقضا را به ۳۰۰ ثانیه رساند؛ یک رفت‌وبرگشت به‌جای <Ltr>GET</Ltr> و بعد
        <Ltr>EXPIRE</Ltr>. نوار انقضا دوباره پر شد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'PERSIST code',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"5678"',
    ttl: -1,
    elapsed: 60,
    keyMark: 'warn',
    caption: (
      <>
        <Ltr>PERSIST code</Ltr> انقضا را کامل برداشت و <Ltr>(integer) 1</Ltr>
        برگرداند. از این به بعد <Ltr>TTL code</Ltr> منفی یک است و کلید تا وقتی
        خودتان حذفش نکنید می‌ماند؛ اگر کلید از قبل انقضا نداشت،
        <Ltr> PERSIST</Ltr> صفر برمی‌گرداند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'EXPIRE code 60',
    result: '(integer) 1',
    resultMark: 'ok',
    exists: true,
    value: '"5678"',
    ttl: 60,
    elapsed: 60,
    keyMark: 'active',
    caption: (
      <>
        <Ltr>EXPIRE code 60</Ltr> دوباره انقضا گذاشت، این بار ۶۰ ثانیه.
        <Ltr> Redis</Ltr> برای هر کلید تایمر جدا نمی‌سازد؛ این زمان در متادیتای
        کلید نگه داشته می‌شود و هنگام دسترسی و در چرخه پس‌زمینه بررسی می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GET code',
    result: '(nil) · TTL code = -2',
    resultMark: 'muted',
    exists: false,
    value: '(nil)',
    ttl: -2,
    elapsed: 120,
    keyMark: 'bad',
    caption: (
      <>
        پس از گذشت ۶۰ ثانیه، <Ltr>GET code</Ltr> مقدار <Ltr>(nil)</Ltr> و
        <Ltr> TTL code</Ltr> عدد <Ltr>-2</Ltr> را برگرداند: کلید دیگر وجود ندارد.
        چون انقضا تقریبی است، آزادسازی حافظه ممکن است کمی دیرتر انجام شود، اما
        کلید منقضی دیگر در پاسخ‌ها برنمی‌گردد.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 0 MATCH session:* COUNT 2',
    result: 'cursor 2 · ["session:abc123"]',
    resultMark: 'ok',
    focusBuckets: [0, 1],
    focusMark: 'active',
    visitedBuckets: [],
    returnedKeys: ['session:abc123'],
    foundKeys: ['session:abc123'],
    newKeyInserted: false,
    scannedCount: 2,
    caption: (
      <>
        <Ltr>SCAN 0 MATCH session:* COUNT 2</Ltr> از cursor صفر شروع کرد و دو
        bucket اول (<Ltr>B0</Ltr> و <Ltr>B1</Ltr>) را گشت. کلید
        <Ltr> user:42:name</Ltr> هم خوانده شد اما چون با الگوی
        <Ltr> session:*</Ltr> نمی‌خواند کنار گذاشته شد؛ تنها
        <Ltr> session:abc123</Ltr> برگشت و cursor بعدی <Ltr>2</Ltr> است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 2 MATCH session:* COUNT 2',
    result: 'cursor 4 · ["session:def456"]',
    resultMark: 'ok',
    focusBuckets: [2, 3],
    focusMark: 'active',
    visitedBuckets: [0, 1],
    returnedKeys: ['session:def456'],
    foundKeys: ['session:abc123', 'session:def456'],
    newKeyInserted: false,
    scannedCount: 4,
    caption: (
      <>
        <Ltr>SCAN 2 MATCH session:* COUNT 2</Ltr> دو bucket بعدی را گشت:
        <Ltr> product:7</Ltr> فیلتر شد و <Ltr>session:def456</Ltr> برگشت. با
        اینکه <Ltr>COUNT 2</Ltr> داده‌ایم، تعداد آیتم برگشتی تضمین‌شده نیست؛
        <Ltr> COUNT</Ltr> فقط یک راهنمای اندازه صفحه است.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SET session:new999 "u:99" EX 300',
    result: 'OK',
    resultMark: 'ok',
    focusBuckets: [0],
    focusMark: 'warn',
    visitedBuckets: [1, 2, 3],
    returnedKeys: [],
    foundKeys: ['session:abc123', 'session:def456'],
    newKeyInserted: true,
    scannedCount: 4,
    caption: (
      <>
        در فاصله دو فراخوانی، کلاینت دیگری
        <Ltr> SET session:new999 "u:99" EX 300</Ltr> را اجرا کرد و این کلید در
        <Ltr> B0</Ltr> نشست؛ bucketی که قبلاً پیمایش شده بود. پس این پیمایش آن را
        نمی‌بیند: <Ltr>SCAN</Ltr> کلیدی را که وسط پیمایش اضافه شود تضمین نمی‌کند.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 4 MATCH session:* COUNT 2',
    result: 'cursor 6 · (empty)',
    resultMark: 'muted',
    focusBuckets: [4, 5],
    focusMark: 'active',
    visitedBuckets: [0, 1, 2, 3],
    returnedKeys: [],
    foundKeys: ['session:abc123', 'session:def456'],
    newKeyInserted: true,
    scannedCount: 6,
    caption: (
      <>
        <Ltr>SCAN 4 MATCH session:* COUNT 2</Ltr> دو bucket خالی بعدی را گشت و
        این بار <Ltr>[]</Ltr> برگرداند، اما cursor هنوز <Ltr>6</Ltr> است و
        پیمایش تمام نشده. صفر آیتم در یک فراخوانی طبیعی است؛ حلقه را تا رسیدن
        cursor به <Ltr>0</Ltr> ادامه بدهید.
      </>
    ),
  },
  {
    stage: 2,
    command: 'SCAN 6 MATCH session:* COUNT 2',
    result: 'cursor 0 · ["session:ghi789", "session:old000"]',
    resultMark: 'ok',
    focusBuckets: [6, 7],
    focusMark: 'active',
    visitedBuckets: [0, 1, 2, 3, 4, 5],
    returnedKeys: ['session:ghi789', 'session:old000'],
    foundKeys: [
      'session:abc123',
      'session:def456',
      'session:ghi789',
      'session:old000',
    ],
    newKeyInserted: true,
    scannedCount: 8,
    caption: (
      <>
        <Ltr>SCAN 6 MATCH session:* COUNT 2</Ltr> دو bucket آخر را گشت و با
        برگرداندن <Ltr>session:ghi789</Ltr> و <Ltr>session:old000</Ltr> به
        cursor <Ltr>0</Ltr> رسید؛ یعنی پیمایش تمام شد. هر کلیدی که از ابتدا تا
        پایان وجود داشته دست‌کم یک بار برگشت، اما <Ltr>session:new999</Ltr> که
        وسط راه اضافه شد دیده نشد.
      </>
    ),
  },
]

const STAGE_TWO_START = SNAPSHOTS.findIndex(
  (snapshot) => snapshot.stage === 2,
)

const BUCKET_KEYS: string[][] = [
  ['user:42:name'],
  ['session:abc123'],
  ['product:7'],
  ['session:def456'],
  [],
  [],
  ['session:ghi789'],
  ['session:old000'],
]

const BUCKET_X = [24, 196, 368, 540]
const BUCKET_W = 152
const BUCKET_H = 104
const BUCKET_ROW_Y = [104, 220]

const TTL_MAX = 300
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
    keys.push('session:new999')
  }
  return keys
}

function keyChipMark(
  key: string,
  bucketIndex: number,
  snapshot: ScanSnapshot,
): Mark {
  if (key === 'session:new999') return 'warn'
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
      ? 'key: code · type: string · ttl scale: 0..300s · elapsed clock in seconds'
      : 'SCAN cursor MATCH session:* COUNT 2 · buckets: B0..B7 · cursor is opaque'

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
      footnote="نمودار ساده‌سازی شده است: TTL با بازه ۳۰۰ ثانیه و فضای کلید با ۸ bucket نمایش داده شده. cursor واقعی Redis مبهم است و ترتیب پیمایش bucketها می‌تواند متفاوت باشد، اما خروجی دستورها و تضمین‌های SCAN مطابق رفتار واقعی Redis است."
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
            className="fill-slate-900 font-mono text-lg font-bold dark:fill-slate-100"
          >
            code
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
            TTL code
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
