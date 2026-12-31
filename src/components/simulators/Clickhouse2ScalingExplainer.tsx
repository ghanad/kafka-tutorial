import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'triage'
  | 'vertical'
  | 'memory'
  | 'dimensions'
  | 'cluster'
  | 'quorum'
  | 'cost'
  | 'decision'

interface Snapshot {
  caption: ReactNode
  mode: Mode
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        وقتی سرور جواب نمی‌دهد، اولین سؤال این است: چرا؟ پاسخ معمولاً یکی از سه
        چیز است: دیسک کند می‌خواند، حافظه برای تجمیع کافی نیست، یا پردازنده گلوگاه
        شده. در این نمونه، دیسک ۹۸٪ مشغول است و CPU و RAM جا دارند؛ پس گلوگاه
        دیسک خواندن است، نه پردازنده.
      </>
    ),
    mode: 'triage',
  },
  {
    caption: (
      <>
        مقیاس عمودی یعنی قوی‌تر کردن همان سرور. برای <Ltr>ClickHouse</Ltr> اغلب
        مؤثرترین قدم اول است: پردازندهٔ بیشتر برای ادغام و تجمیع، حافظهٔ بیشتر
        برای تجمیع‌های سنگین و مهم‌تر از همه دیسک سریع‌تر. در این سناریوی فرضی،
        ارتقا از <Ltr>SATA SSD</Ltr> به <Ltr>NVMe</Ltr> زمان گزارش را از ۱۲٫۴
        ثانیه به ۰٫۹ ثانیه می‌رساند؛ این اعداد نمونه‌اند و باید در محیط واقعی
        اندازه‌گیری شوند.
      </>
    ),
    mode: 'vertical',
  },
  {
    caption: (
      <>
        حافظه در <Ltr>ClickHouse</Ltr> برای تجمیع، مرتب‌سازی و <Ltr>JOIN</Ltr>{' '}
        مصرف می‌شود. اگر کوئری از حد مجاز بیشتر بخواهد، خطای{' '}
        <Ltr>Memory limit</Ltr> می‌دهد. راه درست، افزایش حافظهٔ سرور همراه با حد
        متناسب یا بازنویسی کوئری و جدول تجمیعی است؛ بالا بردن بی‌قاعدهٔ حد مجاز
        روی سرور کم‌حافظه، فقط خطای کوئری را به <Ltr>OOM</Ltr> سرور تبدیل می‌کند.
      </>
    ),
    mode: 'memory',
  },
  {
    caption: (
      <>
        مقیاس افقی دو شکل متفاوت دارد که نباید با هم اشتباه شوند. تکثیر یعنی چند
        نمونه دادهٔ یکسان را نگه می‌دارند برای تحمل خطا و توزیع خواندن؛ دادهٔ هر
        نمونه کامل است. توزیع یعنی داده بین نمونه‌ها تقسیم می‌شود برای ظرفیت
        نوشتن و حجم؛ هر نمونه فقط بخشی از داده را دارد.
      </>
    ),
    mode: 'dimensions',
  },
  {
    caption: (
      <>
        کلاستر از دو لایه ساخته می‌شود: لایهٔ توزیع‌شده که یک جدول منطقی روی چند
        شارد می‌سازد و کوئری را به همه می‌فرستد و نتایج را جمع می‌کند، و لایهٔ
        تکثیر که هر شارد را روی چند نمونه نگه می‌دارد. کنار این‌ها هماهنگ‌کننده
        (<Ltr>ClickHouse Keeper</Ltr> یا <Ltr>ZooKeeper</Ltr>) وضعیت تکثیر،
        ادغام‌ها و قفل‌ها را نگه می‌دارد و باید خودش تکثیرشده و پایش‌شده باشد.
      </>
    ),
    mode: 'cluster',
  },
  {
    caption: (
      <>
        گروه هماهنگ‌کننده برای تصمیم‌گیری به اکثریت رأی نیاز دارد. گروه سه‌عضوی
        با از دست دادن یک عضو هنوز دو رأی دارد و کار می‌کند؛ گروه دو عضوی برای
        تحمل یک خرابی کافی نیست، چون هر تصمیم به هر دو رأی نیاز دارد. به همین
        دلیل تعداد اعضای Keeper را فرد انتخاب می‌کنیم.
      </>
    ),
    mode: 'quorum',
  },
  {
    caption: (
      <>
        قبل از رفتن به کلاستر، هزینه‌هایش را ببینید: هماهنگ‌کننده، مدیریت توزیع
        داده، پیچیدگی کوئری‌های توزیع‌شده و خطاهایی که در تک‌سرور وجود ندارند. برای
        حجم بانک آرین، یک سرور قوی با جدول‌های تجمیعی خوب ماه‌ها کافی بود؛ کلاستر
        تنها وقتی لازم شد که هم نیاز به تحمل خطا داشتند و هم حجم دادهٔ خام از
        ظرفیت یک سرور گذشت.
      </>
    ),
    mode: 'cost',
  },
  {
    caption: (
      <>
        تصمیم درست یک مسیر ساده دارد: اول گلوگاه را تشخیص بده، مقیاس عمودی و جدول
        تجمیعی را امتحان کن، و فقط وقتی به کلاستر برو که هم تحمل خطا لازم است و هم
        ظرفیت یک سرور کافی نیست. آن‌وقت تکثیر را برای تحمل خطا و شاردینگ را برای
        ظرفیت انتخاب کن.
      </>
    ),
    mode: 'decision',
  },
]

