import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'primary' | 'copy' | 'insight' | 'columnar'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  reportTitle: string
  reportTime: string
  scanLabel: string
  queuePct: number
  latency: string
  statusLine: string
  primaryMark: Mark
  reportMark: Mark
  rightTitle: string
  rightSub: string
  rightMark: Mark
  rightLine1: string
  rightLine2: string
  rightBarPct: number | null
  rightBarMark: Mark
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        بانک آرین ده شعبه دارد و روزانه حدود ۴ میلیون تراکنش تولید می‌کند.
        همه‌چیز در <Ltr>PostgreSQL</Ltr> است: مشتری، حساب، تراکنش و لاگ
        درخواست‌ها. ثبت تراکنش و استعلام موجودی با تأخیر چند میلی‌ثانیه‌ای انجام
        می‌شود و فعلاً مشکلی نیست.
      </>
    ),
    mode: 'primary',
    reportTitle: 'درخواستی در جریان نیست',
    reportTime: '—',
    scanLabel: '—',
    queuePct: 4,
    latency: '12 ms',
    statusLine: 'ثبت تراکنش روان است',
    primaryMark: 'ok',
    reportMark: 'muted',
    rightTitle: 'کپی گزارش‌ها',
    rightSub: 'هنوز ساخته نشده',
    rightMark: 'muted',
    rightLine1: '',
    rightLine2: '',
    rightBarPct: null,
    rightBarMark: 'idle',
  },
  {
    caption: (
      <>
        اولین درخواست گزارش ساده است: گردش روزانهٔ هر شعبه روی جدولی با ۱۰
        میلیون ردیف. کوئری چند ثانیه طول می‌کشد و کسی شکایت نمی‌کند؛ چون هنوز
        گزارش سنگینی به هستهٔ تراکنشی تحمیل نشده است.
      </>
    ),
    mode: 'primary',
    reportTitle: 'گردش روزانهٔ هر شعبه',
    reportTime: 'چند ثانیه',
    scanLabel: '10M rows',
    queuePct: 12,
    latency: '15 ms',
    statusLine: 'ثبت تراکنش روان است',
    primaryMark: 'active',
    reportMark: 'active',
    rightTitle: 'کپی گزارش‌ها',
    rightSub: 'هنوز ساخته نشده',
    rightMark: 'muted',
    rightLine1: '',
    rightLine2: '',
    rightBarPct: null,
    rightBarMark: 'idle',
  },
  {
    caption: (
      <>
        دو ماه بعد، گزارش یک‌ساله به تفکیک نوع کارت، ساعت و شعبه خواسته می‌شود.
        همین کوئری ۳ دقیقه طول می‌کشد و در ساعات شلوغی منابع سرور اصلی را می‌خورد؛
        ثبت تراکنش پشت صف می‌ماند. اینجا جملهٔ مدیر بانک قانون می‌شود: «گزارش
        نباید مشتری را پشت صف نگه دارد.»
      </>
    ),
    mode: 'primary',
    reportTitle: 'نمودار یک‌ساله به تفکیک کارت، ساعت و شعبه',
    reportTime: '۳ دقیقه',
    scanLabel: '10M rows',
    queuePct: 92,
    latency: '≈ 2 s',
    statusLine: 'ثبت تراکنش پشت گزارش منتظر است',
    primaryMark: 'warn',
    reportMark: 'bad',
    rightTitle: 'کپی گزارش‌ها',
    rightSub: 'هنوز ساخته نشده',
    rightMark: 'muted',
    rightLine1: '',
    rightLine2: '',
    rightBarPct: null,
    rightBarMark: 'idle',
  },
  {
    caption: (
      <>
        تیم <Ltr>DevOps</Ltr> یک کپی از <Ltr>PostgreSQL</Ltr> می‌سازد و گزارش‌ها
        را به آن منتقل می‌کند. فشار از هستهٔ بانک برداشته می‌شود و ثبت تراکنش
        دوباره روان می‌شود؛ ولی مسئلهٔ حجم داده هنوز حل نشده است.
      </>
    ),
    mode: 'copy',
    reportTitle: 'گزارش یک‌ساله روی کپی',
    reportTime: '۳ دقیقه',
    scanLabel: '10M rows',
    queuePct: 8,
    latency: '12 ms',
    statusLine: 'هستهٔ تراکنشی از گزارش جدا شد',
    primaryMark: 'ok',
    reportMark: 'active',
    rightTitle: 'کپی PostgreSQL',
    rightSub: 'فقط گزارش‌ها',
    rightMark: 'active',
    rightLine1: 'growth: 80 GB / month',
    rightLine2: '',
    rightBarPct: 28,
    rightBarMark: 'active',
  },
  {
    caption: (
      <>
        هر ماه حدود ۸۰ گیگابایت لاگ و تراکنش اضافه می‌شود. روی کپی، ایندکس‌ها
        بزرگ و کند می‌شوند و حذف داده‌های قدیمی به کوئری چندساعته تبدیل می‌شود
        که خودش به دیسک فشار می‌آورد. کپی بار را جدا کرد اما الگوی ذخیره‌سازی را
        عوض نکرد.
      </>
    ),
    mode: 'copy',
    reportTitle: 'گزارش یک‌ساله روی کپی',
    reportTime: 'کندتر از قبل',
    scanLabel: '10M rows',
    queuePct: 8,
    latency: '12 ms',
    statusLine: 'هستهٔ تراکنشی از گزارش جدا شد',
    primaryMark: 'ok',
    reportMark: 'warn',
    rightTitle: 'کپی PostgreSQL',
    rightSub: 'فقط گزارش‌ها',
    rightMark: 'warn',
    rightLine1: 'growth: 80 GB / month',
    rightLine2: 'cleanup old data: hours',
    rightBarPct: 76,
    rightBarMark: 'warn',
  },
  {
    caption: (
      <>
        برگردیم به نکتهٔ اصلی: کوئری‌های گزارش با کاری که{' '}
        <Ltr>PostgreSQL</Ltr> برای آن ساخته شده فرق دارند. گزارش‌ها دنبال پیدا
        کردن یا ویرایش یک ردیف خاص نیستند؛ می‌خواهند روی میلیون‌ها ردیف فقط چند
        ستون را بخوانند و جمع بزنند. (اصلاح وضعیت تراکنش در هسته جای خودش است و
        باید نسخه‌دار به لایهٔ تحلیلی برسد.)
      </>
    ),
    mode: 'insight',
    reportTitle: 'گزارش یک‌ساله روی کپی',
    reportTime: '۳ دقیقه',
    scanLabel: '10M rows',
    queuePct: 8,
    latency: '12 ms',
    statusLine: 'هستهٔ تراکنشی از گزارش جدا شد',
    primaryMark: 'idle',
    reportMark: 'active',
    rightTitle: 'کپی PostgreSQL',
    rightSub: 'گزارش‌ها اینجا هستند',
    rightMark: 'idle',
    rightLine1: 'growth: 80 GB / month',
    rightLine2: 'cleanup old data: hours',
    rightBarPct: 76,
    rightBarMark: 'warn',
  },
  {
    caption: (
      <>
        پاسخ ساختاری این است: هستهٔ تراکنشی سر جای خودش بماند و تحلیل به موتور
        ستونی سپرده شود. موتور ستونی داده را ستون‌به‌ستون و فشرده نگه می‌دارد و
        فقط ستون‌های لازم را می‌خواند؛ این الگو برای جمع‌زدن روی حجم زیاد
        مناسب‌تر است، اما کافی‌بودن و سرعتش را باید با بار نمایندهٔ خودتان سنجید.
      </>
    ),
    mode: 'columnar',
    reportTitle: 'گزارش‌ها روی موتور ستونی',
    reportTime: 'چند ثانیه',
    scanLabel: 'only needed columns',
    queuePct: 6,
    latency: '12 ms',
    statusLine: 'هستهٔ تراکنشی دست‌نخورده می‌ماند',
    primaryMark: 'ok',
    reportMark: 'ok',
    rightTitle: 'موتور ستونی',
    rightSub: 'ClickHouse — فقط تحلیل',
    rightMark: 'ok',
    rightLine1: 'read only needed columns',
    rightLine2: 'background merges',
    rightBarPct: null,
    rightBarMark: 'idle',
  },
]

