import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode = 'overview' | 'monitor' | 'incident' | 'maintenance' | 'config'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  focus: number
}

const MONITORING = [
  {
    title: 'سطح داده',
    lines: ['شغل تطبیق شبانه با تعریف یکسان', 'منبع رسمی در برابر جدول‌ها', 'تفاوت غیرصفر ← بررسی علت و مالک'],
  },
  {
    title: 'سطح خط لوله',
    lines: ['lag مصرف‌کنندهٔ Kafka', 'پیام ردشده در جدول خطا', 'تعارض (tx_id, revision)'],
  },
  {
    title: 'سطح سیستم',
    lines: ['system.parts: تعداد بخش و صف ادغام', 'فضای دیسک در system.disks', 'حافظه و کوئری‌های سنگین'],
  },
]

const INCIDENT = [
  { step: '۱', title: 'تازگی داده', detail: 'تازگی tx_events و tx_state و جدول‌های تجمیعی را جدا ببین' },
  { step: '۲', title: 'جدول خطا، تعارض و lag', detail: 'پیام ردشده، تعارض نسخه یا عقب‌ماندگی مصرف‌کننده' },
  { step: '۳', title: 'system.query_log', detail: 'کوئری سنگین یا خطادار که منابع را گرفته پیدا کن' },
  { step: '۴', title: 'تعداد بخش‌ها', detail: 'افزایش غیرعادی بخش‌های کوچک = درج ریزدانه' },
  { step: '۵', title: 'فضای دیسک', detail: 'پر شدن دیسک معمولاً با خطای نوشتن خود را نشان می‌دهد' },
]

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        چک‌لیست عملیاتی پروژه سه سطح پایش دارد: داده، خط لوله و سیستم. هر سطح
        سیگنال متفاوتی می‌دهد و هیچ‌کدام جای دیگری را نمی‌گیرد. پایین صفحه هم کارهای
        نگهداری ماهانه و تصمیم جداسازی تنظیمات از کد را می‌بینیم. این چک‌لیست برای
        مدیر فنی ابزار تصمیم است: نشان می‌دهد کدام فرض یا تصمیم در عمل شکسته و چه
        شواهدی برای بازنگری لازم است.
      </>
    ),
    mode: 'overview',
    focus: -1,
  },
  {
    caption: (
      <>
        سطح داده یک شغل تطبیق شبانه است: نتیجهٔ گزارش با منبع رسمی (هستهٔ تراکنش و
        قرارداد تسویه) مقایسه می‌شود، اما فقط وقتی دو طرف دقیقاً یک تعریف داشته
        باشند: آخرین وضعیت معتبر، فیلتر <Ltr>status = 'success'</Ltr>، مرز روز در{' '}
        <Ltr>Asia/Tehran</Ltr>، و اجرای بعد از مهلت تسویه و بازسازی اصلاحات. این
        سطح از <Ltr>lag</Ltr> و خطای مصرف‌کننده مستقل است، اما به‌تنهایی «تضمین
        درستی» نیست؛ نشان می‌دهد عدد جدول با منبع هم‌خوان است یا نه و اگر نیست،
        باید علتش پیدا شود.
      </>
    ),
    mode: 'monitor',
    focus: 0,
  },
  {
    caption: (
      <>
        سطح خط لوله <Ltr>lag</Ltr> مصرف‌کننده را پایش می‌کند، تعداد پیام‌های ردشده
        در جدول خطا را، و وجود تعارض نسخه‌های مساوی <Ltr>(tx_id, revision)</Ltr> با
        محتوای متفاوت. اگر <Ltr>lag</Ltr> از آستانهٔ تعیین‌شده رشد کرد، هشدار عادی؛
        پیام ردشده یا تعارض نسخه، هشدار فوری. یادآوری: <Ltr>lag</Ltr> به ظرفیت،
        توزیع بار و وضعیت مصرف‌کننده بستگی دارد؛ <Ltr>lag</Ltr> صفر با پیام‌های
        ردشده یعنی داده گم نشده اما پردازش نشده، و <Ltr>lag</Ltr> صفر به‌تنهایی
        درستی قرارداد را تضمین نمی‌کند.
      </>
    ),
    mode: 'monitor',
    focus: 1,
  },
  {
    caption: (
      <>
        سطح سیستم سلامت موتور و ظرفیت را نشان می‌دهد: تعداد بخش‌ها و صف ادغام در{' '}
        <Ltr>system.parts</Ltr> و <Ltr>system.merges</Ltr>، فضای دیسک در{' '}
        <Ltr>system.disks</Ltr>، و کوئری‌های سنگین در <Ltr>system.query_log</Ltr>.
        این‌ها شاهد ظرفیت‌اند، نه معیار درستی داده؛ معمولاً پیش از کند شدن گزارش‌ها
        هشدار می‌دهند.
      </>
    ),
    mode: 'monitor',
    focus: 2,
  },
  {
    caption: (
      <>
        وقتی عدد گزارش مشکوک است یا داشبورد عقب افتاده، پنج قدم به همین ترتیب شاهد
        جمع می‌کنند. ترتیب مهم است: اول معلوم می‌کنیم کدام لایه تازه است و کدام عقب،
        بعد منبع مشکل را در خط لوله می‌گردیم، و در آخر فضای دیسک را می‌بینیم.
      </>
    ),
    mode: 'incident',
    focus: -1,
  },
  {
    caption: (
      <>
        قدم اول، تازگی داده در لایه‌های مختلف است: <Ltr>tx_events</Ltr>،{' '}
        <Ltr>tx_state</Ltr>، جدول تجمیعی روزانه و جدول مشتری و ماه. اگر تاریخچه تازه
        است ولی جدول وضعیت یا تجمیعی عقب است، مشکل در بازسازی کنترل‌شده یا مقصد
        است؛ اگر تاریخچه هم عقب است، منبع یا خط لوله را بررسی کنید.
      </>
    ),
    mode: 'incident',
    focus: 0,
  },
  {
    caption: (
      <>
        قدم دوم، نگاه به جدول خطا، تعارض نسخه و <Ltr>lag</Ltr> کافکاست. پیام ردشده
        در جدول خطا مسیرش را نشان می‌دهد، تعارض نسخه یعنی دو منبع برای یک{' '}
        <Ltr>(tx_id, revision)</Ltr> محتوای متفاوت فرستاده‌اند و رشد <Ltr>lag</Ltr>{' '}
        می‌گوید مصرف‌کننده از تاپیک عقب افتاده است.
      </>
    ),
    mode: 'incident',
    focus: 1,
  },
  {
    caption: (
      <>
        قدم سوم، نگاه به <Ltr>system.query_log</Ltr> برای پیدا کردن کوئری سنگین یا
        خطادار است که منابع را گرفته. یک گزارش سنگین می‌تواند حافظه یا دیسک را اشغال
        کند و نوشتن یا بازسازی را کند جلوه دهد، در حالی که مشکل از خود خط لوله نیست.
      </>
    ),
    mode: 'incident',
    focus: 2,
  },
  {
    caption: (
      <>
        قدم چهارم، بررسی تعداد بخش‌هاست؛ اگر تعداد بخش‌های کوچک به‌طور غیرعادی زیاد
        شد، مسئله درج ریزدانه در سمت تولیدکننده یا بارگذاری فایل تسویه است. این با{' '}
        <Ltr>Too many parts</Ltr> و کند شدن ادغام خودش را نشان می‌دهد.
      </>
    ),
    mode: 'incident',
    focus: 3,
  },
  {
    caption: (
      <>
        قدم پنجم، بررسی فضای دیسک است؛ پر شدن دیسک در <Ltr>ClickHouse</Ltr> معمولاً
        خودش را با خطای نوشتن نشان می‌دهد. اگر دیسک پر باشد، ادامهٔ بررسی لایه‌ها
        بی‌فایده است؛ اول باید فضا آزاد و علت رشد پیدا شود.
      </>
    ),
    mode: 'incident',
    focus: 4,
  },
  {
    caption: (
      <>
        نگهداری ماهانه پنج کار دارد: آزمایش بازسازی یک محدودهٔ نمونه از تاریخچه و
        مقایسهٔ نتیجه با قبل، بازبینی فهرست جدول‌های تجمیعی و ویوها و حذف موارد
        بی‌کوئری (همان بررسی‌ای که جدول ماهانه را حذف کرد و جدول هفتگی را به تعویق
        انداخت)، بازبینی <Ltr>TTL</Ltr> و سیاست نگهداری تاریخچه و جدول‌های پایش،
        بررسی ویوها و اسکریپت‌های بازسازی و شغل تطبیق برای همخوانی با قرارداد فعلی،
        و بازبینی بکاپ برای چیزهایی که از داده قابل بازسازی نیستند همراه با آزمون
        بازیابی.
      </>
    ),
    mode: 'maintenance',
    focus: -1,
  },
  {
    caption: (
      <>
        تصمیم نهایی و مهم بانک آرین، جداسازی تنظیمات از کد بود: تنظیمات سرور و
        کلاستر در فایل‌های پیکربندی ماند، اما ساختار جدول‌ها، ویوها، تعریف بازسازی
        و کوئری‌های گزارش در مخزن کد و با اسکریپت مدیریت شد. این جداسازی تغییر ساختار
        جدول را از یک کار دستی و ریسکی به یک تغییر قابل بازبینی تبدیل کرد.
      </>
    ),
    mode: 'config',
    focus: -1,
  },
]