function Title({ children }: { children: ReactNode }) {
  return (
    <text
      x={32}
      y={34}
      fontSize={10.5}
      fontWeight={700}
      className="fill-slate-700 dark:fill-slate-200"
    >
      {children}
    </text>
  )
}

function ResourceBar({
  label,
  value,
  x,
  y,
  mark,
}: {
  label: string
  value: number
  x: number
  y: number
  mark: 'ok' | 'warn' | 'bad' | 'idle'
}) {
  const width = 270
  const fill = Math.round((value / 100) * width)
  const tone =
    mark === 'bad'
      ? 'fill-rose-500 dark:fill-rose-400'
      : mark === 'warn'
        ? 'fill-amber-500 dark:fill-amber-400'
        : mark === 'ok'
          ? 'fill-emerald-500 dark:fill-emerald-400'
          : 'fill-slate-400 dark:fill-slate-500'
  return (
    <g>
      <text x={x} y={y - 6} fontSize={8.4} className="fill-slate-600 font-mono dark:fill-slate-300">
        {label}
      </text>
      <text x={x + width} y={y - 6} textAnchor="end" fontSize={8.4} className="fill-slate-700 font-mono dark:fill-slate-200">
        {value}%
      </text>
      <rect x={x} y={y} width={width} height={14} rx={4} strokeWidth={1.1} className={boxClass('idle')}>
        <title>{label}</title>
      </rect>
      <rect x={x + 1.5} y={y + 1.5} width={Math.max(0, fill - 3)} height={11} rx={3} className={tone} />
    </g>
  )
}