function queueFill(pct: number): string {
  if (pct >= 80) return 'fill-rose-500 dark:fill-rose-400'
  if (pct >= 40) return 'fill-amber-500 dark:fill-amber-400'
  return 'fill-emerald-500 dark:fill-emerald-400'
}

export function Clickhouse2BankExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]
  const queueWidth = (292 * snapshot.queuePct) / 100
  const rightBarWidth = snapshot.rightBarPct !== null ? (184 * snapshot.rightBarPct) / 100 : 0
  const isInsight = snapshot.mode === 'insight'

  return (
    <ExplainerFrame
      title="چرا گزارش‌گیری روی PostgreSQL به بحران تبدیل شد؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="جریان تراکنش‌های ده شعبه به PostgreSQL و سپس انتقال گزارش‌ها به کپی و موتور ستونی"
      viewBox="0 0 680 360"
      minWidth={620}
      context={
        <span>
          Bank Arian · 10 branches · 4M tx/day · PostgreSQL · report copy · ClickHouse
        </span>
      }
      footnote="سناریوی آموزشی خیالی است. مقادیر تأخیر و صف نمونه‌اند و اعداد درس (۱۰ شعبه، ۴ میلیون تراکنش در روز، ۱۰ میلیون ردیف، ۳ دقیقه، ۸۰ گیگابایت در ماه) فرض‌های سناریو هستند، نه اندازه‌گیری واقعی."
    >
      <text
        x={78}
        y={34}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        نوشتن تراکنش‌ها
      </text>

      <rect
        x={18}
        y={54}
        width={120}
        height={96}
        rx={8}
        strokeWidth={1.4}
        className={boxClass(snapshot.primaryMark === 'warn' ? 'warn' : 'idle')}
      />
      <text
        x={78}
        y={80}
        textAnchor="middle"
        fontSize={12}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        ۱۰ شعبه
      </text>
      <text
        x={78}
        y={104}
        textAnchor="middle"
        fontSize={11}
        className="fill-slate-600 font-mono dark:fill-slate-300"
      >
        4M tx/day
      </text>
      <text
        x={78}
        y={128}
        textAnchor="middle"
        fontSize={9}
        className="fill-slate-500 dark:fill-slate-400"
      >
        mobile + web + branches
      </text>

      <path
        d="M138 102 L194 102"
        fill="none"
        strokeDasharray="4 3"
        strokeWidth={2}
        className={
          snapshot.primaryMark === 'warn'
            ? 'stroke-rose-500 dark:stroke-rose-400'
            : 'stroke-emerald-500 dark:stroke-emerald-400'
        }
      />

      <rect
        x={198}
        y={42}
        width={200}
        height={138}
        rx={10}
        strokeWidth={1.6}
        className={boxClass(snapshot.primaryMark)}
      />
      <text
        x={298}
        y={66}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        PostgreSQL اصلی
      </text>
      <text
        x={298}
        y={86}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        هستهٔ تراکنشی · چیدمان ردیفی
      </text>
      <text
        x={216}
        y={114}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        writes: 4,000,000 / day
      </text>
      <text
        x={216}
        y={134}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        point reads + updates
      </text>
      <text
        x={216}
        y={154}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        reports compete with writes
      </text>

      <rect
        x={446}
        y={42}
        width={216}
        height={138}
        rx={10}
        strokeWidth={1.6}
        className={boxClass(snapshot.rightMark)}
      />
      <text
        x={554}
        y={66}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        {snapshot.rightTitle}
      </text>
      <text
        x={554}
        y={86}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        {snapshot.rightSub}
      </text>
      {snapshot.rightLine1 ? (
        <text
          x={462}
          y={116}
          fontSize={10}
          className="fill-slate-700 font-mono dark:fill-slate-200"
        >
          {snapshot.rightLine1}
        </text>
      ) : null}
      {snapshot.rightBarPct !== null ? (
        <>
          <rect
            x={462}
            y={128}
            width={184}
            height={12}
            rx={6}
            className="fill-slate-200 dark:fill-slate-800"
          />
          <rect
            x={462}
            y={128}
            width={rightBarWidth}
            height={12}
            rx={6}
            className={
              snapshot.rightBarMark === 'warn'
                ? 'fill-amber-500 dark:fill-amber-400'
                : 'fill-primary-500 dark:fill-primary-400'
            }
          />
        </>
      ) : null}
      {snapshot.rightLine2 ? (
        <text
          x={462}
          y={162}
          fontSize={10}
          className={
            snapshot.rightBarMark === 'warn'
              ? 'fill-amber-600 font-mono dark:fill-amber-400'
              : 'fill-slate-700 font-mono dark:fill-slate-200'
          }
        >
          {snapshot.rightLine2}
        </text>
      ) : null}

      <rect
        x={18}
        y={212}
        width={300}
        height={124}
        rx={10}
        strokeWidth={1.4}
        className={boxClass(snapshot.reportMark)}
      />
      <text
        x={168}
        y={234}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        درخواست گزارش
      </text>
      <text
        x={168}
        y={260}
        textAnchor="middle"
        fontSize={10}
        className="fill-slate-700 dark:fill-slate-200"
      >
        {snapshot.reportTitle}
      </text>
      <text
        x={34}
        y={288}
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        duration:
      </text>
      <text
        x={302}
        y={288}
        textAnchor="end"
        fontSize={11}
        fontWeight={700}
        className={
          snapshot.reportMark === 'bad'
            ? 'fill-rose-600 font-mono dark:fill-rose-400'
            : 'fill-slate-800 font-mono dark:fill-slate-100'
        }
      >
        {snapshot.reportTime}
      </text>
      <text
        x={34}
        y={312}
        fontSize={10}
        className="fill-slate-500 dark:fill-slate-400"
      >
        scan:
      </text>
      <text
        x={302}
        y={312}
        textAnchor="end"
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        {snapshot.scanLabel}
      </text>

      {isInsight ? (
        <>
          <rect
            x={338}
            y={212}
            width={324}
            height={124}
            rx={10}
            strokeWidth={1.4}
            className={boxClass('idle')}
          />
          <text
            x={500}
            y={234}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            الگوی دسترسی بانک
          </text>
          <rect
            x={354}
            y={246}
            width={292}
            height={34}
            rx={6}
            strokeWidth={1.2}
            className={boxClass('muted')}
          />
          <text
            x={500}
            y={267}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-500 dark:fill-slate-400"
          >
            پیدا کردن یا ویرایش یک ردیف خاص
          </text>
          <rect
            x={354}
            y={288}
            width={292}
            height={34}
            rx={6}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={500}
            y={309}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-800 dark:fill-slate-100"
          >
            خواندن چند ستون و جمع‌زدن روی میلیون‌ها ردیف
          </text>
        </>
      ) : (
        <>
          <rect
            x={338}
            y={212}
            width={324}
            height={124}
            rx={10}
            strokeWidth={1.4}
            className={boxClass(snapshot.primaryMark)}
          />
          <text
            x={500}
            y={234}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            صف ثبت تراکنش
          </text>
          <rect
            x={354}
            y={246}
            width={292}
            height={16}
            rx={8}
            className="fill-slate-200 dark:fill-slate-800"
          />
          <rect
            x={354}
            y={246}
            width={queueWidth}
            height={16}
            rx={8}
            className={queueFill(snapshot.queuePct)}
          />
          <text
            x={500}
            y={286}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            tx latency: {snapshot.latency}
          </text>
          <text
            x={500}
            y={312}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-600 dark:fill-slate-300"
          >
            {snapshot.statusLine}
          </text>
        </>
      )}
    </ExplainerFrame>
  )
}
