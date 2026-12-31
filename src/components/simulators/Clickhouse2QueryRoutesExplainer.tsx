import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'routes' | 'view' | 'rule'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  focus: number
}

const ROUTES = [
  {
    report: 'داشبورد مدیریتی',
    table: 'جدول تجمیعی روزانه',
    detail: 'امروز ناقص و دیروز کامل جدا برچسب می‌خورند · شرط تاریخ روی کلید',
  },
  {
    report: 'گزارش نظارتی ماهانه',
    table: 'همان جدول روزانه',
    detail: 'مرز صریح ماه کامل + GROUP BY کانال و نوع',
  },
  {
    report: 'روند هفتگی میانگین',
    table: 'همان جدول روزانه (ویو هفتگی)',
    detail: 'میانگین وزنی sum(amount_sum) / sum(tx_count) · جدول هفتگی به تعویق',
  },
  {
    report: 'جست‌وجوی یک تراکنش',
    table: 'tx_id: هستهٔ تراکنش · مشتری: tx_by_customer',
    detail: 'کد ملی در سامانهٔ هویت به customer_id ترجمه می‌شود',
  },
  {
    report: 'رفتار مشتری سه‌ماهه',
    table: 'جدول تجمیعی مشتری و ماه',
    detail: 'customer_id + سه ماه کامل تقویمی · بازسازی از tx_state',
  },
  {
    report: 'جزئیات استثنایی',
    table: 'جدول وضعیت tx_state',
    detail: 'شرط شعبه و روز همخوان با ORDER BY · ستون محدود + دلیل',
  },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        مسیر نهایی کوئری‌ها باید صریح نوشته شود تا بعداً کسی وسوسه نشود از جدول
        اشتباه بخواند. شش مسیر داریم: پنج پرسش و یک استثنا. صفحهٔ زیر نقشهٔ گزارش به
        جدول است؛ در گام‌های بعد هر مسیر و سپس ویوهای گزارش را جدا می‌بینیم.
      </>
    ),
    mode: 'routes',
    focus: -1,
  },
  {
    caption: (
      <>
        داشبورد مدیریتی از جدول تجمیعی روزانه می‌خواند، با شرط تاریخ روی کلید
        پارتیشن. پرسش مقایسه با روز قبل را می‌خواهد، اما امروز ناقص و دیروز کامل
        است؛ بانک این دو را جدا برچسب می‌زند تا کاهش کاذب دیده نشود. اگر مقایسهٔ
        هم‌ساعت لازم شود، دانه‌بندی ساعتی یا کوئری جداگانه تصمیم جدیدی است.
      </>
    ),
    mode: 'routes',
    focus: 0,
  },
  {
    caption: (
      <>
        گزارش ماهانه هم از همان جدول روزانه می‌خواند، با بازهٔ صریح (مثلاً ماه کامل
        تقویمی قبل در <Ltr>Asia/Tehran</Ltr>) و گروه‌بندی روی کانال و نوع. این
        همان چیزی است که نشان داد جدول تجمیعی ماهانه لازم نیست: جمع روزانه‌ها، جمع
        ماهانه را می‌دهد.
      </>
    ),
    mode: 'routes',
    focus: 1,
  },
  {
    caption: (
      <>
        روند هفتگی از جدول روزانه می‌آید و میانگین را از جمع و شمارش حساب می‌کند:{' '}
        <Ltr>sum(amount_sum) / sum(tx_count)</Ltr>. جدول تجمیعی هفتگی فعلاً ساخته
        نمی‌شود؛ فقط اگر اندازه‌گیری نشان داد خواندن روزانه از هدف زمانی یا سقف هزینه
        عبور می‌کند، با شاهد بازنگری می‌شود. تعریف شروع هفته هم باید با تقویم بانک
        یکی باشد.
      </>
    ),
    mode: 'routes',
    focus: 2,
  },
  {
    caption: (
      <>
        جست‌وجوی تراکنش دو الگوی متفاوت دارد. جست‌وجوی <Ltr>tx_id</Ltr> در هستهٔ
        تراکنش <Ltr>PostgreSQL</Ltr> انجام می‌شود که مرجع و ایندکس‌شده است؛ جست‌وجوی
        مشتری با کد ملی در سامانهٔ هویت به <Ltr>customer_id</Ltr> ترجمه می‌شود و در
        صورت نیاز از جدول نازک <Ltr>tx_by_customer</Ltr> با کلید{' '}
        <Ltr>(customer_id, tx_time)</Ltr> می‌خواند. کد ملی در تحلیل تکثیر نمی‌شود و
        یک کلید مشترک برای هر دو مسیر وجود ندارد.
      </>
    ),
    mode: 'routes',
    focus: 3,
  },
  {
    caption: (
      <>
        گزارش رفتاری مشتری از جدول تجمیعی مشتری و ماه می‌خواند که با{' '}
        <Ltr>customer_id</Ltr> از <Ltr>tx_state</Ltr> و فقط با وضعیت{' '}
        <Ltr>success</Ltr> بازسازی می‌شود. چون تعداد مشتری‌ها و ماه‌ها محدود است،
        گزارش سه‌ماهه بدون لمس تاریخچه یا جدول وضعیت ساخته می‌شود.
      </>
    ),
    mode: 'routes',
    focus: 4,
  },
  {
    caption: (
      <>
        جدول وضعیت فقط برای موارد استثنایی و جزئیات مجاز است؛ مثلاً کارشناس پشتیبانی
        که فهرست تراکنش‌های یک روز یک شعبه را می‌خواهد. برای این هم شرط شعبه و روز
        را می‌گذارد که با <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> همخوان است و
        ستون‌های محدود را انتخاب می‌کند، نه <Ltr>SELECT *</Ltr>. تاریخچه برای
        حسابرسی و بازبینی نسخه‌هاست، نه داشبورد روزمره.
      </>
    ),
    mode: 'routes',
    focus: 5,
  },
  {
    caption: (
      <>
        ابزار عملی برای پایدار ماندن این مسیر: ویوهای سطح گزارش (ویو معمولی، نه{' '}
        <Ltr>Materialized View</Ltr>) روی جدول‌های تجمیعی. این ویوها نام و ستون‌های
        گزارش را ثابت و معنادار می‌کنند؛ کوئری داشبورد از یک ویوی ساده می‌خواند و
        اگر دانه‌بندی جدول عوض شد، فقط ویو تغییر می‌کند، نه ده‌ها کوئری. ویو باید
        دقیقاً با قرارداد «فقط وضعیت موفق» و مرزهای زمانی یکی باشد.
      </>
    ),
    mode: 'view',
    focus: -1,
  },
  {
    caption: (
      <>
        قانون تیم: هر کوئری جدید ابتدا باید بگوید از کدام جدول می‌خواند و چرا. اگر
        جواب «جدول وضعیت» یا «تاریخچه» بود، باید دلیلش در توضیح بیاید. همین یک عادت
        هم سرعت گزارش را نگه می‌دارد و هم هنگام تغییر ساختار جدول، اثر تغییر را
        قابل پیش‌بینی می‌کند.
      </>
    ),
    mode: 'rule',
    focus: -1,
  },
]

