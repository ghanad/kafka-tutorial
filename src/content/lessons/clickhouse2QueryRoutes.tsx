import { Clickhouse2QueryRoutesExplainer } from '../../components/simulators/Clickhouse2QueryRoutesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const reportViews = `-- ویوهای سطح گزارش، ویوی معمولی‌اند نه Materialized View
CREATE VIEW analytics.report_tx_daily AS
SELECT
    day,
    branch,
    channel,
    tx_type,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.tx_daily_agg
GROUP BY day, branch, channel, tx_type;

-- میانگین وزنی هفتگی از همان جدول روزانه؛ جدول هفتگی فعلاً ساخته نمی‌شود.
-- شروع هفته و mode تابع باید با تقویم بانک یکی باشد و در نسخهٔ هدف بررسی شود.
CREATE VIEW analytics.report_tx_weekly AS
SELECT
    toStartOfWeek(day)              AS week,
    branch,
    sum(amount_sum) / sum(tx_count) AS avg_amount,
    sum(tx_count)                   AS tx_count
FROM analytics.tx_daily_agg
GROUP BY week, branch;

CREATE VIEW analytics.report_customer_monthly AS
SELECT
    month,
    customer_id,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.customer_monthly_agg
GROUP BY month, customer_id;`

const routeQueries = `-- تعریف مرزها در همهٔ گزارش‌ها یکی است:
-- today_tehran = toDate(toTimeZone(now(), 'Asia/Tehran'))
-- «ماه گذشته»: [toStartOfMonth(today_tehran) - 1 MONTH, toStartOfMonth(today_tehran))
-- «۳۰ روز کامل اخیر»: [today_tehran - 30, today_tehran) = ۳۰ تاریخ
-- «سه ماه اخیر»: [toStartOfMonth(today_tehran) - 3 MONTH, toStartOfMonth(today_tehran))

-- ۱) داشبورد مدیریتی: امروز (ناقص) و دیروز (کامل) جدا برچسب می‌خورند
WITH toDate(toTimeZone(now(), 'Asia/Tehran')) AS today_tehran
SELECT
    if(day = today_tehran, 'today_so_far', 'yesterday_full') AS label,
    branch,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.tx_daily_agg
WHERE day IN (today_tehran, today_tehran - 1)
GROUP BY label, branch
ORDER BY branch, label;

-- ۲) گزارش ماهانه: ماه کامل تقویمی قبل، از همان جدول روزانه
WITH toDate(toTimeZone(now(), 'Asia/Tehran')) AS today_tehran
SELECT
    channel,
    tx_type,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.tx_daily_agg
WHERE day >= toStartOfMonth(today_tehran) - INTERVAL 1 MONTH
  AND day <  toStartOfMonth(today_tehran)
GROUP BY channel, tx_type;

-- ۳) روند هفتگی: میانگین وزنی از جدول روزانه؛ بدون جدول هفتگی
WITH toDate(toTimeZone(now(), 'Asia/Tehran')) AS today_tehran
SELECT
    toStartOfWeek(day) AS week,
    branch,
    sum(amount_sum) / sum(tx_count) AS avg_amount,
    sum(tx_count)                   AS tx_count
FROM analytics.tx_daily_agg
WHERE day >= today_tehran - 84
  AND day <  today_tehran
GROUP BY week, branch
ORDER BY week, branch;

-- ۴الف) جست‌وجوی تراکنش با tx_id: مرجع نهایی هستهٔ تراکنش است (شبه‌کد PostgreSQL)
-- SELECT ... FROM core.transactions WHERE tx_id = :tx_id;
--
-- ۴ب) تاریخچهٔ همان تراکنش در تحلیل (برای حسابرسی، نه گزارش موفق):
-- SELECT revision, tx_time, status, amount, source
-- FROM analytics.tx_events
-- WHERE tx_id = 8842
-- ORDER BY revision DESC;

-- ۴ج) جست‌وجوی تراکنش‌های یک مشتری: کد ملی در سامانهٔ هویت به customer_id ترجمه می‌شود
SELECT tx_time, tx_id, branch, channel, amount, status
FROM analytics.tx_by_customer
WHERE customer_id = 482019
  AND tx_time >= toDateTime('2026-12-01 00:00:00', 'Asia/Tehran')
ORDER BY tx_time DESC
LIMIT 50;

-- ۵) رفتار مشتری: سه ماه کامل تقویمی قبل از ماه جاری
WITH toDate(toTimeZone(now(), 'Asia/Tehran')) AS today_tehran
SELECT
    month,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.customer_monthly_agg
WHERE customer_id = 482019
  AND month >= toStartOfMonth(today_tehran) - INTERVAL 3 MONTH
  AND month <  toStartOfMonth(today_tehran)
