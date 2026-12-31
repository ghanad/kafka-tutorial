import { useState } from 'react'
import type { ReactNode } from 'react'
import { ExplainerFrame, boxClass, edgeClass } from './ExplainerFrame'
import type { Mark } from './ExplainerFrame'
import { Ltr } from '../ui/Ltr'

type Mode =
  | 'overview'
  | 'oltp'
  | 'olap'
  | 'layout'
  | 'batch'
  | 'point'
  | 'compress'
  | 'split'

interface Snapshot {
  caption: ReactNode
  mode: Mode
  oltpMark: Mark
  olapMark: Mark
}

const SNAPSHOTS: Snapshot[] = [
  {
    caption: (
      <>
        دو نوع بار کاری داریم که ظاهرشان شبیه هم است اما خواسته‌های متفاوتی
        دارند. <Ltr>OLTP</Ltr> تعداد زیاد عملیات کوچک است و <Ltr>OLAP</Ltr>{' '}
        تعداد کم عملیات روی حجم عظیمی از ردیف‌ها.
      </>
    ),
    mode: 'overview',
    oltpMark: 'active',
    olapMark: 'active',
  },
  {
    caption: (
      <>
        در <Ltr>OLTP</Ltr> هر عملیات روی چند ردیف کار می‌کند: ثبت یک تراکنش
        بانکی، کم کردن موجودی، نوشتن در دفتر روزنامه. چون همیشه همهٔ ستون‌های همان
        ردیف خوانده یا نوشته می‌شود، ردیف‌ها کنار هم نگه داشته می‌شوند و پاسخ باید
        در چند میلی‌ثانیه برگردد.
      </>
    ),
    mode: 'oltp',
    oltpMark: 'active',
    olapMark: 'muted',
  },
  {
    caption: (
      <>
        در <Ltr>OLAP</Ltr> یک کوئری روی میلیون‌ها یا میلیاردها ردیف اجرا می‌شود
        اما فقط چند ستون را می‌خواهد: میانگین زمان پاسخ، تعداد خطا به تفکیک ساعت،
        گردش روزانه. اینجا چند ثانیه یا چند ده ثانیه تأخیر قابل قبول است و توان
        پردازش موازی و حجم داده تعیین‌کننده است.
      </>
    ),
    mode: 'olap',
    oltpMark: 'muted',
    olapMark: 'active',
  },
  {
    caption: (
      <>
        تفاوت اصلی در شکل ذخیره‌سازی است. در یک مدل ساده‌شده، اگر جدولی ۱۰۰ ستون
        داشته باشد و گزارش شما ۳ ستون بخواهد، خواندن ردیفی باید هر ۱۰۰ ستون را از
        دیسک بیاورد ولی خواندن ستونی فقط ۳ ستون را می‌خواند؛ یعنی ۳٪ داده. در عمل
        خواندن در قالب بلوک و با فشرده‌سازی متفاوت هر ستون انجام می‌شود.
      </>
    ),
    mode: 'layout',
    oltpMark: 'idle',
    olapMark: 'active',
  },
  {
    caption: (
      <>
        پیامد اول: در موتورهای ستونی مانند <Ltr>ClickHouse</Ltr> نوشتن دسته‌ای
        روش بهینه است. درج تک‌تک ردیف‌ها ممکن است، اما بخش‌های کوچک زیادی می‌سازد
        و هزینهٔ ادغام پس‌زمینه را بالا می‌برد؛ نوشتن‌ها دسته‌ای می‌آیند و در
        پس‌زمینه مرتب و ادغام می‌شوند.
      </>
    ),
    mode: 'batch',
    oltpMark: 'active',
    olapMark: 'active',
  },
  {
    caption: (
      <>
        پیامد دوم: به‌روزرسانی نقطه‌ای و حذف یک ردیف در مدل تحلیلی گران و
        غیرمعمول است. پیدا کردن و تغییر یک ردیف با شناسه، کار طبیعی{' '}
        <Ltr>OLTP</Ltr> است؛ در مدل ستونی معمولاً به بازنویسی بخش‌هایی از داده
        نیاز دارد.
      </>
    ),
    mode: 'point',
    oltpMark: 'active',
    olapMark: 'warn',
  },
  {
    caption: (
      <>
        پیامد سوم: فشرده‌سازی در ذخیره‌سازی ستونی در بسیاری از بارهای تحلیلی بهتر
        جواب می‌دهد، چون هر ستون دادهٔ هم‌جنس دارد و الگوهای تکرارش در هم نمی‌شکنند.
        در ردیف، رشته و عدد و تاریخ کنار هم می‌آیند و همین الگوها را به‌هم می‌زنند.
        مقدار فشرده‌سازی به داده، نوع ستون و کدک بستگی دارد؛ اعداد این گام نمونه‌اند.
      </>
    ),
    mode: 'compress',
    oltpMark: 'idle',
    olapMark: 'ok',
  },
  {
    caption: (
      <>
        این مرز یعنی هر موتور برای چه کاری ساخته شده، نه اینکه همیشه باید دو
        موتور جدا خرید. اگر گزارش‌ها سبک و محدود باشند، <Ltr>PostgreSQL</Ltr>، یک{' '}
        <Ltr>Read Replica</Ltr> یا پیش‌تجمیع محدود اغلب کافی است. وقتی شاهد داشتیم
        که بار گزارش به تعهد سرویس ثبت تراکنش می‌زند یا حجم و نگهداری داده روی
        پایگاه تراکنشی گران شده، سامانهٔ تحلیلی جدا معنا پیدا می‌کند. در بانک آرین
        هستهٔ تراکنشی سر جایش ماند و تحلیل به موتور ستونی سپرده شد.
      </>
    ),
    mode: 'split',
    oltpMark: 'ok',
    olapMark: 'ok',
  },
]

