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
    detail: 'شرط تاریخ روی کلید پارتیشن · میلی‌ثانیه',
  },
  {
    report: 'گزارش نظارتی ماهانه',
    table: 'همان جدول روزانه',
    detail: 'بازهٔ بلندتر + GROUP BY کانال و نوع',
  },
  {
    report: 'روند هفتگی میانگین',
    table: 'جدول تجمیعی هفتگی',
    detail: 'میانگین از sum(amount) / sum(count)',
  },
  {
    report: 'جست‌وجوی یک تراکنش',
    table: 'جدول ثانویه',
    detail: 'کد ملی + بازهٔ محدود زمان',
  },
  {
    report: 'رفتار مشتری سه‌ماهه',
    table: 'جدول تجمیعی مشتری و ماه',
    detail: 'از جدول ثانویه · کوچک و سریع',
  },
  {
    report: 'جزئیات استثنایی',
    table: 'جدول خام',
    detail: 'شرط شعبه و روز همخوان با ORDER BY · ستون محدود',
  },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        مسیر نهایی کوئری‌ها باید صریح نوشته شود تا بعداً کسی وسوسه نشود از جدول
        اشتباه بخواند. شش مسیر داریم: پنج گزارش و یک استثنا. صفحهٔ زیر نقشهٔ گزارش
        به جدول است؛ در گام‌های بعد هر مسیر را جدا می‌بینیم.
      </>
    ),
    mode: 'routes',
    focus: -1,
  },
  {
    caption: (
      <>
        داشبورد مدیریتی از جدول تجمیعی روزانه می‌خواند، با شرط تاریخ که روی کلید
        پارتیشن همان جدول است. چون جدول فقط چند صد هزار ردیف دارد و شرط تاریخ
        پارتیشن‌ها را هرس می‌کند، پاسخ در حد میلی‌ثانیه است.
      </>
    ),
    mode: 'routes',
    focus: 0,
  },
  {
    caption: (
      <>
        گزارش ماهانه هم از همان جدول روزانه می‌خواند، اما با بازهٔ تاریخ طولانی‌تر و
        گروه‌بندی روی کانال و نوع. این مسیر همان چیزی است که نشان داد جدول تجمیعی
        دوم لازم نیست: جمع روزانه‌ها، جمع ماهانه را می‌دهد.
      </>
    ),
    mode: 'routes',
    focus: 1,
  },
  {
    caption: (
      <>
        روند هفتگی از جدول تجمیعی هفتگی می‌خواند و میانگین را از جمع و شمارش حساب
        می‌کند. هیچ‌وقت میانگین ذخیره‌شده را دوباره میانگین نمی‌گیریم، چون
        <Ltr>avg(avg)</Ltr> با میانگین کل برابر نیست.
      </>
    ),
    mode: 'routes',
    focus: 2,
  },
  {
    caption: (
      <>
        جست‌وجوی تراکنش از جدول ثانویه می‌خواند، با شرط کد ملی و بازهٔ محدود زمان.
        کلید مرتب‌سازی این جدول <Ltr>(national_id, tx_time)</Ltr> است، پس هم شرط کد
        ملی و هم بازهٔ زمان روی پیشوند کلید می‌نشیند.
      </>
    ),
    mode: 'routes',
    focus: 3,
  },
  {
    caption: (
      <>
        گزارش رفتاری مشتری از جدول تجمیعی مشتری و ماه می‌خواند. این جدول از جدول
        ثانویه پر می‌شود و چون تعداد مشتری‌ها و ماه‌ها محدود است، گزارش سه‌ماهه
        بدون لمس جدول خام ساخته می‌شود.
      </>
    ),
    mode: 'routes',
    focus: 4,
  },
  {
    caption: (
      <>
        جدول خام فقط برای موارد استثنایی و جزئیات مجاز است؛ مثلاً کارشناس پشتیبانی
        که فهرست تراکنش‌های یک روز یک شعبه را می‌خواهد. برای این هم شرط شعبه و روز
        را می‌گذارد که با <Ltr>ORDER BY</Ltr> جدول اصلی همخوان است و ستون‌های محدود
        انتخاب می‌کند، نه <Ltr>SELECT *</Ltr>.
      </>
    ),
    mode: 'routes',
    focus: 5,
  },
  {
    caption: (
      <>
        ابزار عملی برای پایدار ماندن این مسیر: ویوهای سطح گزارش (ویو معمولی، نه
        <Ltr>Materialized View</Ltr>) روی جدول‌های تجمیعی. این ویوها نام و ستون‌های
        گزارش را ثابت و معنادار می‌کنند؛ کوئری داشبورد از یک ویوی ساده می‌خواند و
        اگر دانه‌بندی جدول عوض شد، فقط ویو تغییر می‌کند، نه ده‌ها کوئری.
      </>
    ),
    mode: 'view',
    focus: -1,
  },
  {
    caption: (
      <>
        قانون تیم: هر کوئری جدید ابتدا باید بگوید از کدام جدول می‌خواند و چرا. اگر
        جواب «جدول خام» بود، باید دلیلش در توضیح بیاید. همین یک عادت، هم سرعت گزارش
        را نگه می‌دارد و هم هنگام تغییر ساختار جدول، اثر تغییر را قابل پیش‌بینی
        می‌کند.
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
      figureLabel="نقشهٔ مسیر شش گزارش بانک آرین به جدول‌های تجمیعی، جدول ثانویه و جدول خام"
      viewBox="0 0 680 420"
      minWidth={640}
      context={
        <span>
          گزارش ← جدول مقصد · ویوهای سطح گزارش روی جدول‌های تجمیعی
        </span>
      }
      footnote="نام ویوها ساده‌سازی شده است؛ اصل، صریح بودن مسیر هر گزارش و دلیل انتخاب جدول است."
    >
      <text x={20} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        گزارش
      </text>
      <text x={206} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        جدول مقصد
      </text>
      <text x={374} y={24} fontSize={8} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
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
              : snapshot.mode === 'routes'
                ? 'muted'
                : 'muted'
        const dim = !focused
        const y = 34 + index * 44
        return (
          <g key={route.report}>
            <rect x={18} y={y} width={644} height={36} rx={7} strokeWidth={focused ? 1.6 : 0.9} className={boxClass(mark)} />
            <text x={30} y={y + 22} fontSize={8} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-900 dark:fill-slate-50'}>
              {route.report}
            </text>
            <path d={`M 196 ${y + 18} L 214 ${y + 18}`} strokeWidth={focused ? 1.6 : 1} strokeDasharray="4 3" className={edgeClass(focused)} />
            <text x={220} y={y + 22} fontSize={7.8} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-primary-700 dark:fill-primary-300'}>
              {route.table}
            </text>
            <text x={384} y={y + 22} fontSize={7.2} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}>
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
        ویوی سطح گزارش: نام و ستون‌های گزارش را ثابت می‌کند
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
        اگر جواب «جدول خام» بود، دلیلش نوشته می‌شود؛ فقط برای جزئیات استثنایی با شرط همخوان با ORDER BY.
      </text>
    </ExplainerFrame>
  )
}
