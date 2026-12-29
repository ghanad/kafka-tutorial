import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type BackupPoint = 'none' | '11:00' | '11:10'

type StripKind = 'drop' | 'gap20' | 'gap10' | 'rto105' | 'rto135' | 'queue' | 'rule'

interface Snapshot {
  caption: ReactNode
  backup: BackupPoint
  gapMin: number | null
  rpoPass: boolean | null
  detectMin: number | null
  restoreMin: number | null
  rtoPass: boolean | null
  strip: StripKind
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        ساعت <Ltr className="font-mono">11:20</Ltr> دستور اشتباه{' '}
        <Ltr className="font-mono">DROP PARTITION</Ltr> روی جدول{' '}
        <Ltr className="font-mono">Replicated</Ltr> اجرا می‌شود. هر دو نسخه با موفقیت
        حذف را انجام می‌دهند؛ چون حذف هم تکرار می‌شود، هر دو نسخه سالم‌اند ولی هر دو
        داده را از دست داده‌اند.
      </>
    ),
    backup: 'none',
    gapMin: null,
    rpoPass: null,
    detectMin: null,
    restoreMin: null,
    rtoPass: null,
    strip: 'drop',
  },
  {
    caption: (
      <>
        آخرین نقطه بازیابی سالم <Ltr className="font-mono">11:00</Ltr> است، یعنی ۲۰
        دقیقه قبل از حذف. پس شکاف داده{' '}
        <Ltr className="font-mono">11:20 − 11:00 = 20 min</Ltr> است که از سقف{' '}
        <Ltr className="font-mono">RPO 15 min</Ltr> بیشتر است: هدف RPO نقض شده، حتی
        اگر بازگردانی خیلی سریع انجام شود.
      </>
    ),
    backup: '11:00',
    gapMin: 20,
    rpoPass: false,
    detectMin: null,
    restoreMin: null,
    rtoPass: null,
    strip: 'gap20',
  },
  {
    caption: (
      <>
        اگر نقطه بازیابی جدیدتر <Ltr className="font-mono">11:10</Ltr> در دسترس باشد،
        شکاف <Ltr className="font-mono">11:20 − 11:10 = 10 min</Ltr> و کمتر از{' '}
        <Ltr className="font-mono">15 min</Ltr> می‌شود، پس RPO رعایت می‌شود. با این
        حال هنوز ۱۰ دقیقه داده گم شده است؛ RPO فقط حد مجاز را تعیین می‌کند، نه صفر
        کردن از دست رفتن داده را.
      </>
    ),
    backup: '11:10',
    gapMin: 10,
    rpoPass: true,
    detectMin: null,
    restoreMin: null,
    rtoPass: null,
    strip: 'gap10',
  },
  {
    caption: (
      <>
        برای RTO، تشخیص و تصمیم‌گیری ۱۵ دقیقه و بازگردانی و بررسی نتیجه ۹۰ دقیقه طول
        می‌کشد: <Ltr className="font-mono">15 + 90 = 105 min</Ltr> که از سقف{' '}
        <Ltr className="font-mono">RTO 120 min</Ltr> کمتر است، پس RTO رعایت می‌شود و
        گزارش‌ها تا ساعت ۱۳:۰۵ دوباره قابل استفاده‌اند.
      </>
    ),
    backup: '11:10',
    gapMin: 10,
    rpoPass: true,
    detectMin: 15,
    restoreMin: 90,
    rtoPass: true,
    strip: 'rto105',
  },
  {
    caption: (
      <>
        اگر تشخیص و تصمیم‌گیری به ۴۵ دقیقه کش بیاید، کل زمان به{' '}
        <Ltr className="font-mono">45 + 90 = 135 min</Ltr> می‌رسد که از{' '}
        <Ltr className="font-mono">120 min</Ltr> بیشتر است و RTO نقض می‌شود. RTO فقط
        بازگردانی فایل نیست؛ تشخیص، تصمیم، بازگردانی و بررسی نتیجه را با هم می‌بلعد.
      </>
    ),
    backup: '11:10',
    gapMin: 10,
    rpoPass: true,
    detectMin: 45,
    restoreMin: 90,
    rtoPass: false,
    strip: 'rto135',
  },
  {
    caption: (
      <>
        اگر یک صف مستقل هنوز همه رخدادهای بعد از بکاپ را داشته باشد، بازپخش آن‌ها
        می‌تواند شکاف را پر کند؛ به شرط اینکه بدانیم کدام رخدادها قبلاً در بکاپ
        بوده‌اند تا تکراری وارد جدول نشود (
        <Ltr className="font-mono">dedup / idempotency</Ltr>). در این سناریو چنین صفی
        نداریم.
      </>
    ),
    backup: '11:00',
    gapMin: 20,
    rpoPass: null,
    detectMin: 15,
    restoreMin: 90,
    rtoPass: true,
    strip: 'queue',
  },
  {
    caption: (
      <>
        قاعده: پیش از حادثه، حد مجاز داده از دست‌رفته (
        <Ltr className="font-mono">RPO</Ltr>) و زمان بازگشت به وضعیت قابل استفاده (
        <Ltr className="font-mono">RTO</Ltr>) را تعریف کنید و بازگردانی را واقعاً
        تمرین کنید. تکرار نسخه فقط خرابی را پوشش می‌دهد، نه حذف منطقی را.
      </>
    ),
    backup: '11:10',
    gapMin: 10,
    rpoPass: true,
    detectMin: 15,
    restoreMin: 90,
    rtoPass: true,
    strip: 'rule',
  },
]