export function Clickhouse2QueryRoutesExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="هر گزارش از کدام جدول می‌خواند و چرا؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="نقشهٔ مسیر پنج پرسش بانک آرین و یک استثنا به جدول‌های تجمیعی، جدول وضعیت، جدول نازک مشتری و هستهٔ تراکنش"
      viewBox="0 0 680 420"
      minWidth={640}
      context={
        <span>
          گزارش ← جدول مقصد · مرزها در Asia/Tehran · ویوهای سطح گزارش روی جدول‌های تجمیعی
        </span>
      }
      footnote="نام ویوها ساده‌سازی شده است؛ اصل، صریح بودن مسیر هر گزارش، تعریف یکسان بازه‌ها و دلیل انتخاب جدول است."
    >
      <text x={20} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        گزارش
      </text>
      <text x={164} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        جدول مقصد
      </text>
      <text x={370} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        شرط و نکته
      </text>

      {ROUTES.map((route, index) => {
        const focused = snapshot.mode === 'routes' && snapshot.focus === index
        const mark: Mark =
          snapshot.mode === 'rule'
            ? index === 5
              ? 'warn'
              : 'muted'
            : focused
              ? index === 5
                ? 'warn'
                : 'ok'
              : 'muted'
        const dim = !focused
        const y = 34 + index * 44
        return (
          <g key={route.report}>
            <rect x={18} y={y} width={644} height={36} rx={7} strokeWidth={focused ? 1.6 : 0.9} className={boxClass(mark)} />
            <text x={30} y={y + 22} fontSize={8} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-900 dark:fill-slate-50'}>
              {route.report}
            </text>
            <path d={`M 152 ${y + 18} L 166 ${y + 18}`} strokeWidth={focused ? 1.6 : 1} strokeDasharray="4 3" className={edgeClass(focused)} />
            <text x={172} y={y + 22} fontSize={7.3} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-primary-700 dark:fill-primary-300'}>
              {route.table}
            </text>
            <text x={378} y={y + 22} fontSize={6.9} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}>
              {route.detail}
            </text>
          </g>
        )
      })}

      <rect
        x={18}
        y={308}
        width={644}
        height={46}
        rx={8}
        strokeWidth={snapshot.mode === 'view' ? 1.6 : 1}
        className={boxClass(snapshot.mode === 'view' ? 'active' : 'muted')}
      />
      <text x={32} y={328} fontSize={8.3} fontWeight={700} className={snapshot.mode === 'view' ? 'fill-slate-900 dark:fill-slate-50' : 'fill-slate-500 dark:fill-slate-400'}>
        ویوی سطح گزارش: نام و ستون‌های گزارش را ثابت می‌کند (ویوی معمولی، نه Materialized View)
      </text>
      <text x={32} y={344} fontSize={7.4} className={snapshot.mode === 'view' ? 'fill-slate-600 dark:fill-slate-300' : 'fill-slate-400 dark:fill-slate-500'}>
        اگر دانه‌بندی جدول عوض شود، فقط تعریف ویو تغییر می‌کند؛ ده‌ها کوئری دست‌نخورده می‌مانند.
      </text>

      <rect
        x={18}
        y={360}
        width={644}
        height={46}
        rx={8}
        strokeWidth={snapshot.mode === 'rule' ? 1.6 : 1}
        className={boxClass(snapshot.mode === 'rule' ? 'warn' : 'muted')}
      />
      <text x={32} y={380} fontSize={8.3} fontWeight={700} className={snapshot.mode === 'rule' ? 'fill-amber-800 dark:fill-amber-200' : 'fill-slate-500 dark:fill-slate-400'}>
        قانون تیم: هر کوئری جدید بگوید از کدام جدول می‌خواند و چرا
      </text>
      <text x={32} y={396} fontSize={7.4} className={snapshot.mode === 'rule' ? 'fill-slate-700 dark:fill-slate-200' : 'fill-slate-400 dark:fill-slate-500'}>
        جدول وضعیت یا تاریخچه فقط برای جزئیات استثنایی یا حسابرسی، با شرط همخوان با ORDER BY و ستون محدود.
      </text>
    </ExplainerFrame>
  )
}