function TriageView() {
  return (
    <>
      <Title>گزارش ماهانه ۱۲٫۴ ثانیه شد — گلوگاه کدام است؟</Title>
      <rect x={30} y={58} width={252} height={188} rx={10} strokeWidth={1.4} className={boxClass('idle')}>
        <title>گزارش کند</title>
      </rect>
      <text x={156} y={88} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        report_monthly
      </text>
      <text x={156} y={138} textAnchor="middle" fontSize={22} fontWeight={700} className="fill-slate-900 font-mono dark:fill-slate-100">
        12.4s
      </text>
      <text x={156} y={174} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        خواندن ۱۸۰ گیگابایت از دیسک
      </text>
      <text x={156} y={202} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        CPU پایین در حین اجرا
      </text>
      <text x={156} y={228} textAnchor="middle" fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        از system.query_log
      </text>
      <ResourceBar label="Disk read busy" value={98} x={318} y={84} mark="bad" />
      <ResourceBar label="CPU" value={35} x={318} y={144} mark="ok" />
      <ResourceBar label="RAM" value={55} x={318} y={204} mark="ok" />
      <rect x={30} y={270} width={620} height={72} rx={10} strokeWidth={1.5} className={boxClass('bad')}>
        <title>نتیجه تشخیص</title>
      </rect>
      <text x={340} y={298} textAnchor="middle" fontSize={9.5} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        گلوگاه: دیسک خواندن — نه پردازنده و نه حافظه
      </text>
      <text x={340} y={324} textAnchor="middle" fontSize={8.6} className="fill-slate-700 dark:fill-slate-200">
        اگر دیسک کند باشد، افزودن CPU بیشتر تقریباً کمکی نمی‌کند.
      </text>
    </>
  )
}

function VerticalView() {
  return (
    <>
      <Title>مقیاس عمودی — همان سرور، سخت‌افزار قوی‌تر</Title>
      <rect x={30} y={58} width={292} height={182} rx={10} strokeWidth={1.4} className={boxClass('idle')}>
        <title>قبل از ارتقا</title>
      </rect>
      <text x={176} y={86} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
        قبل
      </text>
      {['8 cores', '32 GiB RAM', 'SATA SSD', 'report_monthly: 12.4s'].map((line, index) => (
        <text
          key={line}
          x={176}
          y={118 + index * 27}
          textAnchor="middle"
          fontSize={8.4}
          className={index === 3 ? 'fill-rose-700 font-mono dark:fill-rose-300' : 'fill-slate-700 font-mono dark:fill-slate-200'}
        >
          {line}
        </text>
      ))}
      <rect x={358} y={58} width={292} height={182} rx={10} strokeWidth={1.5} className={boxClass('ok')}>
        <title>بعد از ارتقا</title>
      </rect>
      <text x={504} y={86} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        بعد
      </text>
      {['16 cores', '64 GiB RAM', 'NVMe SSD', 'report_monthly: 0.9s'].map((line, index) => (
        <text
          key={line}
          x={504}
          y={118 + index * 27}
          textAnchor="middle"
          fontSize={8.4}
          className={index === 3 ? 'fill-emerald-700 font-mono dark:fill-emerald-300' : 'fill-slate-700 font-mono dark:fill-slate-200'}
        >
          {line}
        </text>
      ))}
      <text x={340} y={272} textAnchor="middle" fontSize={9.2} className="fill-slate-700 dark:fill-slate-200">
        بیشترین اثر معمولاً از دیسک سریع‌تر می‌آید؛ بعد حافظه و پردازنده.
      </text>
      <text x={340} y={304} textAnchor="middle" fontSize={8.6} className="fill-slate-500 dark:fill-slate-400">
        مقیاس عمودی ساده‌ترین قدم اول است، اما سقف هزینه و سخت‌افزار دارد.
      </text>
      <text x={340} y={336} textAnchor="middle" fontSize={8.6} className="fill-slate-500 dark:fill-slate-400">
        در ابر یا سرور فیزیکی، تغییر اندازه ممکن است به پنجرهٔ نگهداری نیاز داشته باشد.
      </text>
    </>
  )
}