function monitorMark(index: number, snapshot: Snapshot): Mark {
  if (snapshot.mode === 'monitor') return snapshot.focus === index ? 'active' : 'muted'
  if (snapshot.mode === 'overview') return 'idle'
  return 'muted'
}

function incidentMark(index: number, snapshot: Snapshot): Mark {
  if (snapshot.mode === 'incident') return snapshot.focus === index ? 'warn' : 'muted'
  if (snapshot.mode === 'overview') return 'idle'
  return 'muted'
}

export function Clickhouse2RunbookExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="وقتی گزارش صبح نمی‌آید یا عدد مشکوک است، از کجا شروع کنیم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="سه سطح پایش، پنج قدم چک‌لیست حادثه، نگهداری ماهانه و جداسازی تنظیمات از کد"
      viewBox="0 0 680 404"
      minWidth={640}
      context={
        <span>
          تطبیق با تعریف یکسان · system.parts · system.merges · system.query_log · جدول خطا · Kafka lag
        </span>
      }
      footnote="آستانه‌های lag و جزئیات هشدار در این روایت ساده شده‌اند؛ اصل، تفکیک سه سطح پایش، تطبیق با تعریف یکسان و ترتیب پنج قدم حادثه است."
    >
      <text x={20} y={16} fontSize={8.2} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        پایش در سه سطح
      </text>
      {MONITORING.map((item, index) => {
        const mark = monitorMark(index, snapshot)
        const dim = mark === 'muted'
        return (
          <g key={item.title}>
            <rect x={20 + index * 216} y={24} width={204} height={62} rx={8} strokeWidth={mark === 'active' ? 1.6 : 1} className={boxClass(mark)} />
            <text x={32 + index * 216} y={41} fontSize={8.6} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-800 dark:fill-slate-100'}>
              {item.title}
            </text>
            {item.lines.map((line, lineIndex) => (
              <text
                key={line}
                x={32 + index * 216}
                y={56 + lineIndex * 10}
                fontSize={6.7}
                className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}
              >
                {line}
              </text>
            ))}
          </g>
        )
      })}

      <text x={20} y={104} fontSize={8.2} fontWeight={700} className="fill-slate-500 dark:fill-slate-400">
        چک‌لیست حادثه — به همین ترتیب
      </text>
      {INCIDENT.map((item, index) => {
        const mark = incidentMark(index, snapshot)
        const focused = snapshot.mode === 'incident' && snapshot.focus === index
        const dim = !focused
        const y = 112 + index * 35
        return (
          <g key={item.step}>
            <rect x={20} y={y} width={640} height={29} rx={6} strokeWidth={focused ? 1.6 : 0.9} className={boxClass(mark)} />
            <text x={32} y={y + 19} fontSize={8.6} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-amber-800 dark:fill-amber-200'}>
              {item.step}
            </text>
            <text x={50} y={y + 19} fontSize={7.9} fontWeight={700} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-900 dark:fill-slate-50'}>
              {item.title}
            </text>
            <text x={194} y={y + 19} fontSize={7.2} className={dim ? 'fill-slate-400 dark:fill-slate-500' : 'fill-slate-600 dark:fill-slate-300'}>
              {item.detail}
            </text>
          </g>
        )
      })}

      <rect
        x={20}
        y={292}
        width={640}
        height={48}
        rx={8}
        strokeWidth={snapshot.mode === 'maintenance' ? 1.6 : 1}
        className={boxClass(snapshot.mode === 'maintenance' ? 'active' : 'muted')}
      />
      <text x={34} y={311} fontSize={8.2} fontWeight={700} className={snapshot.mode === 'maintenance' ? 'fill-slate-900 dark:fill-slate-50' : 'fill-slate-500 dark:fill-slate-400'}>
        نگهداری ماهانه
      </text>
      <text x={34} y={328} fontSize={7.1} className={snapshot.mode === 'maintenance' ? 'fill-slate-600 dark:fill-slate-300' : 'fill-slate-400 dark:fill-slate-500'}>
        آزمایش بازسازی محدودهٔ نمونه · حذف جدول تجمیعی بی‌کوئری · بازبینی TTL · بررسی ویوها و اسکریپت‌ها و تطبیق · بکاپ چیزهای غیرقابل بازسازی
      </text>

      <rect
        x={20}
        y={348}
        width={640}
        height={48}
        rx={8}
        strokeWidth={snapshot.mode === 'config' ? 1.6 : 1}
        className={boxClass(snapshot.mode === 'config' ? 'ok' : 'muted')}
      />
      <text x={34} y={367} fontSize={8.2} fontWeight={700} className={snapshot.mode === 'config' ? 'fill-emerald-900 dark:fill-emerald-100' : 'fill-slate-500 dark:fill-slate-400'}>
        جداسازی تنظیمات از کد
      </text>
      <text x={34} y={384} fontSize={7.1} className={snapshot.mode === 'config' ? 'fill-slate-700 dark:fill-slate-200' : 'fill-slate-400 dark:fill-slate-500'}>
        تنظیمات سرور و کلاستر در فایل پیکربندی · ساختار جدول‌ها، ویوها، تعریف بازسازی و کوئری‌های گزارش در مخزن کد ← تغییر قابل بازبینی
      </text>
    </ExplainerFrame>
  )
}
