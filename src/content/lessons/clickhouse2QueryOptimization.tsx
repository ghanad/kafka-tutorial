import { Clickhouse2QueryOptimizationExplainer } from '../../components/simulators/Clickhouse2QueryOptimizationExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const nationalIdReport = `-- روی جدول خام با ORDER BY (branch, created_at, tx_type)
-- شرط کد ملی پیشوند کلید نیست؛ کل جدول خوانده می‌شود
SELECT created_at, amount, status
FROM analytics.tx
WHERE national_id = '0012345678'
  AND created_at >= today() - 30`

const nationalIdTable = `-- جدول دوم با ترتیب مناسب همان گزارش
CREATE TABLE analytics.tx_by_national_id
(
    national_id  String,
    created_at   DateTime,
    amount       Decimal(18, 2),
    status       LowCardinality(String)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (national_id, created_at)

-- مسیر درج: Materialized View از جدول خام به جدول دوم
CREATE MATERIALIZED VIEW analytics.tx_by_national_id_mv
TO analytics.tx_by_national_id
AS
SELECT national_id, created_at, amount, status
FROM analytics.tx`

const prewhereExample = `-- بدون PREWHERE: شرط روی کد خطا بعد از خواندن جزئیات اعمال می‌شود
SELECT event_time, error_code, details
FROM analytics.app_logs
WHERE error_code = 503
  AND event_time >= now() - INTERVAL 1 DAY

-- با PREWHERE: اول ستون سبک error_code خوانده و فیلتر می‌شود
SELECT event_time, error_code, details
FROM analytics.app_logs
PREWHERE error_code = 503
WHERE event_time >= now() - INTERVAL 1 DAY`

const partitionExample = `-- جدول با پارتیشن ماهانه
-- PARTITION BY toYYYYMM(created_at)

-- خوب: شرط تاریخ روی ستون پارتیشن نوشته شده است
SELECT branch, sum(amount)
FROM analytics.tx
WHERE created_at >= today() - 10
GROUP BY branch`

const stagedAggregation = `-- گزارش‌های پرتکرار بازه‌های بزرگ از جدول متریک
SELECT day, branch, sum(amount_sum) AS total
FROM analytics.tx_daily_metric
WHERE day >= today() - 90
GROUP BY day, branch

-- جزئیات و بازه‌های کوچک از جدول خام
SELECT tx_id, created_at, amount, status
FROM analytics.tx
WHERE created_at >= now() - INTERVAL 1 HOUR`

export function Clickhouse2QueryOptimizationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        چند ابزار عملی برای خواندن سریع‌تر وجود دارد که همه‌ی آن‌ها در اصل یک کار
        می‌کنند: داده‌ی کمتری از دیسک بخوان. این ابزارها به ترتیب اثرگذاری تقریباً
        از ساختار جدول شروع می‌شوند و به متن کوئری می‌رسند.
      </p>

      <p>
        نمودار تعاملی زیر یک گزارش را گام‌به‌گام بهینه می‌کند و در هر گام تعداد
        بخش‌ها، ستون‌ها و ردیف‌های خوانده‌شده را نشان می‌دهد.
      </p>

      <Clickhouse2QueryOptimizationExplainer />

      <p>
        در گام ۲ نمودار، فیلتر روی <Ltr>national_id</Ltr> روی جدول خام هیچ بخشی را
        حذف نمی‌کند؛ گام ۳ همان گزارش را روی جدول دوم با ترتیب درست از ۱۲۰ بخش به
        ۲ بخش می‌رساند. گام ۴ اثر <Ltr>PREWHERE</Ltr> را روی ستون سنگین{' '}
        <Ltr>details</Ltr> نشان می‌دهد و گام ۶ تفاوت خواندن جدول خام و جدول متریک
        را در بازه‌ی نود روزه.
      </p>

      <h2>اول: فیلتر روی ستون کلید مرتب‌سازی</h2>

      <p>
        اگر بیشتر کوئری‌های شما روی شعبه و تاریخ است، <Ltr>ORDER BY</Ltr> را همان‌طور
        بگذارید که در فصل سوم تصمیم گرفتید. هر کوئری که شرطش پیشوندی از کلید
        مرتب‌سازی نباشد، تمام جدول را می‌خواند. این را با تجربه ثابت می‌شود، نه با
        حدس؛ در بانک آرین یک گزارش «تراکنش‌های یک شناسه‌ی ملی» روی جدول خام چنان
        کند بود که کامل رد شد و بعداً با یک جدول جداگانه با{' '}
        <Ltr>ORDER BY (national_id, created_at)</Ltr> بازنویسی شد.
      </p>

      <CodeBlock
        code={nationalIdReport}
        language="sql"
        filename="گزارش کد ملی روی جدول خام"
      />

      <CodeBlock
        code={nationalIdTable}
        language="sql"
        filename="جدول دوم با کلید مرتب‌سازی مناسب گزارش"
      />

      <p>
        این گزارش به‌جای خواندن همه‌ی بخش‌های جدول اصلی، فقط بخش‌های مربوط به همان
        کد ملی را می‌خواند. هزینه‌ی نگهداری جدول دوم هم یک <Ltr>Materialized View</Ltr>{' '}
        ساده روی درج است. این همان اصلی است که در فصل سوم دیدیم: تکرار داده در
        ترتیب‌های مختلف در <Ltr>ClickHouse</Ltr> معمول و ارزان است.
      </p>

      <h2>دوم: PREWHERE برای شرط‌های سبک و گزینشی</h2>

      <p>
        در <Ltr>ClickHouse</Ltr> شرط‌های سبک و بسیار گزینشی را می‌توان با{' '}
        <Ltr>PREWHERE</Ltr> زودتر اعمال کرد تا ستون‌های سنگین از دیسک خوانده نشوند.
        موتور خودش هم تلاش می‌کند این را خودکار تشخیص دهد، اما در کوئری‌های پیچیده
        گاهی لازم است صریح بنویسید. نمونه‌اش جدول لاگ که شرط روی کد خطای کمیاب است
        و ستون جزئیات کامل سنگین است؛ اگر شرط قبل از خواندن جزئیات اعمال شود، مصرف
        دیسک به شدت پایین می‌آید.
      </p>

      <CodeBlock
        code={prewhereExample}
        language="sql"
        filename="اعمال زودهنگام فیلتر سبک با PREWHERE"
      />

      <p>
        تفاوت <Ltr>PREWHERE</Ltr> و <Ltr>WHERE</Ltr> در ترتیب خواندن ستون‌هاست:
        ابتدا شرط‌های <Ltr>PREWHERE</Ltr> روی ستون‌های سبک اعمال می‌شوند و فقط
        ردیف‌های باقی‌مانده برای ستون‌های <Ltr>SELECT</Ltr> و شرط‌های بعدی خوانده
        می‌شوند. در مثال بالا اگر فقط ۲۰۰ ردیف از میلیون‌ها ردیف لاگ کد خطای ۵۰۳
        داشته باشند، ستون <Ltr>details</Ltr> فقط برای همان ۲۰۰ ردیف خوانده می‌شود.
      </p>

      <Callout variant="tip" title="PREWHERE را کجا به کار ببریم؟">
        <p>
          وقتی یک شرط خیلی گزینشی روی ستون سبک دارید و ستون‌های سنگین هم در{' '}
          <Ltr>SELECT</Ltr> هستند. اگر شرط تقریباً همه‌ی ردیف‌ها را رد می‌کند،{' '}
          <Ltr>PREWHERE</Ltr> بهترین دوست شماست. اگر شرط روی ستون سنگین است یا
          گزینش کمی دارد، سود چندانی ندارد.
        </p>
      </Callout>

      <h2>سوم: تجمیع مرحله‌ای</h2>

      <p>
        وقتی گزارش روی داده‌ی خام و با دانه‌بندی ریز اجرا می‌شود، هر بار همه‌ی
        ردیف‌ها را جمع می‌زند. جدول‌های تجمیعی این کار را یک بار برای همیشه انجام
        داده‌اند. الگوی درست این است: جدول خام را برای جزئیات و بازه‌های کوچک نگه
        دارید، جدول تجمیعی را برای گزارش‌های پرتکرار و بازه‌های بزرگ.
      </p>

      <CodeBlock
        code={stagedAggregation}
        language="sql"
        filename="تفکیک مسیر جدول خام و جدول تجمیعی"
      />

      <p>
        این تفکیک فقط به خاطر سرعت نیست؛ باعث می‌شود جدول خام هم کوچک‌تر و
        قابل‌مدیریت‌تر بماند. اگر همه‌چیز را از جدول خام بخواهید، ناچارید
        <Ltr>TTL</Ltr> خام را طولانی نگه دارید یا هر گزارش را با تأخیر بپذیرید.
        جدول متریک این فشار را برمی‌دارد.
      </p>

      <h2>چهارم: محدود کردن زمان با پارتیشن</h2>

      <p>
        اگر گزارش شما همیشه ده روز آخر است و جدول پارتیشن ماهانه دارد، شرط تاریخ را
        بنویسید تا کوئری فقط پارتیشن‌های مربوط را باز کند. نوشتن شرط تاریخ روی
        ستونی که کلید پارتیشن است، رایگان‌ترین بهینه‌سازی موجود است. نکته‌ی ظریف این
        است که شرط باید روی خود ستون تاریخ باشد، نه روی تابعی از آن که موتور نتواند
        پارتیشن را تشخیص دهد؛ مثلاً{' '}
        <Ltr>WHERE toDate(created_at) = today()</Ltr> ممکن است پارتیشن‌زدایی را
        سخت‌تر کند، در حالی که{' '}
        <Ltr>WHERE created_at &gt;= today()</Ltr> صریح و قابل تشخیص است.
      </p>

      <CodeBlock
        code={partitionExample}
        language="sql"
        filename="فیلتر تاریخ برای باز کردن فقط پارتیشن‌های لازم"
      />

      <DeepDive title="PREWHERE خودکار و محدودیت‌هایش">
        <DeepDiveSection title="موتور خودش چه می‌کند؟">
          <p>
            <Ltr>ClickHouse</Ltr> هنگام تحلیل کوئری بررسی می‌کند که آیا می‌تواند
            بخشی از شرط‌های <Ltr>WHERE</Ltr> را به <Ltr>PREWHERE</Ltr> منتقل کند؛
            این کار بر اساس هزینه‌ی تقریبی خواندن ستون‌ها و گزینش شرط انجام می‌شود.
            در بیشتر کوئری‌های ساده همین کافی است و نیازی به نوشتن دستی نیست.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="کجا صریح بنویسیم؟">
          <p>
            در کوئری‌های پیچیده با زیرکوئری، <Ltr>JOIN</Ltr> یا چند شرط رقیب، ممکن
            است حدس خودکار موتور بهینه نباشد. اگر با <Ltr>EXPLAIN</Ltr> یا آزمایش
            دیدید ستون سنگین قبل از فیلتر خوانده می‌شود، <Ltr>PREWHERE</Ltr> صریح
            را امتحان کنید و نتیجه را با معیار واقعی بسنجید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="PREWHERE و شرط‌های ترکیبی">
          <p>
            فقط شرط‌های روی ستون‌های سبک را در <Ltr>PREWHERE</Ltr> بگذارید. اگر
            شرط سنگینی را هم به آن منتقل کنید، ممکن است همان ستون سنگین برای همه‌ی
            بخش‌ها خوانده شود و مزیتی از بین برود. شرط‌های <Ltr>AND</Ltr> با
            اولویت گزینش بالا معمولاً بهترین کاندیدا هستند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>فیلتر روی ستون خارج از کلید مرتب‌سازی:</strong> افزودن{' '}
        <Ltr>PREWHERE</Ltr> یا تغییر متن کوئری مشکل را حل نمی‌کند؛ کل ستون غیرکلید
        باید خوانده شود. راه‌حل جدول دوم با ترتیب مناسب است.
      </p>

      <p>
        <strong>نوشتن شرط تاریخ روی تابع:</strong> موتور برای حذف پارتیشن به شرط
        مستقیم روی ستون پارتیشن نیاز دارد؛ شرط را روی خود <Ltr>created_at</Ltr>{' '}
        بنویسید.
      </p>

      <p>
        <strong>خواندن گزارش بزرگ از جدول خام:</strong> اگر بازه‌ی گزارش بزرگ و
        پرتکرار است، جدول متریک بسازید؛ بهینه‌کردن متن کوئری روی جدول خام سقف
        دارد.
      </p>

      <p>
        <strong>PREWHERE روی ستون سنگین یا غیرگزینشی:</strong> انتقال شرط به{' '}
        <Ltr>PREWHERE</Ltr> وقتی سودی ندارد که ستون سنگین است یا شرط تقریباً همه‌ی
        ردیف‌ها را نگه می‌دارد.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        چهار ابزار این درس یک هدف مشترک دارند: خواندن کمتر از دیسک. فیلتر روی
        پیشوند <Ltr>ORDER BY</Ltr>، <Ltr>PREWHERE</Ltr> برای شرط‌های سبک و گزینشی،
        تجمیع مرحله‌ای با جدول متریک، و محدود کردن پارتیشن با شرط تاریخ. اگر این
        چهار ابزار جواب ندادند، معمولاً وقت تغییر ساختار جدول است که در درس آخر
        فصل به آن می‌رسیم؛ اما قبل از آن باید یاد بگیریم با <Ltr>EXPLAIN</Ltr> و{' '}
        <Ltr>system.query_log</Ltr> اندازه بگیریم.
      </p>
    </>
  )
}