function MemoryView() {
  return (
    <>
      <Title>خطای Memory limit — دو راه درست و یک راه غلط</Title>
      <rect x={30} y={52} width={620} height={92} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>خطای حافظه</title>
      </rect>
      <text x={48} y={77} fontSize={8.6} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        Code: 241. DB::Exception: Memory limit (for query) exceeded
      </text>
      <text x={48} y={100} fontSize={8.2} className="fill-slate-700 font-mono dark:fill-slate-200">
        would use 6.00 GiB, maximum: 4.00 GiB
      </text>
      <text x={48} y={124} fontSize={8.1} className="fill-slate-600 dark:fill-slate-300">
        کوئری: تجمیع سنگین روی national_id از جدول خام tx
      </text>
      <rect x={30} y={162} width={292} height={120} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>راه درست اول</title>
      </rect>
      <text x={176} y={188} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        راه درست ۱ — حافظهٔ بیشتر
      </text>
      <text x={176} y={214} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        RAM سرور را افزایش دهید و حد مجاز را
      </text>
      <text x={176} y={238} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        متناسب با آن بالا ببرید؛ مراقب OOM باشید.
      </text>
      <text x={176} y={264} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        سرور ۶۴ گیگابایتی با حد ۱۲ گیگابایت
      </text>
      <rect x={358} y={162} width={292} height={120} rx={9} strokeWidth={1.4} className={boxClass('ok')}>
        <title>راه درست دوم</title>
      </rect>
      <text x={504} y={188} textAnchor="middle" fontSize={9} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        راه درست ۲ — بازنویسی
      </text>
      <text x={504} y={214} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        جدول تجمیعی، تجمیع مرحله‌ای،
      </text>
      <text x={504} y={238} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        حذف JOIN یا گروه‌بندی با کاردینالیتی کمتر
      </text>
      <text x={504} y={264} textAnchor="middle" fontSize={8} className="fill-slate-500 dark:fill-slate-400">
        مصرف حافظه از ۶ گیگابایت به ۱٫۲ گیگابایت
      </text>
      <rect x={30} y={298} width={620} height={54} rx={9} strokeWidth={1.4} className={boxClass('bad')}>
        <title>راه غلط</title>
      </rect>
      <text x={340} y={321} textAnchor="middle" fontSize={8.9} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        راه غلط: max_memory_usage = 100 GiB روی سروری با ۳۲ گیگابایت حافظه
      </text>
      <text x={340} y={342} textAnchor="middle" fontSize={8.1} className="fill-slate-700 dark:fill-slate-200">
        خطای کوئری تبدیل می‌شود به OOM سرور و می‌تواند همهٔ کوئری‌ها را با خود ببرد.
      </text>
    </>
  )
}

function DimensionsView() {
  return (
    <>
      <Title>تکثیر و توزیع — دو مسئلهٔ متفاوت</Title>
      <rect x={30} y={54} width={300} height={214} rx={10} strokeWidth={1.4} className={boxClass('ok')}>
        <title>تکثیر</title>
      </rect>
      <text x={180} y={82} textAnchor="middle" fontSize={10} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        تکثیر — Replication
      </text>
      <rect x={52} y={102} width={256} height={52} rx={8} strokeWidth={1.2} className={boxClass('idle')}>
        <title>replica 1</title>
      </rect>
      <text x={180} y={133} textAnchor="middle" fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 1: A B C D
      </text>
      <rect x={52} y={164} width={256} height={52} rx={8} strokeWidth={1.2} className={boxClass('idle')}>
        <title>replica 2</title>
      </rect>
      <text x={180} y={195} textAnchor="middle" fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 2: A B C D
      </text>
      <text x={180} y={242} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        همان داده کامل روی هر نمونه
      </text>
      <rect x={350} y={54} width={300} height={214} rx={10} strokeWidth={1.4} className={boxClass('active')}>
        <title>توزیع</title>
      </rect>
      <text x={500} y={82} textAnchor="middle" fontSize={10} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        توزیع — Sharding
      </text>
      <rect x={372} y={102} width={256} height={52} rx={8} strokeWidth={1.2} className={boxClass('active')}>
        <title>shard 1</title>
      </rect>
      <text x={500} y={133} textAnchor="middle" fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        shard 1: A B
      </text>
      <rect x={372} y={164} width={256} height={52} rx={8} strokeWidth={1.2} className={boxClass('active')}>
        <title>shard 2</title>
      </rect>
      <text x={500} y={195} textAnchor="middle" fontSize={8.4} className="fill-slate-800 font-mono dark:fill-slate-100">
        shard 2: C D
      </text>
      <text x={500} y={242} textAnchor="middle" fontSize={8.2} className="fill-slate-600 dark:fill-slate-300">
        هر شارد فقط بخشی از داده را دارد
      </text>
      <rect x={30} y={286} width={620} height={62} rx={9} strokeWidth={1.3} className={boxClass('warn')}>
        <title>تفاوت دو مفهوم</title>
      </rect>
      <text x={340} y={311} textAnchor="middle" fontSize={9} className="fill-amber-800 dark:fill-amber-200">
        تکثیر برای تحمل خطا و توزیع خواندن است؛ توزیع برای ظرفیت نوشتن و حجم.
      </text>
      <text x={340} y={335} textAnchor="middle" fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
        معمولاً یک طراحی جدی ترکیبی از هر دو است: ۲ شارد × ۲ تکرار = ۴ نمونه.
      </text>
    </>
  )
}

