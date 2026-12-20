import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2 | 3
type LogicOp = 'AND' | 'OR' | 'XOR' | 'NOT'
type OverflowMode = 'WRAP' | 'SAT' | 'FAIL'

const TODAY = [0, 1, 0, 1, 1, 0, 0, 0]
const YESTERDAY = [0, 1, 1, 0, 1, 0, 0, 0]
const SPARSE_OFFSET = 999999
const SPARSE_BYTES = 125000

function applyOp(op: LogicOp): number[] {
  switch (op) {
    case 'AND':
      return YESTERDAY.map((bit, index) => bit & TODAY[index])
    case 'OR':
      return YESTERDAY.map((bit, index) => bit | TODAY[index])
    case 'XOR':
      return YESTERDAY.map((bit, index) => bit ^ TODAY[index])
    case 'NOT':
      return YESTERDAY.map((bit) => (bit ? 0 : 1))
  }
}

function toBits(value: number, width: number): number[] {
  return Array.from(
    { length: width },
    (_, index) => (value >> (width - 1 - index)) & 1,
  )
}

function ones(bits: number[]): number {
  return bits.reduce((total, bit) => total + bit, 0)
}

interface SnapshotBase {
  command: string
  result: string
  resultMark: Mark
  caption: ReactNode
}

interface PresenceSnapshot extends SnapshotBase {
  stage: 1
  kind: 'presence'
  bits: number[]
  bytes: number
  changed: number[]
  changedMark: Mark
  sparse?: boolean
}

interface LogicSnapshot extends SnapshotBase {
  stage: 2
  kind: 'logic'
  resultKey: string
  op?: LogicOp
  resultBits?: number[]
}

interface FieldSnapshot extends SnapshotBase {
  stage: 3
  kind: 'field'
  values: number[]
  focus?: number
  focusMark: Mark
  overflow?: {
    mode: OverflowMode
    before: number
    after: number | null
  }
}

type Snapshot = PresenceSnapshot | LogicSnapshot | FieldSnapshot