GROUP BY month
ORDER BY month;

-- استثنا) جزئیات یک روز یک شعبه از جدول وضعیت، با شرط هم‌خوان و ستون محدود
WITH toDate(toTimeZone(now(), 'Asia/Tehran')) AS today_tehran
SELECT tx_time, tx_id, channel, amount, status
FROM analytics.tx_state
WHERE branch = 'central'
  AND tx_day = today_tehran
  AND status = 'success'
ORDER BY tx_time
LIMIT 100;`

export function Clickhouse2QueryRoutesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مسیر نهایی کوئری‌ها باید صریح نوشته شود تا بعداً کسی وسوسه نشود از جدول
        اشتباه بخواند. داشبورد مدیریتی و گزارش ماهانه و روند هفتگی از جدول تجمیعی
        روزانه می‌خوانند؛ جست‌وجوی تراکنش با <Ltr>tx_id</Ltr> به هستهٔ تراکنش می‌رود
        و جست‌وجوی تحلیلی مشتری از <Ltr>tx_by_customer</Ltr> با{' '}
        <Ltr>customer_id</Ltr>؛ گزارش رفتاری مشتری از جدول تجمیعی مشتری و ماه؛ و
        جزئیات استثنایی از جدول وضعیت. مهم‌تر از خود مسیر، تعریف صریح «پاسخ درست» و
        مرزهای زمانی است که در همهٔ گزارش‌ها یکی است.
      </p>

      <p>
        نمودار تعاملی زیر نقشهٔ گزارش به جدول را نشان می‌دهد. در گام‌های ۷ و ۸
        می‌بینیم ویوهای سطح گزارش چطور نام و ستون‌ها را ثابت نگه می‌دارند و قانون
        «از کدام جدول و چرا» جلوی بازگشت تدریجی کوئری‌ها به دادهٔ خام را می‌گیرد.
      </p>

      <Clickhouse2QueryRoutesExplainer />

      <h2>مرزهای زمانی و سیاست وضعیت را صریح تعریف کنید</h2>

      <p>
        «ماه گذشته»، «۳۰ روز اخیر» و «سه ماه اخیر» تعریف‌های یکسانی ندارند و اگر
        در کوئری‌ها پراکنده نوشته شوند، گزارش‌ها با هم اختلاف پیدا می‌کنند. بانک
        آرین این تعریف‌ها را به‌عنوان فرض سیاستی خودش ثبت می‌کند؛ این‌ها قانون عمومی
        نیستند:
      </p>

      <div className="my-6 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">نام بازه</th>
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">مرز در Asia/Tehran</th>
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">نکته</th>
            </tr>
          </thead>
          <tbody className="text-slate-700 dark:text-slate-300">
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">روز جاری</td>
              <td className="p-3"><Ltr>tx_day = toDate(toTimeZone(now(), 'Asia/Tehran'))</Ltr></td>
              <td className="p-3">ناقص است؛ جدا از روز کامل نمایش داده شود</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">ماه گذشته</td>
              <td className="p-3"><Ltr>day &gt;= toStartOfMonth(today) - 1 MONTH AND day &lt; toStartOfMonth(today)</Ltr></td>
              <td className="p-3">ماه کامل تقویمی قبل</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">۳۰ روز کامل اخیر</td>
              <td className="p-3"><Ltr>day &gt;= today - 30 AND day &lt; today</Ltr></td>
              <td className="p-3">۳۰ تاریخ؛ اگر امروز هم حساب شود ۳۱ تاریخ می‌شود</td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">سه ماه اخیر</td>
              <td className="p-3"><Ltr>month &gt;= toStartOfMonth(today) - 3 MONTH AND month &lt; toStartOfMonth(today)</Ltr></td>
              <td className="p-3">سه ماه کامل تقویمی قبل؛ «۹۰ روز» تعریف جداگانه دارد</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Callout variant="warning" title="وضعیت‌ها چه اثری بر گزارش موفق دارند؟">
        <p>
          در قرارداد این پروژه فقط تراکنشی که آخرین وضعیت معتبرش <Ltr>success</Ltr>{' '}
          است در شمارش و جمع مبلغ موفق می‌آید. تراکنش‌های <Ltr>pending</Ltr>،{' '}
          <Ltr>failed</Ltr>، <Ltr>reversed</Ltr> و <Ltr>deleted</Ltr> در گزارش
          موفق شمرده نمی‌شوند، اما در تاریخچه و جست‌وجوی حسابرسی باقی می‌مانند. این
          یک فرض سیاست بانک است؛ اگر کسب‌وکار بخواهد تراکنش‌های معلق یا برگشتی را
          جداگانه ببیند، باید ستون و گزارش جداگانه تعریف شود، نه اینکه فیلتر موفق
          را دستکاری کند.
        </p>
      </Callout>

      <h2>مسیر هر گزارش روی یک نگاه</h2>

      <div className="my-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">گزارش</th>
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">جدول مقصد</th>
              <th className="p-3 text-start font-bold text-slate-900 dark:text-slate-100">شرط و نکته</th>
            </tr>
          </thead>
          <tbody className="text-slate-700 dark:text-slate-300">
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">داشبورد مدیریتی</td>
              <td className="p-3">جدول تجمیعی روزانه</td>
              <td className="p-3">امروز ناقص و دیروز کامل جدا برچسب می‌خورند</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">گزارش ماهانهٔ نظارتی</td>
              <td className="p-3">همان جدول روزانه</td>
              <td className="p-3">مرز صریح ماه کامل + گروه‌بندی کانال و نوع</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">روند هفتگی میانگین</td>
              <td className="p-3">همان جدول روزانه</td>
              <td className="p-3">میانگین وزنی <Ltr>sum(amount_sum) / sum(tx_count)</Ltr>؛ جدول هفتگی فعلاً ساخته نمی‌شود</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">جست‌وجوی یک تراکنش</td>
              <td className="p-3"><Ltr>tx_id</Ltr>: هستهٔ تراکنش · مشتری: <Ltr>tx_by_customer</Ltr></td>
              <td className="p-3">کد ملی در سامانهٔ هویت به <Ltr>customer_id</Ltr> ترجمه می‌شود</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">رفتار مشتری سه‌ماهه</td>
              <td className="p-3">جدول تجمیعی مشتری و ماه</td>
              <td className="p-3">سه ماه کامل تقویمی قبل؛ <Ltr>customer_id</Ltr></td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">جزئیات استثنایی</td>
              <td className="p-3">جدول وضعیت <Ltr>tx_state</Ltr></td>
              <td className="p-3">شرط شعبه و روز هم‌خوان با <Ltr>ORDER BY</Ltr> + دلیل</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        کوئری روی جدول وضعیت فقط برای موارد استثنایی و جزئیات مجاز است: مثلاً وقتی
        کارشناس پشتیبانی باید فهرست تراکنش‌های یک روز یک شعبه را ببیند. برای این کار
        هم شرط شعبه و روز را می‌گذارد که با کلید مرتب‌سازی جدول وضعیت همخوان است، و
        ستون‌های محدود را انتخاب می‌کند. قانون تیم این بود: هر کوئری جدید ابتدا باید
        بگوید از کدام جدول می‌خواند و چرا؛ اگر جواب «جدول وضعیت» بود، باید دلیلش در
        توضیح بیاید. جست‌وجوی مستقیم در تاریخچه برای حسابرسی و بازبینی نسخه‌ها مجاز
        است، نه برای داشبورد روزمره.
      </p>

      <CodeBlock code={routeQueries} language="sql" filename="کوئری‌های مسیر گزارش‌ها" />

      <h2>ویوهای سطح گزارش: تثبیت نام و ستون‌ها</h2>

      <p>
        یک ابزار عملی که به این مسیر کمک کرد، تعریف ویوهای سطح گزارش روی جدول‌های
        تجمیعی است: ویوی معمولی، نه <Ltr>Materialized View</Ltr>. این ویوها نام و
        ستون‌های گزارش را ثابت و معنادار می‌کنند. بعد کوئری داشبورد به جای درگیر شدن
        با دانه‌بندی و جمع‌ها، از یک ویوی ساده می‌خواند. اگر دانه‌بندی جدول عوض شود،
        فقط ویو تغییر می‌کند، نه ده‌ها کوئری. دقت کنید ویوی گزارش باید دقیقاً با
        قرارداد «فقط وضعیت موفق» و مرزهای زمانی یکی باشد؛ وگرنه فقط نام را عوض
        می‌کند و گزارش را درست نمی‌کند.
      </p>

      <CodeBlock code={reportViews} language="sql" filename="ویوهای سطح گزارش" />

      <Callout variant="info" title="ویوی گزارش با Materialized View فرق دارد">
        <p>
          <Ltr>Materialized View</Ltr> در <Ltr>ClickHouse</Ltr> تریگر روی درج است و
          داده را در جدول مقصد می‌نویسد. ویوی معمولی فقط یک نام برای یک کوئری است که
          هنگام خواندن اجرا می‌شود و داده‌ای ذخیره نمی‌کند. ویوهای سطح گزارش از جنس
          دومی‌اند: لایهٔ نام‌گذاری و انتزاع، نه یک کپی دیگر از داده.
        </p>
      </Callout>

      <DeepDive title="چرا ویوی گزارش و قانون «از کدام جدول و چرا» مهم است؟">
        <DeepDiveSection title="کاهش اتصال کوئری به دانه‌بندی جدول">
          <p>
            وقتی داشبورد مستقیم از <Ltr>tx_daily_agg</Ltr> می‌خواند، هر تغییر در
            دانه‌بندی یا نام ستون‌ها باید در همهٔ کوئری‌ها تکرار شود. با یک ویوی
            گزارش، قرارداد خروجی ثابت می‌ماند و تغییر داخلی یک نقطه دارد. این همان
            اصل جداسازی است که در نهایت تغییر ساختار را قابل بازبینی می‌کند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="تفکیک گروه‌بندی از جمع در ویو">
          <p>
            در ویوی گزارش روزانه، <Ltr>GROUP BY</Ltr> و <Ltr>sum</Ltr> دوباره آمده
            تا ردیف‌های ادغام‌نشدهٔ <Ltr>SummingMergeTree</Ltr> هم درست جمع شوند.
            داشبوردی که از این ویو می‌خواند لازم نیست جزئیات موتور را بداند. برای
            گزارش ماهانه، همان جدول با <Ltr>WHERE</Ltr> روی بازه و <Ltr>GROUP BY</Ltr>{' '}
            کانال و نوع استفاده می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="وقتی جدول وضعیت واقعاً لازم است">
          <p>
            گزارش‌های جزئیات مثل «فهرست تراکنش‌های یک روز یک شعبه» یا پاسخ به یک
            استعلام حسابرسی نیاز به ردیف‌های وضعیت یا تاریخچه دارند. شرط شعبه و روز با{' '}
            <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> همخوان است و در صورت امکان
            بازهٔ زمان را هم اضافه می‌کند. ستون‌ها را نام‌برده انتخاب کنید و از{' '}
            <Ltr>SELECT *</Ltr> پرهیز کنید؛ دلیل رفتن به جدول وضعیت یا تاریخچه را در
            توضیح کوئری یا مستند گزارش بنویسید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>خواندن داشبورد از جدول وضعیت یا تاریخچه:</strong> وسوسه‌ای که همه‌چیز
        را ساده به نظر می‌رساند، اما جدول وضعیت را در مسیر پرتکرارترین کوئری قرار
        می‌دهد و مزیت جدول‌های تجمیعی را از بین می‌برد.
      </p>

      <p>
        <strong>نام ستون و نام بازه‌های ناهماهنگ:</strong> جمع زدن ستونی مثل{' '}
        <Ltr>total_amount</Ltr> روی جدولی که ستونش <Ltr>amount_sum</Ltr> است، یا
        تعریف «۳۰ روز اخیر» با <Ltr>today - 30</Ltr> تا <Ltr>today</Ltr> با احتساب
        امروز (که ۳۱ تاریخ و یک روز ناقص می‌شود) باعث خطا یا اختلاف گزارش می‌شود.
        نام‌ها و مرزها را در یک قرارداد مرکزی ثابت کنید.
      </p>

      <p>
        <strong>ساختن ویوی گزارش به‌جای جدول تجمیعی:</strong> ویوی معمولی روی دادهٔ
        خام دادهٔ اضافه‌ای آماده نمی‌کند و فقط نام کوئری را عوض می‌کند. ویوی سطح
        گزارش باید روی جدول تجمیعی ساخته شود، نه جایگزین آن.
      </p>

      <p>
        <strong>فیلتر تاریخ با تابع روی ستون:</strong> نوشتن شرطی مثل{' '}
        <Ltr>toYYYYMM(day) = 202612</Ltr> به جای <Ltr>day &gt;= ...</Ltr> می‌تواند
        هرس پارتیشن را از کار بیندازد. شرط را روی خود ستون تاریخ بنویسید و مرزهای
        منطقهٔ زمانی را صریح کنید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        مسیر هر گزارش صریح است: سه گزارش جمعی از جدول تجمیعی روزانه می‌خوانند
        (هفتگی هم فعلاً از همان جدول ساخته می‌شود)، گزارش رفتار مشتری از جدول تجمیعی
        مشتری و ماه، جست‌وجوی تراکنش با <Ltr>tx_id</Ltr> به هستهٔ تراکنش و جست‌وجوی
        مشتری به <Ltr>tx_by_customer</Ltr> با <Ltr>customer_id</Ltr> می‌رود، و جدول
        وضعیت فقط برای جزئیات استثنایی با شرط همخوان با کلید مرتب‌سازی و ستون‌های
        محدود به کار می‌رود. مرزهای زمانی، منطقهٔ زمانی و سیاست وضعیت در همه جا یکی
        است و ویوهای گزارش نام و ستون‌ها را ثابت نگه می‌دارند.
      </p>
    </>
  )
}