function ClusterView() {
  return (
    <>
      <Title>معماری کلاستر — لایهٔ توزیع‌شده روی شاردهای تکثیری</Title>
      <rect x={220} y={44} width={240} height={32} rx={7} strokeWidth={1.3} className={boxClass('active')}>
        <title>initiator</title>
      </rect>
      <text x={340} y={64} textAnchor="middle" fontSize={8.4} fontWeight={700} className="fill-primary-800 dark:fill-primary-200">
        همساز (initiator)
      </text>
      <line x1={340} y1={76} x2={340} y2={94} strokeWidth={1.5} className={edgeClass(true)} />
      <rect x={190} y={94} width={300} height={32} rx={7} strokeWidth={1.4} className={boxClass('active')}>
        <title>Distributed table</title>
      </rect>
      <text x={340} y={114} textAnchor="middle" fontSize={8.2} className="fill-slate-800 font-mono dark:fill-slate-100">
        analytics.tx_all — Distributed
      </text>
      <path d="M 250 126 L 250 148 L 180 148 L 180 162" fill="none" strokeWidth={1.5} strokeDasharray="4 3" className={edgeClass(true)} />
      <path d="M 430 126 L 430 148 L 500 148 L 500 162" fill="none" strokeWidth={1.5} strokeDasharray="4 3" className={edgeClass(true)} />
      <rect x={40} y={162} width={280} height={112} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>shard 1</title>
      </rect>
      <text x={180} y={182} textAnchor="middle" fontSize={8.4} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۱
      </text>
      <rect x={56} y={194} width={118} height={62} rx={7} strokeWidth={1.3} className={boxClass('ok')}>
        <title>shard 1 replica 1</title>
      </rect>
      <text x={115} y={218} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 1
      </text>
      <text x={115} y={237} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        tx_local
      </text>
      <rect x={188} y={194} width={118} height={62} rx={7} strokeWidth={1.3} className={boxClass('ok')}>
        <title>shard 1 replica 2</title>
      </rect>
      <text x={247} y={218} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 2
      </text>
      <text x={247} y={237} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        tx_local
      </text>
      <rect x={360} y={162} width={280} height={112} rx={9} strokeWidth={1.3} className={boxClass('idle')}>
        <title>shard 2</title>
      </rect>
      <text x={500} y={182} textAnchor="middle" fontSize={8.4} fontWeight={700} className="fill-slate-700 dark:fill-slate-200">
        شارد ۲
      </text>
      <rect x={376} y={194} width={118} height={62} rx={7} strokeWidth={1.3} className={boxClass('ok')}>
        <title>shard 2 replica 1</title>
      </rect>
      <text x={435} y={218} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 1
      </text>
      <text x={435} y={237} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        tx_local
      </text>
      <rect x={508} y={194} width={118} height={62} rx={7} strokeWidth={1.3} className={boxClass('ok')}>
        <title>shard 2 replica 2</title>
      </rect>
      <text x={567} y={218} textAnchor="middle" fontSize={8} className="fill-slate-800 font-mono dark:fill-slate-100">
        replica 2
      </text>
      <text x={567} y={237} textAnchor="middle" fontSize={7.2} className="fill-slate-600 font-mono dark:fill-slate-300">
        tx_local
      </text>
      <line x1={180} y1={274} x2={260} y2={302} strokeWidth={1.3} strokeDasharray="4 3" className={edgeClass(false)} />
      <line x1={500} y1={274} x2={420} y2={302} strokeWidth={1.3} strokeDasharray="4 3" className={edgeClass(false)} />
      <rect x={190} y={302} width={300} height={46} rx={9} strokeWidth={1.4} className={boxClass('warn')}>
        <title>Keeper</title>
      </rect>
      <text x={340} y={322} textAnchor="middle" fontSize={8.5} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        ClickHouse Keeper ×3 — quorum 2/3
      </text>
      <text x={340} y={339} textAnchor="middle" fontSize={7.6} className="fill-slate-600 dark:fill-slate-300">
        وضعیت تکثیر، mergeها و قفل‌ها
      </text>
    </>
  )
}