const TL_X = 40
const TL_W = 600
const TL_Y = 96
const START_MIN = 600
const SPAN_MIN = 220
const PX_PER_MIN = TL_W / SPAN_MIN

const tx = (clockMinutes: number) => TL_X + (clockMinutes - START_MIN) * PX_PER_MIN

const X_10 = tx(600)
const X_1100 = tx(660)
const X_1110 = tx(670)
const X_1120 = tx(680)
const X_1305 = tx(785)
const X_1335 = tx(815)
const X_END = tx(820)

const RPO_X = 40
const RPO_W = 272
const RPO_SCALE = RPO_W / 24
const RPO_LIMIT_X = RPO_X + 15 * RPO_SCALE

const RTO_X = 360
const RTO_W = 280
const RTO_SCALE = RTO_W / 135
const RTO_LIMIT_X = RTO_X + 120 * RTO_SCALE

function panelMark(pass: boolean | null, pending: boolean): 'ok' | 'bad' | 'warn' | 'idle' {
  if (pass === true) return 'ok'
  if (pass === false) return 'bad'
  return pending ? 'warn' : 'idle'
}

export function ClickhouseRecoveryExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  const backupX =
    snapshot.backup === '11:00' ? X_1100 : snapshot.backup === '11:10' ? X_1110 : null
  const gapColorClass =
    snapshot.rpoPass === true
      ? 'fill-emerald-300 stroke-emerald-500 dark:fill-emerald-800/70 dark:stroke-emerald-400'
      : snapshot.rpoPass === false
        ? 'fill-rose-300 stroke-rose-500 dark:fill-rose-900/70 dark:stroke-rose-400'
        : 'fill-amber-300 stroke-amber-500 dark:fill-amber-800/70 dark:stroke-amber-400'
  const gapTextClass =
    snapshot.rpoPass === true
      ? 'fill-emerald-700 dark:fill-emerald-300'
      : snapshot.rpoPass === false
        ? 'fill-rose-700 dark:fill-rose-300'
        : 'fill-amber-700 dark:fill-amber-300'

  const detectWidth = snapshot.detectMin !== null ? snapshot.detectMin * PX_PER_MIN : 0
  const restoreWidth = snapshot.restoreMin !== null ? snapshot.restoreMin * PX_PER_MIN : 0
  const hasRto = snapshot.detectMin !== null && snapshot.restoreMin !== null
  const rtoTotalMin =
    snapshot.detectMin !== null && snapshot.restoreMin !== null
      ? snapshot.detectMin + snapshot.restoreMin
      : null

  const startActiveColor = snapshot.rpoPass === false ? 'rose' : snapshot.rpoPass === null ? 'amber' : 'emerald'

  return (
    <ExplainerFrame
      title="هر دو نسخه سالم‌اند، اما چرا داده نداریم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="خط زمانی حذف پارتیشن و نقاط بازیابی و شکاف داده و مقایسه RPO و RTO"
      viewBox="0 0 680 408"
      minWidth={620}
      context={
        <span>
          DROP at 11:20 · replica table · backup 11:00 / 11:10 · RPO ≤ 15 min · RTO ≤ 120 min
        </span>
      }
      footnote="این سناریو عمداً ساده است؛ در عمل زمان‌ها را با تمرین بازیابی واقعی اندازه بگیرید."
    >
      <line
        x1={TL_X}
        y1={TL_Y}
        x2={X_END}
        y2={TL_Y}
        strokeWidth={1.4}
        className="stroke-slate-300 dark:stroke-slate-700"
      />
      {[
        { x: X_10, label: '10:00' },
        { x: X_1305, label: '13:05' },
        { x: X_1335, label: '13:35' },
      ].map((tick) => (
        <g key={tick.label}>
          <line
            x1={tick.x}
            y1={TL_Y}
            x2={tick.x}
            y2={TL_Y + 6}
            strokeWidth={1.2}
            className="stroke-slate-400 dark:stroke-slate-500"
          />
          <text
            x={tick.x}
            y={126}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            {tick.label}
          </text>
        </g>
      ))}

      {snapshot.backup !== 'none' ? (
        <line
          x1={X_1100}
          y1={68}
          x2={X_1100}
          y2={110}
          strokeWidth={snapshot.backup === '11:00' ? 2 : 1.2}
          strokeDasharray={snapshot.backup === '11:00' ? undefined : '3 3'}
          className={
            snapshot.backup === '11:00'
              ? startActiveColor === 'rose'
                ? 'stroke-rose-500 dark:stroke-rose-400'
                : startActiveColor === 'amber'
                  ? 'stroke-amber-500 dark:stroke-amber-400'
                  : 'stroke-emerald-500 dark:stroke-emerald-400'
              : 'stroke-slate-300 dark:stroke-slate-700'
          }
        />
      ) : null}
      {snapshot.backup === '11:10' ? (
        <line
          x1={X_1110}
          y1={58}
          x2={X_1110}
          y2={110}
          strokeWidth={2}
          className="stroke-emerald-500 dark:stroke-emerald-400"
        />
      ) : null}
      {snapshot.backup === 'none' ? (
        <>
          <line
            x1={X_1100}
            y1={68}
            x2={X_1100}
            y2={110}
            strokeWidth={1.2}
            strokeDasharray="3 3"
            className="stroke-slate-300 dark:stroke-slate-700"
          />
          <line
            x1={X_1110}
            y1={58}
            x2={X_1110}
            y2={110}
            strokeWidth={1.2}
            strokeDasharray="3 3"
            className="stroke-slate-300 dark:stroke-slate-700"
          />
        </>
      ) : null}

      {snapshot.backup !== 'none' ? (
        <>
          <text
            x={X_1100}
            y={62}
            textAnchor="middle"
            fontSize={9.5}
            className={
              snapshot.backup === '11:00'
                ? startActiveColor === 'rose'
                  ? 'fill-rose-600 font-mono dark:fill-rose-400'
                  : startActiveColor === 'amber'
                    ? 'fill-amber-600 font-mono dark:fill-amber-400'
                    : 'fill-emerald-600 font-mono dark:fill-emerald-400'
                : 'fill-slate-400 font-mono dark:fill-slate-500'
            }
          >
            11:00
          </text>
          <text
            x={X_1110}
            y={50}
            textAnchor="middle"
            fontSize={9.5}
            className={
              snapshot.backup === '11:10'
                ? 'fill-emerald-600 font-mono dark:fill-emerald-400'
                : 'fill-slate-400 font-mono dark:fill-slate-500'
            }
          >
            11:10
          </text>
        </>
      ) : null}

      {snapshot.backup !== 'none' && backupX !== null ? (
        <>
          <rect
            x={backupX}
            y={85}
            width={X_1120 - backupX}
            height={22}
            rx={4}
            strokeWidth={1}
            className={gapColorClass}
          />
          <text
            x={270}
            y={126}
            fontSize={9.5}
            fontWeight={700}
            className={`${gapTextClass} font-mono`}
          >
            gap = {snapshot.gapMin} min
          </text>
        </>
      ) : null}

      <line
        x1={X_1120}
        y1={66}
        x2={X_1120}
        y2={160}
        strokeWidth={1.6}
        strokeDasharray="4 3"
        className="stroke-rose-500 dark:stroke-rose-400"
      />
      <circle cx={X_1120} cy={TL_Y} r={5} className="fill-rose-500 dark:fill-rose-400" />
      <text
        x={270}
        y={58}
        fontSize={10}
        fontWeight={700}
        className="fill-rose-600 font-mono dark:fill-rose-400"
      >
        DROP 11:20
      </text>

      {hasRto ? (
        <>
          <rect
            x={X_1120}
            y={132}
            width={detectWidth}
            height={18}
            className="fill-amber-400 dark:fill-amber-500"
          />
          <rect
            x={X_1120 + detectWidth}
            y={132}
            width={restoreWidth}
            height={18}
            className="fill-primary-500 dark:fill-primary-400"
          />
          <text
            x={X_1120 + detectWidth / 2}
            y={145}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-slate-900 font-mono dark:fill-slate-950"
          >
            {snapshot.detectMin}m
          </text>
          <text
            x={X_1120 + detectWidth + restoreWidth / 2}
            y={145}
            textAnchor="middle"
            fontSize={9}
            className="fill-white font-mono dark:fill-slate-900"
          >
            {snapshot.restoreMin}m
          </text>
          <line
            x1={X_1120 + 120 * PX_PER_MIN}
            y1={126}
            x2={X_1120 + 120 * PX_PER_MIN}
            y2={154}
            strokeWidth={1.4}
            strokeDasharray="4 3"
            className="stroke-amber-600 dark:stroke-amber-400"
          />
          <text
            x={X_1120 + 120 * PX_PER_MIN}
            y={167}
            textAnchor="middle"
            fontSize={8.5}
            className="fill-amber-700 font-mono dark:fill-amber-300"
          >
            limit 120
          </text>
        </>
      ) : null}

      <rect
        x={24}
        y={172}
        width={304}
        height={124}
        rx={8}
        strokeWidth={1.4}
        className={boxClass(panelMark(snapshot.rpoPass, snapshot.gapMin !== null))}
      />
      <text x={40} y={192} fontSize={11} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        RPO ≤ 15 min
      </text>
      <rect x={RPO_X} y={216} width={RPO_W} height={24} rx={6} className="fill-slate-200 dark:fill-slate-800" />
      {snapshot.gapMin !== null ? (
        <rect
          x={RPO_X}
          y={216}
          width={snapshot.gapMin * RPO_SCALE}
          height={24}
          rx={6}
          className={
            snapshot.rpoPass === true
              ? 'fill-emerald-500 dark:fill-emerald-400'
              : snapshot.rpoPass === false
                ? 'fill-rose-500 dark:fill-rose-400'
                : 'fill-amber-400 dark:fill-amber-500'
          }
        />
      ) : null}
      <line
        x1={RPO_LIMIT_X}
        y1={208}
        x2={RPO_LIMIT_X}
        y2={248}
        strokeWidth={1.4}
        strokeDasharray="4 3"
        className="stroke-amber-600 dark:stroke-amber-400"
      />
      <text x={RPO_LIMIT_X} y={204} textAnchor="middle" fontSize={8.5} className="fill-amber-700 font-mono dark:fill-amber-300">
        15
      </text>
      <text x={40} y={262} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
        gap = {snapshot.gapMin !== null ? `${snapshot.gapMin} min` : '—'}
      </text>
      <text
        x={312}
        y={262}
        textAnchor="end"
        fontSize={10}
        fontWeight={700}
        className={
          snapshot.rpoPass === true
            ? 'fill-emerald-700 dark:fill-emerald-300'
            : snapshot.rpoPass === false
              ? 'fill-rose-700 dark:fill-rose-300'
              : snapshot.gapMin !== null
                ? 'fill-amber-700 dark:fill-amber-300'
                : 'fill-slate-400 dark:fill-slate-500'
        }
      >
        {snapshot.rpoPass === true
          ? 'رعایت شده'
          : snapshot.rpoPass === false
            ? 'نقض شده'
            : snapshot.gapMin !== null
              ? 'وابسته به صف'
              : '—'}
      </text>
      <text x={40} y={282} fontSize={9.5} className="fill-slate-600 dark:fill-slate-300">
        {snapshot.strip === 'drop'
          ? 'هنوز نقطه بازیابی انتخاب نشده است.'
          : snapshot.strip === 'gap20'
            ? '۱۱:۰۰ تا ۱۱:۲۰ برابر ۲۰ دقیقه، بیش از حد مجاز.'
            : snapshot.strip === 'gap10'
              ? '۱۰ دقیقه گم است، ولی در محدوده ۱۵ دقیقه.'
              : snapshot.strip === 'queue'
                ? 'صف مستقل می‌تواند همین ۲۰ دقیقه را پوشش دهد.'
                : '۱۰ دقیقه گم است، ولی RPO رعایت شده.'}
      </text>

      <rect
        x={344}
        y={172}
        width={312}
        height={124}
        rx={8}
        strokeWidth={1.4}
        className={boxClass(panelMark(snapshot.rtoPass, hasRto))}
      />
      <text x={360} y={192} fontSize={11} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        RTO ≤ 120 min
      </text>
      <rect x={RTO_X} y={216} width={RTO_W} height={24} rx={6} className="fill-slate-200 dark:fill-slate-800" />
      {hasRto ? (
        <>
          <rect
            x={RTO_X}
            y={216}
            width={(snapshot.detectMin ?? 0) * RTO_SCALE}
            height={24}
            rx={6}
            className="fill-amber-400 dark:fill-amber-500"
          />
          <rect
            x={RTO_X + (snapshot.detectMin ?? 0) * RTO_SCALE}
            y={216}
            width={(snapshot.restoreMin ?? 0) * RTO_SCALE}
            height={24}
            className="fill-primary-500 dark:fill-primary-400"
          />
        </>
      ) : null}
      <line
        x1={RTO_LIMIT_X}
        y1={208}
        x2={RTO_LIMIT_X}
        y2={248}
        strokeWidth={1.4}
        strokeDasharray="4 3"
        className="stroke-amber-600 dark:stroke-amber-400"
      />
      <text x={RTO_LIMIT_X} y={204} textAnchor="middle" fontSize={8.5} className="fill-amber-700 font-mono dark:fill-amber-300">
        120
      </text>
      <text x={360} y={262} fontSize={10} className="fill-slate-700 font-mono dark:fill-slate-200">
        {rtoTotalMin !== null
          ? `${snapshot.detectMin} + ${snapshot.restoreMin} = ${rtoTotalMin} min`
          : 'time = —'}
      </text>
      <text
        x={640}
        y={262}
        textAnchor="end"
        fontSize={10}
        fontWeight={700}
        className={
          snapshot.rtoPass === true
            ? 'fill-emerald-700 dark:fill-emerald-300'
            : snapshot.rtoPass === false
              ? 'fill-rose-700 dark:fill-rose-300'
              : 'fill-slate-400 dark:fill-slate-500'
        }
      >
        {snapshot.rtoPass === true ? 'رعایت شده' : snapshot.rtoPass === false ? 'نقض شده' : '—'}
      </text>
      <text x={360} y={282} fontSize={9.5} className="fill-slate-600 dark:fill-slate-300">
        {rtoTotalMin === null
          ? 'هنوز اندازه‌گیری نشده است.'
          : rtoTotalMin > 120
            ? 'تشخیص ۴۵ + بازگردانی ۹۰ = ۱۳۵ دقیقه، بیش از ۱۲۰.'
            : 'تشخیص ۱۵ + بازگردانی ۹۰ = ۱۰۵ دقیقه.'}
      </text>

      <rect
        x={24}
        y={304}
        width={632}
        height={100}
        rx={8}
        strokeWidth={1.3}
        className={boxClass(
          snapshot.strip === 'drop' || snapshot.strip === 'gap20' || snapshot.strip === 'rto135'
            ? 'bad'
            : snapshot.strip === 'queue'
              ? 'warn'
              : 'ok',
        )}
      />

      {snapshot.strip === 'drop' ? (
        <>
          <rect x={40} y={318} width={150} height={46} rx={6} strokeWidth={1.2} className={boxClass('bad')} />
          <text x={115} y={337} textAnchor="middle" fontSize={10} className="fill-slate-900 font-mono dark:fill-slate-100">
            replica 1
          </text>
          <text x={115} y={354} textAnchor="middle" fontSize={9} className="fill-rose-700 dark:fill-rose-300">
            پارتیشن حذف شد
          </text>
          <rect x={202} y={318} width={150} height={46} rx={6} strokeWidth={1.2} className={boxClass('bad')} />
          <text x={277} y={337} textAnchor="middle" fontSize={10} className="fill-slate-900 font-mono dark:fill-slate-100">
            replica 2
          </text>
          <text x={277} y={354} textAnchor="middle" fontSize={9} className="fill-rose-700 dark:fill-rose-300">
            پارتیشن حذف شد
          </text>
          <text x={372} y={336} fontSize={10.5} fontWeight={700} className="fill-rose-700 dark:fill-rose-300">
            حذف منطقی روی هر دو عضو تکرار شد.
          </text>
          <text x={372} y={358} fontSize={10} className="fill-slate-700 dark:fill-slate-200">
            هر دو نسخه سالم‌اند، ولی داده‌ای ندارند.
          </text>
          <text x={372} y={380} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            تکرار نسخه در برابر حذف اشتباهی کمکی نمی‌کند.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'gap20' ? (
        <>
          <text x={40} y={336} fontSize={11} className="fill-rose-700 font-mono dark:fill-rose-300">
            11:20 − 11:00 = 20 min &gt; RPO 15 min
          </text>
          <text x={40} y={360} fontSize={10.5} fontWeight={700} className="fill-rose-700 dark:fill-rose-300">
            نقض RPO، حتی اگر بازگردانی خیلی سریع باشد.
          </text>
          <text x={40} y={382} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            بازگردانی سریع سرعت را درست می‌کند، ولی ۲۰ دقیقه داده را برنمی‌گرداند.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'gap10' ? (
        <>
          <text x={40} y={336} fontSize={11} className="fill-emerald-700 font-mono dark:fill-emerald-300">
            11:20 − 11:10 = 10 min ≤ RPO 15 min
          </text>
          <text x={40} y={360} fontSize={10.5} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
            رعایت RPO، ولی ۱۰ دقیقه داده هنوز گم است.
          </text>
          <text x={40} y={382} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            هدف RPO یعنی همین حد مجاز؛ نه اینکه هیچ داده‌ای از دست نرود.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'rto105' ? (
        <>
          <text x={40} y={336} fontSize={11} className="fill-emerald-700 font-mono dark:fill-emerald-300">
            detect 15 + restore 90 = 105 min ≤ RTO 120 min
          </text>
          <text x={40} y={360} fontSize={10.5} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
            رعایت شد؛ گزارش‌ها تا ساعت ۱۳:۰۵ دوباره قابل استفاده‌اند.
          </text>
          <text x={40} y={382} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            مهلت RTO شامل تشخیص، تصمیم‌گیری، بازگردانی و بررسی نتیجه است.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'rto135' ? (
        <>
          <text x={40} y={336} fontSize={11} className="fill-rose-700 font-mono dark:fill-rose-300">
            detect 45 + restore 90 = 135 min &gt; RTO 120 min
          </text>
          <text x={40} y={360} fontSize={10.5} fontWeight={700} className="fill-rose-700 dark:fill-rose-300">
            نقض شد؛ ۴۵ دقیقه تشخیص + ۹۰ دقیقه بازگردانی = ۱۳۵ دقیقه.
          </text>
          <text x={40} y={382} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            کندی در تشخیص و تصمیم هم داخل مهلت RTO حساب می‌شود.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'queue' ? (
        <>
          <rect x={40} y={316} width={150} height={40} rx={6} strokeWidth={1.2} className={boxClass('idle')} />
          <text x={115} y={340} textAnchor="middle" fontSize={9.5} className="fill-slate-900 font-mono dark:fill-slate-100">
            backup 11:00
          </text>
          <path d="M192 336 L226 336" fill="none" strokeDasharray="4 3" strokeWidth={1.5} className={edgeClass(true)} />
          <rect x={228} y={316} width={166} height={40} rx={6} strokeWidth={1.2} className={boxClass('warn')} />
          <text x={311} y={340} textAnchor="middle" fontSize={9.5} className="fill-slate-900 font-mono dark:fill-slate-100">
            queue 11:00→11:20
          </text>
          <path d="M396 336 L430 336" fill="none" strokeDasharray="4 3" strokeWidth={1.5} className={edgeClass(true)} />
          <rect x={432} y={316} width={180} height={40} rx={6} strokeWidth={1.2} className={boxClass('ok')} />
          <text x={522} y={340} textAnchor="middle" fontSize={9.5} className="fill-slate-900 font-mono dark:fill-slate-100">
            replay + dedup
          </text>
          <text x={40} y={378} fontSize={9.5} className="fill-slate-700 dark:fill-slate-200">
            بازپخش فقط وقتی امن است که بدانیم کدام رخدادها قبلاً در بکاپ بوده‌اند.
          </text>
          <text x={40} y={394} fontSize={9.5} className="fill-slate-600 dark:fill-slate-300">
            در این سناریو صف مستقل نداریم و replay ممکن نیست.
          </text>
        </>
      ) : null}

      {snapshot.strip === 'rule' ? (
        <>
          <text x={40} y={332} fontSize={10.5} fontWeight={700} className="fill-emerald-700 dark:fill-emerald-300">
            حد مجاز داده از دست‌رفته و زمان بازگشت را از قبل تعریف کنید.
          </text>
          <text x={40} y={356} fontSize={10} className="fill-slate-700 dark:fill-slate-200">
            بازگردانی را واقعاً تمرین و زمان‌سنجی کنید؛ فرض نکنید که کار می‌کند.
          </text>
          <text x={40} y={380} fontSize={10} className="fill-slate-600 dark:fill-slate-300">
            تکرار نسخه در برابر حذف منطقی محافظت نمی‌کند؛ بکاپ مستقل لازم است.
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
