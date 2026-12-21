import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Stage = 1 | 2
type CourierId = 'courier:1' | 'courier:2' | 'courier:3' | 'courier:4'

interface Point {
  lon: number
  lat: number
}

const COURIER_IDS: CourierId[] = [
  'courier:1',
  'courier:2',
  'courier:3',
  'courier:4',
]

const RESTAURANT: Point = { lon: 51.389, lat: 35.689 }

const COURIERS: Record<CourierId, Point> = {
  'courier:1': { lon: 51.389, lat: 35.699 },
  'courier:2': { lon: 51.389, lat: 35.666 },
  'courier:3': { lon: 51.402, lat: 35.692 },
  'courier:4': { lon: 51.368, lat: 35.68 },
}

const MOVED_COURIER_2: Point = { lon: 51.395, lat: 35.688 }

const EARTH_RADIUS_KM = 6372.797560856
const KM_PER_LAT = 111.19
const KM_PER_LON =
  111.32 * Math.cos((RESTAURANT.lat * Math.PI) / 180)
const SCALE = 50
const MAP_CX = 260
const MAP_CY = 260

function toRadians(value: number): number {
  return (value * Math.PI) / 180
}

function haversineKm(a: Point, b: Point): number {
  const dLat = toRadians(b.lat - a.lat)
  const dLon = toRadians(b.lon - a.lon)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h))
}

function project(point: Point): { x: number; y: number } {
  return {
    x: MAP_CX + (point.lon - RESTAURANT.lon) * KM_PER_LON * SCALE,
    y: MAP_CY - (point.lat - RESTAURANT.lat) * KM_PER_LAT * SCALE,
  }
}

const D_FROM_RESTAURANT: Record<CourierId, number> = {
  'courier:1': haversineKm(RESTAURANT, COURIERS['courier:1']),
  'courier:2': haversineKm(RESTAURANT, MOVED_COURIER_2),
  'courier:3': haversineKm(RESTAURANT, COURIERS['courier:3']),
  'courier:4': haversineKm(RESTAURANT, COURIERS['courier:4']),
}

const D_FROM_COURIER_1: Record<CourierId, number> = {
  'courier:1': 0,
  'courier:2': haversineKm(COURIERS['courier:1'], MOVED_COURIER_2),
  'courier:3': haversineKm(COURIERS['courier:1'], COURIERS['courier:3']),
  'courier:4': haversineKm(COURIERS['courier:1'], COURIERS['courier:4']),
}

const D_OLD_COURIER_2 = haversineKm(RESTAURANT, COURIERS['courier:2'])

function km(value: number): string {
  return value.toFixed(4)
}

interface Snapshot {
  stage: Stage
  command: string
  result: string
  resultMark: Mark
  positions: Partial<Record<CourierId, Point>>
  active?: CourierId
  activeMark?: Mark
  ghost?: Point
  centerId?: CourierId
  circle?: {
    radiusKm: number
    mark: Mark
    center: Point
  }
  distances?: Partial<Record<CourierId, number>>
  matches?: CourierId[]
  omitted?: CourierId[]
  outside?: CourierId[]
  caption: ReactNode
}