function QuorumView() {
  return (
    <>
      <Title>چرا تعداد اعضای هماهنگ‌کننده فرد است؟</Title>
      <rect x={30} y={54} width={302} height={178} rx={10} strokeWidth={1.4} className={boxClass('ok')}>
        <title>Keeper سه عضوی</title>
      </rect>
      <text x={181} y={82} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        گروه ۳ عضوی — تحمل ۱ خرابی
      </text>
      {[
        { label: 'k1', ok: true, x: 58 },
        { label: 'k2', ok: true, x: 134 },
        { label: 'k3', ok: false, x: 210 },
      ].map((node) => (
        <g key={node.label}>
          <rect
            x={node.x}
            y={108}
            width={62}
            height={62}
            rx={8}
            strokeWidth={1.4}
            className={boxClass(node.ok ? 'ok' : 'bad')}
          >
            <title>{node.label}</title>
          </rect>
          <text x={node.x + 31} y={144} textAnchor="middle" fontSize={9} className="fill-slate-800 font-mono dark:fill-slate-100">
            {node.label}
          </text>
        </g>
      ))}
      <text x={181} y={200} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-emerald-700 font-mono dark:fill-emerald-300">
        2 از 3 → اکثریت داریم ✓
      </text>
      <rect x={348} y={54} width={302} height={178} rx={10} strokeWidth={1.4} className={boxClass('bad')}>
        <title>Keeper دو عضوی</title>
      </rect>
      <text x={499} y={82} textAnchor="middle" fontSize={9.2} fontWeight={700} className="fill-rose-800 dark:fill-rose-200">
        گروه ۲ عضوی — بدون تحمل خرابی
      </text>
      {[
        { label: 'k1', ok: true, x: 412 },
        { label: 'k2', ok: false, x: 510 },
      ].map((node) => (
        <g key={node.label}>
          <rect
            x={node.x}
            y={108}
            width={76}
            height={62}
            rx={8}
            strokeWidth={1.4}
            className={boxClass(node.ok ? 'ok' : 'bad')}
          >
            <title>{node.label}</title>
          </rect>
          <text x={node.x + 38} y={144} textAnchor="middle" fontSize={9} className="fill-slate-800 font-mono dark:fill-slate-100">
            {node.label}
          </text>
        </g>
      ))}
      <text x={499} y={200} textAnchor="middle" fontSize={9.3} fontWeight={700} className="fill-rose-700 font-mono dark:fill-rose-300">
        1 از 2 → اکثریت نداریم ✗
      </text>
      <rect x={30} y={258} width={620} height={82} rx={10} strokeWidth={1.3} className={boxClass('idle')}>
        <title>نتیجه</title>
      </rect>
      <text x={340} y={286} textAnchor="middle" fontSize={9.1} className="fill-slate-800 dark:fill-slate-100">
        سلامت هماهنگ‌کننده برای کلاستر حیاتی است: خودش تکثیرشده و پایش‌شده باشد.
      </text>
      <text x={340} y={314} textAnchor="middle" fontSize={8.5} className="fill-slate-600 dark:fill-slate-300">
        بدون اکثریت، تصمیم‌های هماهنگ‌شده مثل تغییر ساختار و ثبت تکثیر متوقف می‌شوند.
      </text>
      <text x={340} y={364} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        محل قرارگیری سه عضو را جدا از هم انتخاب کنید تا یک خرابی میزبان همه را نبرد.
      </text>
    </>
  )
}

