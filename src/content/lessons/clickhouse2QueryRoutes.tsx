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
GROUP BY day, branch, channel, tx_type

CREATE VIEW analytics.report_tx_weekly AS
SELECT
    week,
    branch,
    sum(amount_sum) / sum(tx_count) AS avg_amount,
    sum(tx_count)                   AS tx_count
FROM analytics.tx_weekly_agg
GROUP BY week, branch`

const routeQueries = `-- ۱) داشبورد مدیریتی: از جدول تجمیعی روزانه با شرط پارتیشن
SELECT branch, sum(tx_count) AS tx_count, sum(total_amount) AS total
FROM analytics.tx_daily_agg
WHERE day = today()
GROUP BY branch

-- ۲) گزارش ماهانه: همان جدول، بازهٔ بلندتر و گروه‌بندی کانال و نوع
SELECT channel, tx_type, sum(tx_count) AS tx_count, sum(amount_sum) AS total
FROM analytics.tx_daily_agg
WHERE day >= today() - 30
GROUP BY channel, tx_type

-- ۳) روند هفتگی: میانگین از جمع و شمارش
SELECT week, branch, sum(amount_sum) / sum(tx_count) AS avg_amount
FROM analytics.tx_weekly_agg
GROUP BY week, branch

-- ۴) جست‌وجوی تراکنش: جدول ثانویه با شرط کد ملی و بازهٔ محدود
SELECT tx_time, branch, channel, amount, status
FROM analytics.tx_by_national_id
WHERE national_id = '0012345678'
  AND tx_time >= now() - INTERVAL 30 DAY
ORDER BY tx_time DESC
LIMIT 50

-- ۵) رفتار مشتری: جدول تجمیعی مشتری و ماه
SELECT month, sum(tx_count) AS tx_count, sum(amount_sum) AS total
FROM analytics.customer_monthly_agg
WHERE national_id = '0012345678'
  AND month >= toStartOfMonth(today() - INTERVAL 3 MONTH)
GROUP BY month
ORDER BY month

-- استثنا) جزئیات یک روز یک شعبه از جدول خام، با شرط همخوان و ستون محدود
SELECT tx_time, tx_id, channel, amount, status
FROM analytics.tx
WHERE branch = 'central'
  AND tx_day = today()