function ColumnBlock({
  x,
  y,
  width,
  height,
  mark,
}: {
  x: number
  y: number
  width: number
  height: number
  mark: Mark
}) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={3}
      strokeWidth={1.1}
      className={boxClass(mark)}
    />
  )
}

export function Clickhouse2OltpOlapExplainer() {
  const [step, setStep] = useState(0)
  const snapshot = SNAPSHOTS[step]

  return (
    <ExplainerFrame
      title="چرا یک پایگاه داده برای تراکنش و تحلیل هم‌زمان کافی نیست؟"
      step={step}
      total={SNAPSHOTS.length}
      caption={snapshot.caption}
      onPrev={() => setStep((current) => Math.max(0, current - 1))}
      onNext={() => setStep((current) => Math.min(SNAPSHOTS.length - 1, current + 1))}
      onReset={() => setStep(0)}
      figureLabel="مقایسه بار کاری OLTP و OLAP و سه پیامد چیدمان داده: نوشتن دسته‌ای، به‌روزرسانی نقطه‌ای گران و فشرده‌سازی بهتر"
      viewBox="0 0 680 380"
      minWidth={620}
      context={
        <span>
          OLTP: many small ops · few rows · ms latency | OLAP: few huge queries ·
          millions/billions rows · seconds+
        </span>
      }
      footnote="نسبت‌های فشرده‌سازی در گام فشرده‌سازی نمونه‌اند و به داده، نوع ستون و کدک بستگی دارند. اعداد مثال هم فرض سناریو هستند."
    >
      <rect
        x={24}
        y={28}
        width={300}
        height={120}
        rx={10}
        strokeWidth={1.6}
        className={boxClass(snapshot.oltpMark)}
      />
      <text
        x={174}
        y={54}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        OLTP — تراکنشی
      </text>
      <text
        x={44}
        y={82}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        many small operations
      </text>
      <text
        x={44}
        y={104}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        each touches a few rows
      </text>
      <text
        x={44}
        y={126}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        latency: few ms
      </text>

      <text
        x={340}
        y={94}
        textAnchor="middle"
        fontSize={11}
        fontWeight={700}
        className="fill-slate-400 dark:fill-slate-500"
      >
        vs
      </text>

      <rect
        x={356}
        y={28}
        width={300}
        height={120}
        rx={10}
        strokeWidth={1.6}
        className={boxClass(snapshot.olapMark)}
      />
      <text
        x={506}
        y={54}
        textAnchor="middle"
        fontSize={13}
        fontWeight={700}
        className="fill-slate-900 dark:fill-slate-100"
      >
        OLAP — تحلیلی
      </text>
      <text
        x={376}
        y={82}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        few huge queries
      </text>
      <text
        x={376}
        y={104}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        millions / billions of rows
      </text>
      <text
        x={376}
        y={126}
        fontSize={10}
        className="fill-slate-700 font-mono dark:fill-slate-200"
      >
        latency: seconds or more
      </text>

      <rect
        x={24}
        y={170}
        width={632}
        height={180}
        rx={10}
        strokeWidth={1.3}
        className={boxClass('idle')}
      />

      {snapshot.mode === 'overview' ? (
        <>
          <rect
            x={44}
            y={198}
            width={280}
            height={124}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={184}
            y={224}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            یک تراکنش
          </text>
          <text
            x={184}
            y={254}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UPDATE accounts
          </text>
          <text
            x={184}
            y={274}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            SET balance = balance - 500
          </text>
          <text
            x={184}
            y={294}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            WHERE id = 42
          </text>
          <text
            x={184}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            1 row · 2 ms
          </text>

          <rect
            x={356}
            y={198}
            width={280}
            height={124}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={496}
            y={224}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            یک گزارش
          </text>
          <text
            x={496}
            y={254}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            SELECT hour, count(*)
          </text>
          <text
            x={496}
            y={274}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            FROM events
          </text>
          <text
            x={496}
            y={294}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            WHERE code &gt;= 500 GROUP BY hour
          </text>
          <text
            x={496}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            1B rows · 3 columns · 8 s
          </text>
        </>
      ) : null}

      {snapshot.mode === 'oltp' ? (
        <>
          <text
            x={56}
            y={200}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ردیف کامل کنار هم
          </text>
          <rect
            x={56}
            y={216}
            width={252}
            height={72}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          {['id: 42', 'balance', 'branch', 'updated_at'].map((label, index) => (
            <g key={label}>
              <rect
                x={68 + index * 58}
                y={234}
                width={52}
                height={36}
                rx={5}
                strokeWidth={1.1}
                className={boxClass('active')}
              />
              <text
                x={94 + index * 58}
                y={256}
                textAnchor="middle"
                fontSize={8}
                className="fill-slate-800 font-mono dark:fill-slate-100"
              >
                {label}
              </text>
            </g>
          ))}
          <text
            x={56}
            y={312}
            fontSize={10}
            className="fill-slate-600 dark:fill-slate-300"
          >
            ردیف‌ها کنار هم ذخیره می‌شوند؛ استعلام یک ردیف سریع است.
          </text>

          {[
            'tx 1: update row 42',
            'tx 2: update row 17',
            'tx 3: read row 9',
            'tx 4: update row 51',
          ].map((line, index) => {
            const x = 356 + (index % 2) * 144
            const y = 200 + Math.floor(index / 2) * 44
            return (
              <g key={line}>
                <rect
                  x={x}
                  y={y}
                  width={132}
                  height={32}
                  rx={6}
                  strokeWidth={1.2}
                  className={boxClass('active')}
                />
                <text
                  x={x + 66}
                  y={y + 20}
                  textAnchor="middle"
                  fontSize={9}
                  className="fill-slate-800 font-mono dark:fill-slate-100"
                >
                  {line}
                </text>
              </g>
            )
          })}
          <text
            x={356}
            y={312}
            fontSize={10}
            className="fill-slate-600 dark:fill-slate-300"
          >
            عملیات کوچک و پیوسته، هر کدام روی چند ردیف.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'olap' ? (
        <>
          <text
            x={56}
            y={200}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            یک کوئری روی ۱ میلیارد ردیف؛ فقط ۳ ستون از ۱۰۰ ستون لازم است
          </text>
          {Array.from({ length: 25 }).map((_, index) => {
            const active = index === 2 || index === 10 || index === 18
            return (
              <ColumnBlock
                key={index}
                x={56 + index * 20}
                y={216}
                width={15}
                height={44}
                mark={active ? 'active' : 'muted'}
              />
            )
          })}
          <text
            x={56}
            y={282}
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            هر بلوک نمایندهٔ ۴ ستون است؛ فقط ستون‌های لازم درخواست می‌شوند.
          </text>
          <rect
            x={236}
            y={294}
            width={208}
            height={38}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={340}
            y={318}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            SUM / AVG / COUNT
          </text>
        </>
      ) : null}

      {snapshot.mode === 'layout' ? (
        <>
          <text
            x={44}
            y={198}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            همان جدول، دو چیدمان
          </text>
          <text
            x={44}
            y={230}
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ذخیره‌سازی ردیفی
          </text>
          <rect
            x={160}
            y={216}
            width={452}
            height={22}
            rx={6}
            strokeWidth={1.2}
            className={boxClass('warn')}
          />
          <text
            x={386}
            y={232}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            100 / 100 columns read
          </text>
          <text
            x={44}
            y={282}
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ذخیره‌سازی ستونی
          </text>
          <rect
            x={160}
            y={268}
            width={452}
            height={22}
            rx={6}
            strokeWidth={1.2}
            className={boxClass('muted')}
          />
          <rect
            x={160}
            y={268}
            width={14}
            height={22}
            rx={4}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={184}
            y={284}
            fontSize={10}
            fontWeight={700}
            className="fill-emerald-700 font-mono dark:fill-emerald-300"
          >
            3 / 100 columns = 3%
          </text>
          <text
            x={44}
            y={324}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر نوار ۱۰۰٪ ستون‌های جدول است؛ فقط ستون‌های لازم خوانده می‌شوند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'batch' ? (
        <>
          <rect
            x={44}
            y={196}
            width={280}
            height={132}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={184}
            y={220}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            OLTP: نوشتن تک‌ردیفی
          </text>
          {Array.from({ length: 6 }).map((_, index) => (
            <rect
              key={index}
              x={62 + index * 41}
              y={240}
              width={32}
              height={26}
              rx={5}
              strokeWidth={1.2}
              className={boxClass('active')}
            />
          ))}
          <text
            x={184}
            y={292}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            INSERT row 1 · UPDATE row 2 · ...
          </text>
          <text
            x={184}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            هر ردیف مستقل، همان لحظه
          </text>

          <rect
            x={356}
            y={196}
            width={280}
            height={132}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          <text
            x={496}
            y={220}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            OLAP: نوشتن دسته‌ای
          </text>
          <rect
            x={380}
            y={238}
            width={232}
            height={44}
            rx={7}
            strokeWidth={1.4}
            className={boxClass('active')}
          />
          {Array.from({ length: 16 }).map((_, index) => (
            <rect
              key={index}
              x={390 + (index % 8) * 27}
              y={246 + Math.floor(index / 8) * 14}
              width={21}
              height={9}
              rx={2}
              className="fill-primary-200 dark:fill-primary-800"
            />
          ))}
          <text
            x={496}
            y={302}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-600 font-mono dark:fill-slate-300"
          >
            INSERT 100,000 rows
          </text>
          <text
            x={496}
            y={320}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            یک بلوک، بعد ادغام در پس‌زمینه
          </text>
        </>
      ) : null}

      {snapshot.mode === 'point' ? (
        <>
          <rect
            x={44}
            y={196}
            width={280}
            height={132}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('ok')}
          />
          <text
            x={184}
            y={220}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            OLTP: تغییر یک ردیف
          </text>
          <text
            x={184}
            y={250}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UPDATE ... WHERE id = 42
          </text>
          <rect
            x={68}
            y={266}
            width={232}
            height={24}
            rx={5}
            strokeWidth={1.2}
            className={boxClass('ok')}
          />
          <text
            x={184}
            y={283}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-800 font-mono dark:fill-slate-100"
          >
            1 row · few ms
          </text>
          <text
            x={184}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ردیف همان‌جا کنار بقیهٔ ستون‌هایش است
          </text>

          <rect
            x={356}
            y={196}
            width={280}
            height={132}
            rx={8}
            strokeWidth={1.4}
            className={boxClass('warn')}
          />
          <text
            x={496}
            y={220}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            OLAP: تغییر یک ردیف
          </text>
          <text
            x={496}
            y={250}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-700 font-mono dark:fill-slate-200"
          >
            UPDATE ... WHERE id = 42
          </text>
          <rect
            x={380}
            y={266}
            width={232}
            height={24}
            rx={5}
            strokeWidth={1.2}
            className={boxClass('warn')}
          />
          <text
            x={496}
            y={283}
            textAnchor="middle"
            fontSize={9}
            className="fill-amber-700 font-mono dark:fill-amber-300"
          >
            part rewrite · scans data · atypical
          </text>
          <text
            x={496}
            y={312}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            گران و غیرمعمول؛ اصلاح نسخه‌دار، نه UPDATE درجا
          </text>
        </>
      ) : null}

      {snapshot.mode === 'compress' ? (
        <>
          <text
            x={44}
            y={198}
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            فشرده‌سازی: نمونهٔ مقایسه‌ای
          </text>
          <text
            x={44}
            y={230}
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ردیفی (انواع مخلوط)
          </text>
          <rect
            x={210}
            y={216}
            width={402}
            height={22}
            rx={6}
            className="fill-slate-200 dark:fill-slate-800"
          />
          <rect
            x={210}
            y={216}
            width={181}
            height={22}
            rx={6}
            className="fill-amber-500 dark:fill-amber-400"
          />
          <text
            x={300}
            y={232}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ~45% of raw size
          </text>

          <text
            x={44}
            y={292}
            fontSize={10}
            className="fill-slate-700 dark:fill-slate-200"
          >
            ستونی (هم‌جنس)
          </text>
          <rect
            x={210}
            y={278}
            width={402}
            height={22}
            rx={6}
            className="fill-slate-200 dark:fill-slate-800"
          />
          <rect
            x={210}
            y={278}
            width={72}
            height={22}
            rx={6}
            className="fill-emerald-500 dark:fill-emerald-400"
          />
          <text
            x={300}
            y={294}
            textAnchor="middle"
            fontSize={10}
            fontWeight={700}
            className="fill-slate-900 font-mono dark:fill-slate-100"
          >
            ~18% of raw size
          </text>
          <text
            x={44}
            y={330}
            fontSize={9}
            className="fill-slate-500 dark:fill-slate-400"
          >
            ستون شعبه و نوع تراکنش مقدارهای تکراری دارند؛ الگو در کنار هم می‌ماند.
          </text>
        </>
      ) : null}

      {snapshot.mode === 'split' ? (
        <>
          <text
            x={340}
            y={196}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            دو نقش، دو موتور
          </text>
          <rect
            x={44}
            y={212}
            width={264}
            height={104}
            rx={8}
            strokeWidth={1.5}
            className={boxClass('ok')}
          />
          <text
            x={176}
            y={238}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            PostgreSQL
          </text>
          <text
            x={176}
            y={262}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-600 dark:fill-slate-300"
          >
            هستهٔ تراکنشی بانک
          </text>
          <text
            x={176}
            y={286}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            writes · point updates · ms
          </text>
          <path
            d="M340 210 L340 330"
            fill="none"
            strokeDasharray="4 4"
            strokeWidth={1.4}
            className={edgeClass(false)}
          />
          <rect
            x={372}
            y={212}
            width={264}
            height={104}
            rx={8}
            strokeWidth={1.5}
            className={boxClass('ok')}
          />
          <text
            x={504}
            y={238}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            className="fill-slate-900 dark:fill-slate-100"
          >
            ClickHouse
          </text>
          <text
            x={504}
            y={262}
            textAnchor="middle"
            fontSize={10}
            className="fill-slate-600 dark:fill-slate-300"
          >
            موتور تحلیلی
          </text>
          <text
            x={504}
            y={286}
            textAnchor="middle"
            fontSize={9}
            className="fill-slate-500 font-mono dark:fill-slate-400"
          >
            few columns · aggregates · seconds
          </text>
        </>
      ) : null}
    </ExplainerFrame>
  )
}