function CostView() {
  const costs = [
    'هماهنگ‌کننده و نگهداری آن',
    'مدیریت توزیع داده و شاردینگ',
    'کوئری‌های توزیع‌شده و دام‌هایشان',
    'خطاهای تازه‌ای که در تک‌سرور وجود ندارند',
  ]
  return (
    <>
      <Title>قبل از کلاستر — آیا واقعاً لازم است؟</Title>
      <rect x={30} y={54} width={300} height={214} rx={10} strokeWidth={1.4} className={boxClass('warn')}>
        <title>هزینه‌های کلاستر</title>
      </rect>
      <text x={180} y={82} textAnchor="middle" fontSize={9.4} fontWeight={700} className="fill-amber-800 dark:fill-amber-200">
        هزینه‌های کلاستر
      </text>
      {costs.map((cost, index) => (
        <text key={cost} x={52} y={116 + index * 36} fontSize={8.4} className="fill-slate-700 dark:fill-slate-200">
          • {cost}
        </text>
      ))}
      <rect x={350} y={54} width={300} height={214} rx={10} strokeWidth={1.4} className={boxClass('ok')}>
        <title>شرط رفتن به کلاستر</title>
      </rect>
      <text x={500} y={82} textAnchor="middle" fontSize={9.4} fontWeight={700} className="fill-emerald-800 dark:fill-emerald-200">
        دو شرط با هم
      </text>
      <rect x={372} y={104} width={256} height={58} rx={8} strokeWidth={1.2} className={boxClass('ok')}>
        <title>تحمل خطا</title>
      </rect>
      <text x={500} y={128} textAnchor="middle" fontSize={8.8} className="fill-slate-800 dark:fill-slate-100">
        تحمل خطا لازم است
      </text>
      <text x={500} y={148} textAnchor="middle" fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        توقف سرویس قابل قبول نیست
      </text>
      <rect x={372} y={176} width={256} height={58} rx={8} strokeWidth={1.2} className={boxClass('ok')}>
        <title>ظرفیت</title>
      </rect>
      <text x={500} y={200} textAnchor="middle" fontSize={8.8} className="fill-slate-800 dark:fill-slate-100">
        حجم خام از یک سرور گذشته است
      </text>
      <text x={500} y={220} textAnchor="middle" fontSize={7.8} className="fill-slate-600 dark:fill-slate-300">
        حتی با جدول‌های تجمیعی و مقیاس عمودی
      </text>
      <text x={500} y={254} textAnchor="middle" fontSize={8.2} className="fill-slate-500 dark:fill-slate-400">
        اگر هر دو برقرار نیست، کلاستر زودهنگام است.
      </text>
      <rect x={30} y={288} width={620} height={58} rx={9} strokeWidth={1.3} className={boxClass('active')}>
        <title>تجربه بانک آرین</title>
      </rect>
      <text x={340} y={312} textAnchor="middle" fontSize={8.9} className="fill-primary-800 dark:fill-primary-200">
        بانک آرین ماه‌ها با یک سرور قوی و جدول‌های تجمیعی خوب کار کرد.
      </text>
      <text x={340} y={334} textAnchor="middle" fontSize={8.3} className="fill-slate-700 dark:fill-slate-200">
        کلاستر وقتی لازم شد که هم تحمل خطا خواستند و هم حجم دادهٔ خام از یک سرور گذشت.
      </text>
    </>
  )
}