ORDER BY tx_time
LIMIT 100`

export function Clickhouse2QueryRoutesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مسیر نهایی کوئری‌ها باید صریح نوشته شود تا بعداً کسی وسوسه نشود از جدول اشتباه
        بخواند. داشبورد مدیریتی از جدول تجمیعی روزانه می‌خواند، گزارش ماهانه هم از
        همان جدول با بازهٔ بلندتر و گروه‌بندی متفاوت، روند هفتگی از جدول سوم و
        میانگین را از جمع و شمارش حساب می‌کند، جست‌وجوی تراکنش از جدول ثانویه، و
        گزارش رفتاری مشتری از جدول تجمیعی مشتری و ماه.
      </p>

      <p>
        نمودار تعاملی زیر نقشهٔ گزارش به جدول را نشان می‌دهد. در گام‌های ۶ و ۷
        می‌بینیم جدول خام فقط برای استثنای جزئیات مجاز است و ویوهای سطح گزارش چطور
        این مسیر را پایدار نگه می‌دارند.
      </p>

      <Clickhouse2QueryRoutesExplainer />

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
              <td className="p-3">شرط تاریخ روی کلید پارتیشن</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">گزارش ماهانهٔ نظارتی</td>
              <td className="p-3">همان جدول روزانه</td>
              <td className="p-3">بازهٔ بلندتر + گروه‌بندی کانال و نوع</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">روند هفتگی میانگین</td>
              <td className="p-3">جدول تجمیعی هفتگی</td>
              <td className="p-3">میانگین از جمع و شمارش</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">جست‌وجوی تراکنش</td>
              <td className="p-3">جدول ثانویه</td>
              <td className="p-3">کد ملی + بازهٔ محدود زمان</td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-3 font-semibold">رفتار مشتری سه‌ماهه</td>
              <td className="p-3">جدول تجمیعی مشتری و ماه</td>
              <td className="p-3">کوچک، از جدول ثانویه</td>
            </tr>
            <tr>
              <td className="p-3 font-semibold">جزئیات استثنایی</td>
              <td className="p-3">جدول خام</td>
              <td className="p-3">شرط شعبه و روز همخوان با ORDER BY + دلیل</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p>
        کوئری روی جدول خام فقط برای موارد استثنایی و جزئیات مجاز است: مثلاً وقتی
        کارشناس پشتیبانی باید فهرست تراکنش‌های یک روز یک شعبه را ببیند. برای این کار
        هم شرط شعبه و روز را می‌گذارد که با کلید مرتب‌سازی جدول اصلی همخوان است، و
        ستون‌های محدود را انتخاب می‌کند. قانون تیم این بود: هر کوئری جدید ابتدا باید
        بگوید از کدام جدول می‌خواند و چرا؛ اگر جواب «جدول خام» بود، باید دلیلش در
        توضیح بیاید.
      </p>

      <CodeBlock code={routeQueries} language="sql" filename="کوئری‌های مسیر گزارش‌ها" />

      <h2>ویوهای سطح گزارش: تثبیت نام و ستون‌ها</h2>

      <p>
        یک ابزار عملی که به این مسیر کمک کرد، تعریف ویوهای سطح گزارش روی جدول‌های
        تجمیعی است: ویوی معمولی، نه <Ltr>Materialized View</Ltr>. این ویوها نام و
        ستون‌های گزارش را ثابت و معنادار می‌کنند. بعد کوئری داشبورد به جای درگیر شدن
        با دانه‌بندی و جمع‌ها، از یک ویوی ساده می‌خواند. اگر دانه‌بندی جدول عوض شود،
        فقط ویو تغییر می‌کند، نه ده‌ها کوئری.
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
            گزارش ماهانه، همان ویو با <Ltr>WHERE</Ltr> روی بازه و{' '}
            <Ltr>GROUP BY</Ltr> کانال و نوع استفاده می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="وقتی جدول خام واقعاً لازم است">
          <p>
            گزارش‌های جزئیات مثل «فهرست تراکنش‌های یک روز یک شعبه» یا پاسخ به یک
            استعلام حسابرسی نیاز به ردیف‌های خام دارند. شرط شعبه و روز با{' '}
            <Ltr>ORDER BY (branch, tx_day, tx_time)</Ltr> همخوان است و در صورت
            امکان بازهٔ زمان را هم اضافه می‌کند. ستون‌ها را نام‌برده انتخاب کنید و از{' '}
            <Ltr>SELECT *</Ltr> پرهیز کنید؛ دلیل رفتن به جدول خام را در توضیح کوئری
            یا مستند گزارش بنویسید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>خواندن داشبورد از جدول خام:</strong> وسوسه‌ای که همه‌چیز را ساده به
        نظر می‌رساند، اما جدول خام را در مسیر پرتکرارترین کوئری قرار می‌دهد و
        مزیت جدول‌های تجمیعی را از بین می‌برد.
      </p>

      <p>
        <strong>ساختن ویوی گزارش به‌جای جدول تجمیعی:</strong> ویوی معمولی روی جدول خام
        دادهٔ اضافه‌ای آماده نمی‌کند و فقط نام کوئری را عوض می‌کند. ویوی سطح گزارش
        باید روی جدول تجمیعی ساخته شود، نه جایگزین آن.
      </p>

      <p>
        <strong>فیلتر تاریخ با تابع روی ستون:</strong> نوشتن شرطی مثل{' '}
        <Ltr>toYYYYMM(day) = 202612</Ltr> به جای <Ltr>day &gt;= ...</Ltr> می‌تواند
        هرس پارتیشن را از کار بیندازد. شرط را روی خود ستون تاریخ بنویسید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        مسیر هر گزارش صریح است: پنج گزارش از جدول‌های تجمیعی و جدول ثانویه می‌خوانند
        و جدول خام فقط برای جزئیات استثنایی با شرط همخوان با کلید مرتب‌سازی و ستون‌های
        محدود به کار می‌رود. ویوهای سطح گزارش نام و ستون‌ها را ثابت نگه می‌دارند و
        قانون «از کدام جدول و چرا» جلوی بازگشت تدریجی کوئری‌ها به جدول خام را می‌گیرد.
      </p>
    </>
  )
}