const SNAPSHOTS: Snapshot[] = [
  {
    stage: 1,
    command: 'ZCARD couriers',
    result: '(integer) 0',
    resultMark: 'idle',
    positions: {},
    caption: (
      <>
        کلید <Ltr>couriers</Ltr> هنوز وجود ندارد و <Ltr>ZCARD</Ltr> صفر
        برمی‌گرداند. هر عضو این کلید یک پیک است و بعداً با یک جفت مختصات پر
        می‌شود.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GEOADD couriers 51.3890 35.6990 "courier:1"',
    result: '(integer) 1',
    resultMark: 'active',
    positions: { 'courier:1': COURIERS['courier:1'] },
    active: 'courier:1',
    activeMark: 'active',
    caption: (
      <>
        <Ltr>GEOADD</Ltr> پیک ۱ را در فاصله <Ltr>{km(D_FROM_RESTAURANT['courier:1'])} km</Ltr> از
        رستوران ثبت کرد. ترتیب مختصات مهم است: <Ltr>51.3890</Ltr> طول جغرافیایی
        و <Ltr>35.6990</Ltr> عرض جغرافیایی. خروجی <Ltr>1</Ltr> یعنی یک عضو
        تازه اضافه شده است.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GEOADD couriers 51.3890 35.6660 "courier:2"',
    result: '(integer) 1',
    resultMark: 'active',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': COURIERS['courier:2'],
    },
    active: 'courier:2',
    activeMark: 'active',
    caption: (
      <>
        پیک ۲ با فاصله <Ltr>{km(D_OLD_COURIER_2)} km</Ltr> ثبت شد؛ هنوز بیرون
        از شعاع ۲ کیلومتری است. <Ltr>GEOADD</Ltr> فقط می‌نویسد و هیچ جست‌وجویی
        انجام نمی‌دهد.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GEOADD couriers 51.4020 35.6920 "courier:3"',
    result: '(integer) 1',
    resultMark: 'active',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': COURIERS['courier:2'],
      'courier:3': COURIERS['courier:3'],
    },
    active: 'courier:3',
    activeMark: 'active',
    caption: (
      <>
        پیک ۳ در <Ltr>{km(D_FROM_RESTAURANT['courier:3'])} km</Ltr> رستوران است.
        حالا سه عضو داریم و هر کدام یک <Ltr>score</Ltr> جدا در{' '}
        <Ltr>Sorted Set</Ltr> دارند.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GEOADD couriers 51.3680 35.6800 "courier:4"',
    result: '(integer) 1',
    resultMark: 'active',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': COURIERS['courier:2'],
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    active: 'courier:4',
    activeMark: 'active',
    caption: (
      <>
        پیک ۴ در <Ltr>{km(D_FROM_RESTAURANT['courier:4'])} km</Ltr> ثبت شد. هر{' '}
        <Ltr>GEOADD</Ltr> می‌تواند چند سه‌گانه مختصات و عضو را هم‌زمان بگیرد؛
        اینجا برای خوانایی جدا نوشتیم.
      </>
    ),
  },
  {
    stage: 1,
    command: 'GEOADD couriers CH 51.3950 35.6880 "courier:2"',
    result: '(integer) 1 · ZCARD 4',
    resultMark: 'warn',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': MOVED_COURIER_2,
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    active: 'courier:2',
    activeMark: 'warn',
    ghost: COURIERS['courier:2'],
    caption: (
      <>
        همان <Ltr>courier:2</Ltr> با مختصات تازه نوشته شد. <Ltr>GEOADD</Ltr>{' '}
        عضو موجود را به‌روزرسانی می‌کند و عضو تکراری نمی‌سازد. با <Ltr>CH</Ltr>{' '}
        خروجی <Ltr>1</Ltr> است چون یک مختصات تغییر کرده؛ بدون <Ltr>CH</Ltr>{' '}
        خروجی <Ltr>0</Ltr> بود، چون عضو تازه‌ای اضافه نشده. موقعیت قبلی را
        به‌صورت دایره خط‌چین می‌بینید.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'GEOSEARCH couriers FROMLONLAT 51.3890 35.6890 BYRADIUS 2 km ASC WITHDIST',
    result: '3 matches · nearest courier:2 0.5533 km',
    resultMark: 'ok',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': MOVED_COURIER_2,
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    ghost: COURIERS['courier:2'],
    circle: { radiusKm: 2, mark: 'active', center: RESTAURANT },
    distances: D_FROM_RESTAURANT,
    matches: ['courier:2', 'courier:1', 'courier:3'],
    outside: ['courier:4'],
    caption: (
      <>
        دایره <Ltr>2 km</Ltr> دور رستوران رسم شد. سه پیک داخل آن هستند:{' '}
        <Ltr>courier:2</Ltr> با <Ltr>{km(D_FROM_RESTAURANT['courier:2'])} km</Ltr>،{' '}
        <Ltr>courier:1</Ltr> با <Ltr>{km(D_FROM_RESTAURANT['courier:1'])} km</Ltr>{' '}
        و <Ltr>courier:3</Ltr> با{' '}
        <Ltr>{km(D_FROM_RESTAURANT['courier:3'])} km</Ltr>. <Ltr>ASC</Ltr>{' '}
        نتیجه‌ها را از نزدیک به دور مرتب کرد و <Ltr>WITHDIST</Ltr> فاصله را به
        همان واحد شعاع، یعنی کیلومتر، برگرداند. <Ltr>courier:4</Ltr> با{' '}
        <Ltr>{km(D_FROM_RESTAURANT['courier:4'])} km</Ltr> بیرون ماند.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'GEOSEARCH couriers FROMLONLAT 51.3890 35.6890 BYRADIUS 1 km ASC WITHDIST',
    result: '1 match · courier:2 0.5533 km',
    resultMark: 'ok',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': MOVED_COURIER_2,
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    ghost: COURIERS['courier:2'],
    circle: { radiusKm: 1, mark: 'warn', center: RESTAURANT },
    distances: D_FROM_RESTAURANT,
    matches: ['courier:2'],
    outside: ['courier:1', 'courier:3', 'courier:4'],
    caption: (
      <>
        شعاع را به <Ltr>1 km</Ltr> کم کردیم و فقط <Ltr>courier:2</Ltr> داخل
        ماند. <Ltr>courier:1</Ltr> با{' '}
        <Ltr>{km(D_FROM_RESTAURANT['courier:1'])} km</Ltr> و{' '}
        <Ltr>courier:3</Ltr> با{' '}
        <Ltr>{km(D_FROM_RESTAURANT['courier:3'])} km</Ltr> بیرون افتادند. مرز
        دایره بر اساس فاصله خط مستقیم است، نه مسیر خیابان.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'GEOSEARCH couriers FROMLONLAT 51.3890 35.6890 BYRADIUS 2 km COUNT 2 ASC WITHDIST',
    result: '2 matches · nearest courier:2 0.5533 km',
    resultMark: 'warn',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': MOVED_COURIER_2,
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    ghost: COURIERS['courier:2'],
    circle: { radiusKm: 2, mark: 'active', center: RESTAURANT },
    distances: D_FROM_RESTAURANT,
    matches: ['courier:2', 'courier:1'],
    omitted: ['courier:3'],
    outside: ['courier:4'],
    caption: (
      <>
        <Ltr>COUNT 2</Ltr> حداکثر دو نتیجه می‌دهد: <Ltr>courier:2</Ltr> و{' '}
        <Ltr>courier:1</Ltr>. <Ltr>courier:3</Ltr> با اینکه داخل دایره است،
        به‌خاطر سقف <Ltr>COUNT</Ltr> برنگشت. <Ltr>COUNT</Ltr> فیلتر فاصله نیست؛
        برای نزدیک‌ترین‌ها <Ltr>ASC</Ltr> را صریحاً بنویسید.
      </>
    ),
  },
  {
    stage: 2,
    command:
      'GEOSEARCH couriers FROMMEMBER "courier:1" BYRADIUS 2 km ASC WITHDIST',
    result: '3 matches · center courier:1',
    resultMark: 'ok',
    positions: {
      'courier:1': COURIERS['courier:1'],
      'courier:2': MOVED_COURIER_2,
      'courier:3': COURIERS['courier:3'],
      'courier:4': COURIERS['courier:4'],
    },
    ghost: COURIERS['courier:2'],
    centerId: 'courier:1',
    circle: {
      radiusKm: 2,
      mark: 'active',
      center: COURIERS['courier:1'],
    },
    distances: D_FROM_COURIER_1,
    matches: ['courier:1', 'courier:2', 'courier:3'],
    outside: ['courier:4'],
    caption: (
      <>
        با <Ltr>FROMMEMBER</Ltr> مرکز جست‌وجو را روی خود <Ltr>courier:1</Ltr>{' '}
        گذاشتیم. حالا فاصله‌ها نسبت به این پیک حساب می‌شوند: خودش{' '}
        <Ltr>0.0000 km</Ltr>، <Ltr>courier:2</Ltr> برابر{' '}
        <Ltr>{km(D_FROM_COURIER_1['courier:2'])} km</Ltr> و <Ltr>courier:3</Ltr>{' '}
        برابر <Ltr>{km(D_FROM_COURIER_1['courier:3'])} km</Ltr>.{' '}
        <Ltr>courier:4</Ltr> با <Ltr>{km(D_FROM_COURIER_1['courier:4'])} km</Ltr>{' '}
        بیرون است. مرکز می‌تواند یک مختصات یا یک عضو باشد؛ در هر دو حالت فاصله
        خط مستقیم است.
      </>
    ),
  },
]

const STAGE_START: Record<Stage, number> = {
  1: SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 1),
  2: SNAPSHOTS.findIndex((snapshot) => snapshot.stage === 2),
}

function dotClass(mark: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-500 stroke-emerald-700 dark:fill-emerald-400 dark:stroke-emerald-200'
    case 'active':
      return 'fill-primary-500 stroke-primary-700 dark:fill-primary-400 dark:stroke-primary-200'
    case 'warn':
      return 'fill-amber-500 stroke-amber-700 dark:fill-amber-400 dark:stroke-amber-200'
    case 'bad':
      return 'fill-rose-500 stroke-rose-700 dark:fill-rose-400 dark:stroke-rose-200'
    default:
      return 'fill-slate-300 stroke-slate-500 dark:fill-slate-700 dark:stroke-slate-400'
  }
}

function labelClass(mark: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-700 dark:fill-emerald-300'
    case 'bad':
      return 'fill-rose-700 dark:fill-rose-300'
    case 'warn':
      return 'fill-amber-700 dark:fill-amber-300'
    case 'active':
      return 'fill-primary-700 dark:fill-primary-300'
    default:
      return 'fill-slate-700 dark:fill-slate-200'
  }
}

function circleClass(mark: Mark): string {
  switch (mark) {
    case 'ok':
      return 'fill-emerald-50 stroke-emerald-500 dark:fill-emerald-950/40 dark:stroke-emerald-400'
    case 'warn':
      return 'fill-amber-50 stroke-amber-500 dark:fill-amber-950/40 dark:stroke-amber-400'
    default:
      return 'fill-primary-50 stroke-primary-500 dark:fill-primary-950/40 dark:stroke-primary-400'
  }
}

function markFor(snapshot: Snapshot, id: CourierId): Mark {
  if (snapshot.active === id) return snapshot.activeMark ?? 'active'
  if (snapshot.matches?.includes(id)) return 'ok'
  if (snapshot.omitted?.includes(id)) return 'warn'
  if (snapshot.outside?.includes(id)) return 'bad'
  return 'idle'
}

function subLabel(snapshot: Snapshot, id: CourierId): string | null {
  if (snapshot.centerId === id) return 'center'
  if (snapshot.omitted?.includes(id)) return 'COUNT limit'
  if (snapshot.outside?.includes(id)) return 'outside'
  if (snapshot.matches?.includes(id)) {
    const distance = snapshot.distances?.[id]
    return distance === undefined ? null : `${km(distance)} km`
  }
  return null
}

export function RedisGeospatialExplainer() {
  const [stepIndex, setStepIndex] = useState(0)
  const snapshot = SNAPSHOTS[stepIndex]
  const circleCenter = snapshot.circle
    ? project(snapshot.circle.center)
    : null
  const radiusPx = snapshot.circle
    ? snapshot.circle.radiusKm * SCALE
    : 0
  const memberCount = Object.keys(snapshot.positions).length

  function goTo(next: number) {
    setStepIndex(Math.max(0, Math.min(SNAPSHOTS.length - 1, next)))
  }

  return (
    <ExplainerFrame
      title="کدام پیک‌ها در شعاع رستوران هستند؟"
      step={stepIndex}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => goTo(stepIndex - 1)}
      onNext={() => goTo(stepIndex + 1)}
      onReset={() => goTo(0)}
      context={
        <span>
          key: couriers · center: 51.3890, 35.6890 · members: courier:1..4 ·
          unit: km
        </span>
      }
      stages={[
        {
          label: '۱ · نوشتن با GEOADD',
          active: snapshot.stage === 1,
          onSelect: () => goTo(STAGE_START[1]),
        },
        {
          label: '۲ · جست‌وجو با GEOSEARCH',
          active: snapshot.stage === 2,
          onSelect: () => goTo(STAGE_START[2]),
        },
      ]}
      figureLabel="نقشه گام‌به‌گام ذخیره موقعیت چهار پیک با GEOADD و جست‌وجوی شعاعی با GEOSEARCH در Redis؛ نمایش دایره جست‌وجو، فاصله هر پیک و نتیجه مرتب‌شده"
      viewBox="0 0 760 430"
      minWidth={680}
      footnote="موقعیت‌ها روی یک نقشه ساده و با مقیاس ثابت نمایش داده شده‌اند؛ نقشه خیابان نیست و شمال بالا است. فاصله‌ها با فرمول Haversine و همان مختصات واقعی محاسبه شده‌اند."
    >
      <text
        x={380}
        y={20}
        textAnchor="middle"
        className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-slate-100"
      >
        {snapshot.command}
      </text>
      <rect
        x={70}
        y={32}
        width={620}
        height={26}
        rx={13}
        strokeWidth={1.4}
        className={`transition-colors duration-500 motion-reduce:transition-none ${boxClass(
          snapshot.resultMark,
        )}`}
      />
      <text
        x={380}
        y={49}
        textAnchor="middle"
        className="fill-slate-800 font-mono text-[10px] font-bold dark:fill-slate-100"
      >
        {snapshot.result}
      </text>

      <rect
        x={16}
        y={86}
        width={500}
        height={330}
        rx={12}
        strokeWidth={1}
        className="fill-slate-50/60 stroke-slate-200 dark:fill-slate-950/40 dark:stroke-slate-800"
      />
      <text
        x={494}
        y={106}
        textAnchor="end"
        className="fill-slate-400 font-mono text-[9px] dark:fill-slate-500"
      >
        N ↑
      </text>

      {snapshot.circle && circleCenter ? (
        <g>
          <circle
            cx={circleCenter.x}
            cy={circleCenter.y}
            r={radiusPx}
            strokeWidth={2}
            strokeDasharray="6 4"
            className={`transition-colors duration-500 motion-reduce:transition-none ${circleClass(
              snapshot.circle.mark,
            )}`}
          />
          <text
            x={circleCenter.x}
            y={circleCenter.y - radiusPx - 8}
            textAnchor="middle"
            className="fill-slate-600 font-mono text-[10px] font-bold dark:fill-slate-300"
          >
            r = {snapshot.circle.radiusKm} km
          </text>
        </g>
      ) : null}

      <g>
        <circle
          cx={MAP_CX}
          cy={MAP_CY}
          r={10}
          strokeWidth={2}
          className="fill-white stroke-slate-900 dark:fill-slate-900 dark:stroke-slate-100"
        />
        <circle
          cx={MAP_CX}
          cy={MAP_CY}
          r={3}
          className="fill-slate-900 dark:fill-slate-100"
        />
        <text
          x={MAP_CX}
          y={MAP_CY + 26}
          textAnchor="middle"
          className="fill-slate-600 text-[10px] dark:fill-slate-300"
        >
          restaurant
        </text>
      </g>

      {snapshot.ghost ? (() => {
        const ghost = project(snapshot.ghost)
        return (
          <g>
            <circle
              cx={ghost.x}
              cy={ghost.y}
              r={7}
              fill="none"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              className="stroke-slate-400 dark:stroke-slate-500"
            />
            <text
              x={ghost.x + 12}
              y={ghost.y + 4}
              className="fill-slate-400 text-[9px] dark:fill-slate-500"
            >
              previous courier:2
            </text>
          </g>
        )
      })() : null}

      {COURIER_IDS.map((id) => {
        const point = snapshot.positions[id]
        if (!point) return null
        const position = project(point)
        const mark = markFor(snapshot, id)
        const distanceLabel = subLabel(snapshot, id)
        const labelOnRight = position.x < 430

        return (
          <g key={id}>
            {snapshot.centerId === id ? (
              <circle
                cx={position.x}
                cy={position.y}
                r={14}
                fill="none"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                className="stroke-primary-500 dark:stroke-primary-400"
              />
            ) : null}
            <circle
              cx={position.x}
              cy={position.y}
              r={8}
              strokeWidth={2}
              className={`transition-colors duration-500 motion-reduce:transition-none ${dotClass(
                mark,
              )}`}
            />
            <text
              x={labelOnRight ? position.x + 12 : position.x - 12}
              y={position.y + 4}
              textAnchor={labelOnRight ? 'start' : 'end'}
              className={`font-mono text-[11px] font-bold ${labelClass(mark)}`}
            >
              {id}
            </text>
            {distanceLabel ? (
              <text
                x={labelOnRight ? position.x + 12 : position.x - 12}
                y={position.y + 17}
                textAnchor={labelOnRight ? 'start' : 'end'}
                className={`font-mono text-[8px] ${labelClass(mark)}`}
              >
                {distanceLabel}
              </text>
            ) : null}
          </g>
        )
      })}

      <g>
        <path
          d="M40 398 H90"
          strokeWidth={2}
          className="stroke-slate-500 dark:stroke-slate-400"
        />
        <path
          d="M40 394 V402 M90 394 V402"
          strokeWidth={2}
          className="stroke-slate-500 dark:stroke-slate-400"
        />
        <text
          x={65}
          y={390}
          textAnchor="middle"
          className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
        >
          1 km
        </text>
      </g>

      <rect
        x={532}
        y={86}
        width={212}
        height={330}
        rx={12}
        strokeWidth={1}
        className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-800"
      />

      {snapshot.stage === 1 ? (
        <>
          <text
            x={548}
            y={110}
            className="fill-slate-500 font-mono text-[10px] font-bold dark:fill-slate-400"
          >
            ZCARD couriers
          </text>
          <text
            x={548}
            y={136}
            className="fill-slate-900 font-mono text-[20px] font-bold dark:fill-slate-100"
          >
            {memberCount}
          </text>
          <path
            d="M548 146 H728"
            strokeWidth={1}
            className="stroke-slate-200 dark:stroke-slate-700"
          />
          {COURIER_IDS.map((id, index) => {
            const point = snapshot.positions[id]
            if (!point) return null
            const y = 172 + index * 48
            const isActive = snapshot.active === id
            return (
              <g key={id}>
                <text
                  x={548}
                  y={y}
                  className={`font-mono text-[10px] font-bold ${
                    isActive
                      ? 'fill-primary-700 dark:fill-primary-300'
                      : 'fill-slate-700 dark:fill-slate-200'
                  }`}
                >
                  {id}
                </text>
                <text
                  x={548}
                  y={y + 14}
                  className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
                >
                  {point.lon.toFixed(4)}, {point.lat.toFixed(4)}
                </text>
                {isActive ? (
                  <text
                    x={728}
                    y={y}
                    textAnchor="end"
                    className={`font-mono text-[9px] font-bold ${
                      snapshot.activeMark === 'warn'
                        ? 'fill-amber-700 dark:fill-amber-300'
                        : 'fill-primary-700 dark:fill-primary-300'
                    }`}
                  >
                    {snapshot.activeMark === 'warn' ? 'updated' : 'added'}
                  </text>
                ) : null}
              </g>
            )
          })}
        </>
      ) : (
        <>
          <text
            x={548}
            y={110}
            className="fill-slate-500 font-mono text-[10px] font-bold dark:fill-slate-400"
          >
            GEOSEARCH · ASC · WITHDIST
          </text>
          <text
            x={548}
            y={136}
            className="fill-slate-900 font-mono text-[18px] font-bold dark:fill-slate-100"
          >
            {snapshot.matches?.length ?? 0} matches
          </text>
          <path
            d="M548 146 H728"
            strokeWidth={1}
            className="stroke-slate-200 dark:stroke-slate-700"
          />
          {snapshot.matches?.map((id, index) => {
            const y = 172 + index * 48
            return (
              <g key={`match-${id}`}>
                <text
                  x={548}
                  y={y}
                  className="fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300"
                >
                  {index + 1}
                </text>
                <text
                  x={562}
                  y={y}
                  className="fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300"
                >
                  {id}
                </text>
                <text
                  x={728}
                  y={y}
                  textAnchor="end"
                  className="fill-emerald-700 font-mono text-[9px] dark:fill-emerald-300"
                >
                  {km(snapshot.distances?.[id] ?? 0)} km
                </text>
                <text
                  x={562}
                  y={y + 14}
                  className="fill-emerald-600 font-mono text-[8px] dark:fill-emerald-400"
                >
                  inside
                </text>
              </g>
            )
          })}
          {snapshot.omitted?.map((id, index) => {
            const y =
              172 + ((snapshot.matches?.length ?? 0) + index) * 48
            return (
              <g key={`omitted-${id}`}>
                <text
                  x={548}
                  y={y}
                  className="fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-300"
                >
                  —
                </text>
                <text
                  x={562}
                  y={y}
                  className="fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-300"
                >
                  {id}
                </text>
                <text
                  x={728}
                  y={y}
                  textAnchor="end"
                  className="fill-amber-700 font-mono text-[9px] dark:fill-amber-300"
                >
                  {km(snapshot.distances?.[id] ?? 0)} km
                </text>
                <text
                  x={562}
                  y={y + 14}
                  className="fill-amber-600 font-mono text-[8px] dark:fill-amber-400"
                >
                  COUNT limit
                </text>
              </g>
            )
          })}
          {snapshot.outside?.map((id, index) => {
            const y =
              172 +
              ((snapshot.matches?.length ?? 0) +
                (snapshot.omitted?.length ?? 0) +
                index) *
                48
            return (
              <g key={`outside-${id}`}>
                <text
                  x={548}
                  y={y}
                  className="fill-rose-700 font-mono text-[10px] font-bold dark:fill-rose-300"
                >
                  —
                </text>
                <text
                  x={562}
                  y={y}
                  className="fill-rose-700 font-mono text-[10px] font-bold dark:fill-rose-300"
                >
                  {id}
                </text>
                <text
                  x={728}
                  y={y}
                  textAnchor="end"
                  className="fill-rose-700 font-mono text-[9px] dark:fill-rose-300"
                >
                  {km(snapshot.distances?.[id] ?? 0)} km
                </text>
                <text
                  x={562}
                  y={y + 14}
                  className="fill-rose-600 font-mono text-[8px] dark:fill-rose-400"
                >
                  outside
                </text>
              </g>
            )
          })}
          <text
            x={548}
            y={398}
            className="fill-slate-400 font-mono text-[8px] dark:fill-slate-500"
          >
            distances in km · straight line
          </text>
        </>
      )}
    </ExplainerFrame>
  )
}