function DecisionView() {
  const steps = [
    { label: 'گلوگاه را تشخیص بده', sub: 'دیسک، حافظه یا CPU؟', mark: 'active' as const },
    { label: 'مقیاس عمودی + جدول تجمیعی', sub: 'اغلب مؤثرترین قدم اول', mark: 'ok' as const },
    { label: 'آیا ظرفیت و تحمل خطا هنوز کم است؟', sub: 'هر دو با هم', mark: 'warn' as const },
    { label: 'کلاستر: تکثیر + شاردینگ', sub: 'تکثیر برای HA، شارد برای ظرفیت', mark: 'ok' as const },
  ]
  return (
    <>
      <Title>مسیر تصمیم برای مقیاس‌پذیری</Title>
      {steps.map((step, index) => {
        const y = 54 + index * 76
        return (
          <g key={step.label}>
            <rect x={30} y={y} width={620} height={58} rx={9} strokeWidth={1.4} className={boxClass(step.mark)}>
              <title>{step.label}</title>
            </rect>
            <text x={52} y={y + 25} fontSize={8.5} fontWeight={700} className="fill-slate-800 dark:fill-slate-100">
              {step.label}
            </text>
            <text x={52} y={y + 45} fontSize={8} className="fill-slate-600 dark:fill-slate-300">
              {step.sub}
            </text>
            <text x={628} y={y + 35} textAnchor="end" fontSize={8.5} className="fill-slate-500 font-mono dark:fill-slate-400">
              {`0${index + 1}`}
            </text>
            {index < steps.length - 1 ? (
              <line
                x1={340}
                y1={y + 58}
                x2={340}
                y2={y + 74}
                strokeWidth={1.5}
                strokeDasharray="4 3"
                className={edgeClass(true)}
              />
            ) : null}
          </g>
        )
      })}
      <text x={340} y={366} textAnchor="middle" fontSize={8.4} className="fill-slate-500 dark:fill-slate-400">
        کلاستر پیچیدگی عملیاتی اضافه می‌کند؛ آن را به شرط نیاز بخرید، نه به‌عنوان نشانهٔ بلوغ.
      </text>
    </>
  )
}

export function Clickhouse2ScalingExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="گلوگاه کجاست و چه وقت واقعاً به کلاستر نیاز داریم؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      context={
        <span>
          report_monthly · disk / cpu / ram · NVMe · memory limit ·
          replication vs sharding · 2 shards × 2 replicas · keeper quorum
        </span>
      }
      figureLabel="نمودار گام‌به‌گام مقیاس‌پذیری ClickHouse: تشخیص گلوگاه، مقیاس عمودی، خطای حافظه، تفاوت تکثیر و توزیع، معماری کلاستر، اکثریت Keeper و مسیر تصمیم"
      viewBox="0 0 680 380"
      minWidth={620}
      footnote="نام‌ها و اعداد سناریو ساده‌شده‌اند. اندازهٔ واقعی گلوگاه‌ها را با system.query_log، system.metrics، system.disks و پایش سیستم‌عامل اندازه بگیرید."
    >
      {snapshot.mode === 'triage' ? <TriageView /> : null}
      {snapshot.mode === 'vertical' ? <VerticalView /> : null}
      {snapshot.mode === 'memory' ? <MemoryView /> : null}
      {snapshot.mode === 'dimensions' ? <DimensionsView /> : null}
      {snapshot.mode === 'cluster' ? <ClusterView /> : null}
      {snapshot.mode === 'quorum' ? <QuorumView /> : null}
      {snapshot.mode === 'cost' ? <CostView /> : null}
      {snapshot.mode === 'decision' ? <DecisionView /> : null}
    </ExplainerFrame>
  )
}