const PRESENCE_STEPS: PresenceSnapshot[] = [
  {
    stage: 1,
    kind: 'presence',
    command: 'STRLEN active:today',
    result: '(integer) 0',
    resultMark: 'idle',
    bits: [0, 0, 0, 0, 0, 0, 0, 0],
    bytes: 0,
    changed: [],
    changedMark: 'idle',
    caption: (
      <>
        کلید <Ltr>active:today</Ltr> هنوز وجود ندارد و <Ltr>STRLEN</Ltr> صفر
        برمی‌گرداند. هر بیت بعداً به کاربری با همان شماره (<Ltr>offset</Ltr>)
        تعلق می‌گیرد و مقدار پیش‌فرضش صفر است.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'SETBIT active:today 3 1',
    result: '(integer) 0',
    resultMark: 'active',
    bits: [0, 0, 0, 1, 0, 0, 0, 0],
    bytes: 1,
    changed: [3],
    changedMark: 'active',
    caption: (
      <>
        <Ltr>SETBIT</Ltr> بیت <Ltr>offset 3</Ltr> را روشن کرد و مقدار قبلی یعنی
        صفر را برگرداند. برای ذخیره همین یک بیت، یک بایت کامل (۸ بیت) ساخته شد؛
        چون کوچک‌ترین واحد ذخیره در <Ltr>Redis</Ltr> بایت است.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'SETBIT active:today 1 1',
    result: '(integer) 0',
    resultMark: 'active',
    bits: [0, 1, 0, 1, 0, 0, 0, 0],
    bytes: 1,
    changed: [1],
    changedMark: 'active',
    caption: (
      <>
        کاربر ۱ وارد شد. بیت <Ltr>offset 1</Ltr> روشن شد و حالا دو بیت از هشت
        بیت مقدار ۱ دارند. کلید تازه‌ای ساخته نشد؛ همان رشته یک‌بایتی بزرگ‌تر
        هم نشد.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'SETBIT active:today 4 1',
    result: '(integer) 0',
    resultMark: 'active',
    bits: [0, 1, 0, 1, 1, 0, 0, 0],
    bytes: 1,
    changed: [4],
    changedMark: 'active',
    caption: (
      <>
        کاربر ۴ هم وارد شد و بیت <Ltr>offset 4</Ltr> را روشن کرد. bitmap حالا{' '}
        <Ltr>01011000</Ltr> است: سه کاربر فعال و هنوز همان یک بایت کافی است.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'GETBIT active:today 5',
    result: '(integer) 0',
    resultMark: 'idle',
    bits: [0, 1, 0, 1, 1, 0, 0, 0],
    bytes: 1,
    changed: [5],
    changedMark: 'active',
    caption: (
      <>
        <Ltr>GETBIT</Ltr> فقط می‌خواند و چیزی را عوض نمی‌کند: بیت{' '}
        <Ltr>offset 5</Ltr> صفر است، یعنی کاربر ۵ امروز وارد نشده. اگر همین
        دستور را برای <Ltr>offset 3</Ltr> بزنید، جواب ۱ است.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'SETBIT active:today 3 1',
    result: '(integer) 1',
    resultMark: 'warn',
    bits: [0, 1, 0, 1, 1, 0, 0, 0],
    bytes: 1,
    changed: [3],
    changedMark: 'warn',
    caption: (
      <>
        کاربر ۳ دوباره وارد شد. بیت <Ltr>offset 3</Ltr> از قبل ۱ بود، پس مقداری
        عوض نشد و این بار خروجی ۱ است؛ یعنی مقدار قبلی بیت. تعداد یک‌ها همان
        سه‌تا ماند.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: 'BITCOUNT active:today',
    result: '(integer) 3',
    resultMark: 'ok',
    bits: [0, 1, 0, 1, 1, 0, 0, 0],
    bytes: 1,
    changed: [1, 3, 4],
    changedMark: 'ok',
    caption: (
      <>
        <Ltr>BITCOUNT</Ltr> بیت‌های ۱ را شمرد و به ۳ رسید؛ یعنی سه کاربر فعال
        امروز. این دستور به تعداد دفعات ورود هر کاربر کاری ندارد: هر کاربر
        حداکثر یک بار شمرده می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    kind: 'presence',
    command: `SETBIT active:today ${SPARSE_OFFSET} 1`,
    result: '(integer) 0',
    resultMark: 'warn',
    bits: [0, 1, 0, 1, 1, 0, 0, 0],
    bytes: SPARSE_BYTES,
    changed: [],
    changedMark: 'idle',
    sparse: true,
    caption: (
      <>
        حالا کاربری با شناسه <Ltr>{SPARSE_OFFSET}</Ltr> وارد شد. <Ltr>Redis</Ltr>{' '}
        مجبور است رشته را تا آن بیت بزرگ کند: <Ltr>{SPARSE_BYTES}</Ltr> بایت، در
        حالی که فقط چهار بیت از آن‌ها ۱ است. شناسه‌های بزرگ و پراکنده مزیت
        حافظه‌ای <Ltr>Bitmap</Ltr> را از بین می‌برند.
      </>
    ),
  },
]

const LOGIC_STEPS: LogicSnapshot[] = [
  {
    stage: 2,
    kind: 'logic',
    command: 'BITCOUNT active:yesterday',
    result: '(integer) 3',
    resultMark: 'ok',
    resultKey: '—',
    caption: (
      <>
        دو کلید برای دو روز داریم: دیروز سه کاربر فعال داشته‌ایم (بیت‌های{' '}
        <Ltr>1</Ltr>، <Ltr>2</Ltr> و <Ltr>4</Ltr>) و امروز هم سه کاربر
        (بیت‌های <Ltr>1</Ltr>، <Ltr>3</Ltr> و <Ltr>4</Ltr>). سؤال این است:
        چه کسانی هر دو روز آمده‌اند؟
      </>
    ),
  },
  {
    stage: 2,
    kind: 'logic',
    command: 'BITOP AND active:both active:yesterday active:today',
    result: '(integer) 1',
    resultMark: 'ok',
    resultKey: 'active:both',
    op: 'AND',
    resultBits: applyOp('AND'),
    caption: (
      <>
        <Ltr>BITOP AND</Ltr> بیت‌ها را دوبه‌دو مقایسه کرد و فقط جایی ۱ گذاشت که
        در هر دو روز ۱ بود: <Ltr>offset 1</Ltr> و <Ltr>offset 4</Ltr>. یعنی دو
        کاربر هر دو روز فعال بوده‌اند. عدد خروجی ۱، طول رشته نتیجه به بایت است.
      </>
    ),
  },
  {
    stage: 2,
    kind: 'logic',
    command: 'BITOP OR active:either active:yesterday active:today',
    result: '(integer) 1',
    resultMark: 'ok',
    resultKey: 'active:either',
    op: 'OR',
    resultBits: applyOp('OR'),
    caption: (
      <>
        <Ltr>OR</Ltr> هر بیتی را که در دست‌کم یکی از دو روز ۱ بود روشن کرد:
        بیت‌های <Ltr>1</Ltr>، <Ltr>2</Ltr>، <Ltr>3</Ltr> و <Ltr>4</Ltr>. عدد{' '}
        <Ltr>BITCOUNT</Ltr> روی <Ltr>active:either</Ltr> چهار است؛ یعنی چهار
        کاربر در یکی از دو روز فعال بوده‌اند.
      </>
    ),
  },
  {
    stage: 2,
    kind: 'logic',
    command: 'BITOP XOR active:diff active:yesterday active:today',
    result: '(integer) 1',
    resultMark: 'ok',
    resultKey: 'active:diff',
    op: 'XOR',
    resultBits: applyOp('XOR'),
    caption: (
      <>
        <Ltr>XOR</Ltr> فقط جایی ۱ می‌گذارد که دو روز با هم فرق داشته باشند: بیت{' '}
        <Ltr>2</Ltr> فقط دیروز روشن بود و بیت <Ltr>3</Ltr> فقط امروز. پس دو
        کاربر دقیقاً یکی از دو روز را فعال بوده‌اند.
      </>
    ),
  },
  {
    stage: 2,
    kind: 'logic',
    command: 'BITOP NOT active:not active:yesterday',
    result: '(integer) 1',
    resultMark: 'ok',
    resultKey: 'active:not',
    op: 'NOT',
    resultBits: applyOp('NOT'),
    caption: (
      <>
        <Ltr>NOT</Ltr> فقط یک کلید می‌گیرد و همه بیت‌های آن را برعکس می‌کند: هر{' '}
        <Ltr>1</Ltr> به <Ltr>0</Ltr> و هر <Ltr>0</Ltr> به <Ltr>1</Ltr>. نتیجه
        پنج بیت روشن دارد. <Ltr>NOT</Ltr> فقط داخل طول همان رشته عمل می‌کند و
        بیت تازه‌ای بیرون از آن نمی‌سازد.
      </>
    ),
  },
  {
    stage: 2,
    kind: 'logic',
    command: 'BITCOUNT active:both',
    result: '(integer) 2',
    resultMark: 'ok',
    resultKey: 'active:both',
    op: 'AND',
    resultBits: applyOp('AND'),
    caption: (
      <>
        شکل سؤال تعیین می‌کند کدام عملگر را بزنید: «هر دو روز» ← <Ltr>AND</Ltr>،
        «دست‌کم یک روز» ← <Ltr>OR</Ltr>، «فقط یکی از دو روز» ← <Ltr>XOR</Ltr>.
        خروجی <Ltr>BITOP</Ltr> یک کلید معمولی از نوع <Ltr>String</Ltr> است و
        خودش می‌تواند ورودی یک <Ltr>BITOP</Ltr> بعدی باشد.
      </>
    ),
  },
]

const FIELD_STEPS: FieldSnapshot[] = [
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today GET u4 #2',
    result: '(integer) 0',
    resultMark: 'idle',
    values: [0, 0, 0, 0],
    focusMark: 'idle',
    caption: (
      <>
        حالا می‌خواهیم تعداد تمرین‌های هر کاربر را نگه داریم. با چهار بیت برای
        هر کاربر، چهار کاربر در ۱۶ بیت (دو بایت) جا می‌شوند. در{' '}
        <Ltr>#2</Ltr>، عدد ۲ شماره خانه است و آفست واقعی آن{' '}
        <Ltr>2 × 4 = 8</Ltr> بیت است. کلید هنوز ساخته نشده و خواندنش صفر
        برمی‌گرداند.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today SET u4 #2 5',
    result: '(integer) 0',
    resultMark: 'active',
    values: [0, 0, 5, 0],
    focus: 2,
    focusMark: 'active',
    caption: (
      <>
        <Ltr>SET u4 #2 5</Ltr> عدد ۵ را در خانه دوم نوشت: <Ltr>0101</Ltr>.
        خروجی صفر، مقدار قبلی آن خانه است؛ مثل <Ltr>SETBIT</Ltr> که مقدار قبلی
        بیت را برمی‌گرداند.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today SET u4 #0 3',
    result: '(integer) 0',
    resultMark: 'active',
    values: [3, 0, 5, 0],
    focus: 0,
    focusMark: 'active',
    caption: (
      <>
        کاربر صفر سه تمرین انجام داد و خانه صفر <Ltr>0011</Ltr> شد. بقیه خانه‌ها
        دست‌نخورده ماندند؛ هر <Ltr>SET</Ltr> فقط چهار بیت خودش را می‌نویسد.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today GET u4 #2',
    result: '(integer) 5',
    resultMark: 'active',
    values: [3, 0, 5, 0],
    focus: 2,
    focusMark: 'active',
    caption: (
      <>
        <Ltr>GET u4 #2</Ltr> همان ۵ را خواند و چیزی را عوض نکرد. علامت{' '}
        <Ltr>#</Ltr> فقط یک میانبر است برای ضرب در عرض خانه؛ آفست همیشه به بیت
        حساب می‌شود، پس <Ltr>#2</Ltr> با <Ltr>u4</Ltr> یعنی بیت ۸.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today INCRBY u4 #2 1',
    result: '(integer) 6',
    resultMark: 'ok',
    values: [3, 0, 6, 0],
    focus: 2,
    focusMark: 'active',
    caption: (
      <>
        <Ltr>INCRBY u4 #2 1</Ltr> یک تمرین به خانه دوم اضافه کرد و مقدار{' '}
        <Ltr>0101</Ltr> به <Ltr>0110</Ltr> یعنی ۶ رسید. این افزایش اتمی است؛
        اگر دو کلاینت هم‌زمان یک تمرین اضافه کنند، مقدارها گم نمی‌شوند.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today SET u4 #1 15',
    result: '(integer) 0',
    resultMark: 'warn',
    values: [3, 15, 6, 0],
    focus: 1,
    focusMark: 'warn',
    caption: (
      <>
        خانه شماره ۱ را روی ۱۵ گذاشتیم: <Ltr>1111</Ltr>. این بیشترین عددی است
        که چهار بیت بدون علامت (<Ltr>u4</Ltr>) می‌تواند نگه دارد: از{' '}
        <Ltr>0</Ltr> تا <Ltr>15</Ltr>.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today INCRBY u4 #1 1',
    result: '(integer) 0',
    resultMark: 'bad',
    values: [3, 0, 6, 0],
    focus: 1,
    focusMark: 'bad',
    overflow: { mode: 'WRAP', before: 15, after: 0 },
    caption: (
      <>
        یک تمرین دیگر برای کاربر ۱ ثبت شد. چون <Ltr>OVERFLOW</Ltr> مشخص نشده،
        رفتار پیش‌فرض <Ltr>WRAP</Ltr> است: ۱۵ با یک واحد افزایش به صفر می‌چرخد،
        نه ۱۶. خروجی ۰ است و شمارنده بی‌صدا خراب شد.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command:
      'BITFIELD tasks:today OVERFLOW SAT SET u4 #1 15 INCRBY u4 #1 1',
    result: '1) (integer) 0   2) (integer) 15',
    resultMark: 'ok',
    values: [3, 15, 6, 0],
    focus: 1,
    focusMark: 'warn',
    overflow: { mode: 'SAT', before: 15, after: 15 },
    caption: (
      <>
        این بار <Ltr>OVERFLOW SAT</Ltr> را آوردیم. <Ltr>SET</Ltr> مقدار ۱۵ را
        نوشت و خروجی اول صفر شد؛ بعد <Ltr>INCRBY</Ltr> نتوانست از سقف رد شود و
        روی ۱۵ ماند. عدد ۱۵ از ۱۵ بیشتر نمی‌شود، اما خطایی هم رخ نمی‌دهد.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today OVERFLOW FAIL INCRBY u4 #1 1',
    result: '1) (nil)',
    resultMark: 'bad',
    values: [3, 15, 6, 0],
    focus: 1,
    focusMark: 'bad',
    overflow: { mode: 'FAIL', before: 15, after: null },
    caption: (
      <>
        با <Ltr>OVERFLOW FAIL</Ltr> عملیات اصلاً انجام نمی‌شود، مقدار ۱۵
        دست‌نخورده می‌ماند و خروجی <Ltr>nil</Ltr> است. این حالت وقتی خوب است که
        سرریز شدن نشانه خطای منطقی باشد و بخواهید متوجهش شوید، نه اینکه بی‌صدا
        دور بزند.
      </>
    ),
  },
  {
    stage: 3,
    kind: 'field',
    command: 'BITFIELD tasks:today GET u4 #1 GET u4 #2',
    result: '1) (integer) 15   2) (integer) 6',
    resultMark: 'ok',
    values: [3, 15, 6, 0],
    focus: 1,
    focusMark: 'ok',
    caption: (
      <>
        عرض خانه را از روی بیشترین مقداری انتخاب کنید که انتظار دارید:{' '}
        <Ltr>u4</Ltr> تا ۱۵، <Ltr>u8</Ltr> تا ۲۵۵. اگر ممکن است عدد از سقف رد
        شود، از ابتدا سرنوشتش را روشن کنید: <Ltr>WRAP</Ltr> داده را خراب
        می‌کند، <Ltr>SAT</Ltr> جلوی آن را می‌گیرد و <Ltr>FAIL</Ltr> خطا را
        آشکار می‌کند.
      </>
    ),
  },
]

const SNAPSHOTS: Snapshot[] = [
  ...PRESENCE_STEPS,
  ...LOGIC_STEPS,
  ...FIELD_STEPS,
]

const STAGE_START: Record<Stage, number> = {
  1: SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 1),
  2: SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 2),
  3: SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 3),
}

const CELL_W = 78
const CELL_GAP = 6
const CELL_X0 = 47
const cellX = (offset: number) => CELL_X0 + offset * (CELL_W + CELL_GAP)

const GROUP_W = 160
const GROUP_GAP = 8
const GROUP_X0 = 48
const groupX = (index: number) => GROUP_X0 + index * (GROUP_W + GROUP_GAP)

const STAGE_FOOTNOTE: Record<Stage, string> = {
  1: 'برای خوانایی فقط هشت بیت نمایش داده شده است؛ تخصیص بایت به ازای هر بیت، مقدار بازگشتی SETBIT و شمارش BITCOUNT همان رفتار واقعی Redis است.',
  2: 'دو bitmap یک‌بایتی با هشت offset نمایش داده شده‌اند؛ عملگرهای AND، OR، XOR و NOT و طول رشته نتیجه همان چیزی است که BITOP واقعی تولید می‌کند.',
  3: 'چهار خانه چهاربیتی در ۱۶ بیت (دو بایت) نمایش داده شده‌اند؛ ترتیب بیت‌ها، آفست #n و سه رفتار WRAP، SAT و FAIL همان رفتار واقعی BITFIELD است.',
}

const OVERFLOW_RESULT: Record<OverflowMode, string> = {
  WRAP: '15 + 1 → 0',
  SAT: '15 + 1 → 15',
  FAIL: '15 + 1 → nil',
}

const OVERFLOW_NOTE: Record<OverflowMode, string> = {
  WRAP: 'default · wraps around to the minimum value',
  SAT: 'clamps at the maximum value, no error',
  FAIL: 'operation refused, stored value unchanged',
}

const OVERFLOW_MARK: Record<OverflowMode, Mark> = {
  WRAP: 'warn',
  SAT: 'ok',
  FAIL: 'bad',
}

function resultRowMark(bits: number[] | undefined, offset: number): Mark {
  if (!bits) return 'muted'
  return bits[offset] === 1 ? 'ok' : 'idle'
}

export function RedisBitmapsExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  const context =
    snapshot.stage === 1
      ? 'key: active:today · offsets: 0..7 (user ids) · 1 bit per user · storage: string bytes'
      : snapshot.stage === 2
        ? 'keys: active:yesterday, active:today · 1 byte each · op: BITOP AND | OR | XOR | NOT'
        : 'key: tasks:today · users: 0..3 · width: u4 (0..15) · offsets: #0..#3 = bits 0,4,8,12'

  return (
    <ExplainerFrame
      title="Bitmap و BitField چطور وضعیت کاربران را در بیت‌ها جا می‌دهند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={<span>{context}</span>}
      stages={[
        {
          label: '۱ · Bitmap: حضور روزانه',
          active: snapshot.stage === 1,
          onSelect: () => goTo(STAGE_START[1]),
        },
        {
          label: '۲ · BITOP: اشتراک روزها',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_START[2]),
        },
        {
          label: '۳ · BitField: تمرین‌ها و سرریز',
          active: snapshot.stage === 3,
          onSelect: () => goTo(STAGE_START[3]),
        },
      ]}
      figureLabel="نمایش گام‌به‌گام Bitmap، عملگرهای BITOP و BitField در Redis؛ ثبت ورود کاربران، شمارش کاربران فعال، اشتراک دو روز و مدیریت سرریز شمارنده چهاربیتی"
      viewBox={snapshot.stage === 2 ? '0 0 760 400' : '0 0 760 348'}
      minWidth={680}
      footnote={STAGE_FOOTNOTE[snapshot.stage]}
    >
      <text
        x={380}
        y={25}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[13px] font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>
      <rect
        x={150}
        y={37}
        width={460}
        height={27}
        rx={13}
        strokeWidth={1.4}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          snapshot.resultMark,
        )}`}
      />
      <text
        x={380}
        y={55}
        textAnchor="middle"
        className="fill-slate-800 font-mono text-[11px] font-bold dark:fill-slate-100"
      >
        {snapshot.result}
      </text>

      {snapshot.kind === 'presence' ? (
        <>
          <text
            x={CELL_X0}
            y={86}
            className="fill-slate-600 font-mono text-[11px] font-bold dark:fill-slate-300"
          >
            active:today · one bit per user
          </text>
          <text
            x={713}
            y={86}
            textAnchor="end"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            {`STRLEN → ${snapshot.bytes} byte`}
          </text>

          {snapshot.bits.map((bit, offset) => {
            const x = cellX(offset)
            const mark: Mark = snapshot.changed.includes(offset)
              ? snapshot.changedMark
              : bit
                ? 'ok'
                : 'idle'
            return (
              <g key={offset}>
                <text
                  x={x + CELL_W / 2}
                  y={102}
                  textAnchor="middle"
                  className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                >
                  {offset}
                </text>
                <rect
                  x={x}
                  y={108}
                  width={CELL_W}
                  height={60}
                  rx={8}
                  strokeWidth={1.6}
                  className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                    mark,
                  )}`}
                />
                <text
                  x={x + CELL_W / 2}
                  y={147}
                  textAnchor="middle"
                  className={`font-mono text-[20px] font-bold transition-colors duration-500 motion-reduce:transition-none ${
                    bit
                      ? 'fill-emerald-700 dark:fill-emerald-300'
                      : 'fill-slate-400 dark:fill-slate-600'
                  }`}
                >
                  {bit}
                </text>
              </g>
            )
          })}

          <path
            d="M47 178 H713"
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth={1}
            fill="none"
          />
          <path
            d="M47 174 V182 M713 174 V182"
            className="stroke-slate-400 dark:stroke-slate-600"
            strokeWidth={1}
            fill="none"
          />
          <text
            x={380}
            y={196}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            byte 0 · 8 bits · offset 0 is the leftmost (most significant) bit
          </text>

          <text
            x={CELL_X0}
            y={222}
            className="fill-slate-600 font-mono text-[10px] dark:fill-slate-300"
          >
            allocated string bytes
          </text>
          <text
            x={713}
            y={222}
            textAnchor="end"
            className={`font-mono text-[10px] font-bold transition-colors duration-500 motion-reduce:transition-none ${
              snapshot.sparse
                ? 'fill-amber-700 dark:fill-amber-300'
                : 'fill-slate-500 dark:fill-slate-400'
            }`}
          >
            {`${snapshot.bytes} / ${SPARSE_BYTES}`}
          </text>
          <rect
            x={47}
            y={230}
            width={666}
            height={14}
            rx={7}
            className="fill-slate-200 dark:fill-slate-800"
          />
          <rect
            x={47}
            y={230}
            width={
              snapshot.bytes === 0
                ? 0
                : Math.max(
                    6,
                    Math.min(snapshot.bytes / SPARSE_BYTES, 1) * 666,
                  )
            }
            height={14}
            rx={7}
            className={`transition-[width] duration-500 motion-reduce:transition-none ${
              snapshot.sparse
                ? 'fill-amber-500 dark:fill-amber-400'
                : 'fill-primary-500 dark:fill-primary-400'
            }`}
          />
          <text
            x={47}
            y={262}
            className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
          >
            {snapshot.bytes === 0
              ? 'no key yet · nothing allocated'
              : snapshot.sparse
                ? `offset ${SPARSE_OFFSET} forces ${SPARSE_BYTES - 1} zero bytes before it`
                : '1 byte = 8 bits · enough for offsets 0..7'}
          </text>

          <rect
            x={230}
            y={278}
            width={300}
            height={54}
            rx={12}
            strokeWidth={1.4}
            className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
              ones(snapshot.bits) > 0 ? 'ok' : 'idle',
            )}`}
          />
          <text
            x={380}
            y={299}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[10px] dark:fill-slate-300"
          >
            BITCOUNT active:today
          </text>
          <text
            x={380}
            y={320}
            textAnchor="middle"
            className={`font-mono text-[18px] font-bold ${
              ones(snapshot.bits) > 0
                ? 'fill-emerald-700 dark:fill-emerald-300'
                : 'fill-slate-400 dark:fill-slate-600'
            }`}
          >
            {ones(snapshot.bits)}
          </text>
        </>
      ) : null}

      {snapshot.kind === 'logic' ? (
        <>
          {(
            [
              {
                label: 'active:yesterday',
                bits: YESTERDAY,
                rowY: 96,
                markFor: (offset: number): Mark =>
                  YESTERDAY[offset] === 1 ? 'ok' : 'idle',
              },
              {
                label: 'active:today',
                bits: TODAY,
                rowY: 168,
                markFor: (offset: number): Mark =>
                  TODAY[offset] === 1 ? 'ok' : 'idle',
              },
            ] as const
          ).map((row) => (
            <g key={row.label}>
              <text
                x={CELL_X0}
                y={row.rowY - 8}
                className="fill-slate-600 font-mono text-[11px] font-bold dark:fill-slate-300"
              >
                {row.label}
              </text>
              <text
                x={713}
                y={row.rowY - 8}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                {`ones: ${ones(row.bits)}`}
              </text>
              {row.bits.map((bit, offset) => {
                const x = cellX(offset)
                return (
                  <g key={offset}>
                    <rect
                      x={x}
                      y={row.rowY}
                      width={CELL_W}
                      height={48}
                      rx={8}
                      strokeWidth={1.4}
                      className={boxClass(row.markFor(offset))}
                    />
                    <text
                      x={x + CELL_W / 2}
                      y={row.rowY + 31}
                      textAnchor="middle"
                      className={`font-mono text-[18px] font-bold ${
                        bit
                          ? 'fill-emerald-700 dark:fill-emerald-300'
                          : 'fill-slate-400 dark:fill-slate-600'
                      }`}
                    >
                      {bit}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}

          <rect
            x={348}
            y={224}
            width={64}
            height={24}
            rx={12}
            strokeWidth={1.4}
            className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
              snapshot.op ? 'active' : 'idle',
            )}`}
          />
          <text
            x={380}
            y={240}
            textAnchor="middle"
            className={`font-mono text-[11px] font-bold ${
              snapshot.op
                ? 'fill-primary-700 dark:fill-primary-300'
                : 'fill-slate-400 dark:fill-slate-500'
            }`}
          >
            {snapshot.op ?? 'op'}
          </text>

          <text
            x={CELL_X0}
            y={264}
            className={`font-mono text-[11px] font-bold ${
              snapshot.op
                ? 'fill-primary-700 dark:fill-primary-300'
                : 'fill-slate-500 dark:fill-slate-400'
            }`}
          >
            {snapshot.op ? snapshot.resultKey : 'result key'}
          </text>
          <text
            x={713}
            y={264}
            textAnchor="end"
            className={`font-mono text-[10px] ${
              snapshot.resultBits
                ? 'fill-primary-700 dark:fill-primary-300'
                : 'fill-slate-400 dark:fill-slate-500'
            }`}
          >
            {snapshot.resultBits
              ? `ones: ${ones(snapshot.resultBits)}`
              : 'waiting for BITOP'}
          </text>

          {TODAY.map((_, offset) => {
            const x = cellX(offset)
            if (!snapshot.resultBits) {
              return (
                <g key={offset}>
                  <rect
                    x={x}
                    y={272}
                    width={CELL_W}
                    height={48}
                    rx={8}
                    strokeWidth={1.2}
                    strokeDasharray="4 3"
                    className={boxClass('muted')}
                  />
                  <text
                    x={x + CELL_W / 2}
                    y={303}
                    textAnchor="middle"
                    className="fill-slate-400 font-mono text-[16px] font-bold dark:fill-slate-500"
                  >
                    ?
                  </text>
                </g>
              )
            }
            const bit = snapshot.resultBits[offset]
            return (
              <g key={offset}>
                <rect
                  x={x}
                  y={272}
                  width={CELL_W}
                  height={48}
                  rx={8}
                  strokeWidth={1.6}
                  className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                    resultRowMark(snapshot.resultBits, offset),
                  )}`}
                />
                <text
                  x={x + CELL_W / 2}
                  y={303}
                  textAnchor="middle"
                  className={`font-mono text-[18px] font-bold ${
                    bit
                      ? 'fill-primary-700 dark:fill-primary-300'
                      : 'fill-slate-400 dark:fill-slate-600'
                  }`}
                >
                  {bit}
                </text>
              </g>
            )
          })}

          <rect
            x={230}
            y={334}
            width={300}
            height={50}
            rx={12}
            strokeWidth={1.4}
            className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
              snapshot.resultBits ? 'ok' : 'idle',
            )}`}
          />
          <text
            x={380}
            y={354}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[10px] dark:fill-slate-300"
          >
            {snapshot.resultBits
              ? `BITCOUNT ${snapshot.resultKey}`
              : 'BITCOUNT result'}
          </text>
          <text
            x={380}
            y={375}
            textAnchor="middle"
            className={`font-mono text-[17px] font-bold ${
              snapshot.resultBits
                ? 'fill-emerald-700 dark:fill-emerald-300'
                : 'fill-slate-400 dark:fill-slate-600'
            }`}
          >
            {snapshot.resultBits ? ones(snapshot.resultBits) : '—'}
          </text>
        </>
      ) : null}

      {snapshot.kind === 'field' ? (
        <>
          {snapshot.values.map((value, index) => {
            const x = groupX(index)
            const mark: Mark =
              snapshot.focus === index ? snapshot.focusMark : 'idle'
            const bits = toBits(value, 4)
            return (
              <g key={index}>
                <rect
                  x={x}
                  y={96}
                  width={GROUP_W}
                  height={104}
                  rx={12}
                  strokeWidth={1.6}
                  className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                    mark,
                  )}`}
                />
                {bits.map((bit, bitIndex) => {
                  const bitX = x + 15 + bitIndex * 34
                  return (
                    <g key={bitIndex}>
                      <rect
                        x={bitX}
                        y={110}
                        width={28}
                        height={28}
                        rx={6}
                        strokeWidth={1.2}
                        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                          bit ? 'ok' : 'idle',
                        )}`}
                      />
                      <text
                        x={bitX + 14}
                        y={129}
                        textAnchor="middle"
                        className={`font-mono text-[12px] font-bold ${
                          bit
                            ? 'fill-emerald-700 dark:fill-emerald-300'
                            : 'fill-slate-400 dark:fill-slate-600'
                        }`}
                      >
                        {bit}
                      </text>
                    </g>
                  )
                })}
                <text
                  x={x + GROUP_W / 2}
                  y={170}
                  textAnchor="middle"
                  className={`font-mono text-[20px] font-bold ${
                    value > 0
                      ? 'fill-slate-800 dark:fill-slate-100'
                      : 'fill-slate-400 dark:fill-slate-600'
                  }`}
                >
                  {value}
                </text>
                <text
                  x={x + GROUP_W / 2}
                  y={190}
                  textAnchor="middle"
                  className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                >
                  {`#${index} · u4`}
                </text>
              </g>
            )
          })}

          {(() => {
            const allBits = snapshot.values.flatMap((value) => toBits(value, 4))
            const stored = allBits.some((bit) => bit === 1)
            const bytes = allBits.slice(0, 8)
            const tail = allBits.slice(8)
            return (
              <>
                <text
                  x={CELL_X0}
                  y={222}
                  className={`font-mono text-[11px] font-bold ${
                    stored
                      ? 'fill-slate-700 dark:fill-slate-200'
                      : 'fill-slate-400 dark:fill-slate-500'
                  }`}
                >
                  {stored
                    ? `tasks:today = ${bytes.join('')} ${tail.join('')}`
                    : 'tasks:today = —'}
                </text>
                <text
                  x={713}
                  y={222}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                >
                  {`STRLEN → ${stored ? 2 : 0} bytes`}
                </text>
              </>
            )
          })()}

          {(() => {
            const overflow = snapshot.overflow
            const mark: Mark = overflow ? OVERFLOW_MARK[overflow.mode] : 'idle'
            return (
              <>
                <rect
                  x={130}
                  y={244}
                  width={500}
                  height={88}
                  rx={14}
                  strokeWidth={1.5}
                  className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
                    mark,
                  )}`}
                />
                <text
                  x={152}
                  y={272}
                  className={`font-mono text-[12px] font-bold ${
                    overflow
                      ? 'fill-slate-900 dark:fill-slate-100'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {overflow ? `OVERFLOW ${overflow.mode}` : 'u4 · 4-bit unsigned'}
                </text>
                <text
                  x={608}
                  y={272}
                  textAnchor="end"
                  className={`font-mono text-[13px] font-bold ${
                    overflow?.mode === 'WRAP'
                      ? 'fill-amber-700 dark:fill-amber-300'
                      : overflow?.mode === 'FAIL'
                        ? 'fill-rose-700 dark:fill-rose-300'
                        : overflow
                          ? 'fill-emerald-700 dark:fill-emerald-300'
                          : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {overflow
                    ? OVERFLOW_RESULT[overflow.mode]
                    : 'range 0 .. 15'}
                </text>
                <text
                  x={152}
                  y={300}
                  className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                >
                  {overflow
                    ? OVERFLOW_NOTE[overflow.mode]
                    : 'width 4 bits · values 0000..1111'}
                </text>
                <text
                  x={152}
                  y={318}
                  className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
                >
                  {overflow
                    ? 'OVERFLOW only applies to operations inside the same command'
                    : 'OVERFLOW WRAP (default) · SAT · FAIL'}
                </text>
              </>
            )
          })()}
        </>
      ) : null}
    </ExplainerFrame>
  )
}
