import { Clickhouse2DistributedQueriesExplainer } from '../../components/simulators/Clickhouse2DistributedQueriesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const joinWithoutGlobal = `-- analytics.branches یک جدول مرجع فرضی و مستقل برای این مثال است
SELECT
    b.branch,
    sum(t.amount) AS total_amount
FROM analytics.tx_all AS t
LEFT JOIN analytics.branches AS b ON t.branch = b.branch
GROUP BY b.branch
ORDER BY total_amount DESC`

const joinWithGlobal = `SELECT
    b.branch,
    sum(t.amount) AS total_amount
FROM analytics.tx_all AS t
GLOBAL LEFT JOIN analytics.branches AS b ON t.branch = b.branch
GROUP BY b.branch
ORDER BY total_amount DESC`

const badScalarRollup = `-- مثال مستقل: ذخیرهٔ میانگین تک‌عددی در جدول میانی
CREATE TABLE analytics.example_daily_avg
(
    day        Date,
    branch     LowCardinality(String),
    avg_amount Decimal(18, 2)
)
ENGINE = MergeTree
ORDER BY (branch, day)

-- اگر میانگین این میانگین‌ها را بگیرید، به تعداد ردیف‌ها وزن نمی‌دهد
SELECT branch, avg(avg_amount) AS wrong_avg
FROM analytics.example_daily_avg
GROUP BY branch`

const goodSumRollup = `-- مثال مستقل: جمع و شمارش را جدا نگه دارید
CREATE TABLE analytics.example_daily_sales
(
    day        Date,
    branch     LowCardinality(String),
    amount_sum Decimal(18, 2),
    order_count UInt64
)
ENGINE = SummingMergeTree((amount_sum, order_count))
ORDER BY (branch, day)

SELECT
    branch,
    sum(amount_sum) / sum(order_count) AS avg_amount
FROM analytics.example_daily_sales
GROUP BY branch`

const avgStateTable = `-- مثال مستقل از جدول‌های پروژه
CREATE TABLE analytics.example_avg_state
(
    day        Date,
    branch     LowCardinality(String),
    avg_amount AggregateFunction(avg, Decimal(18, 2))
)
ENGINE = AggregatingMergeTree
ORDER BY (branch, day)

-- در Materialized View: avgState(amount) AS avg_amount
SELECT
    branch,
    avgMerge(avg_amount) AS avg_amount
FROM analytics.example_avg_state
GROUP BY branch`

const uniqStateTable = `-- مثال مستقل: شمارش یکتای تقریبی یا دقیق، بسته به نوع تابع
CREATE TABLE analytics.example_customer_state
(
    day         Date,
    branch      LowCardinality(String),
    customers   AggregateFunction(uniq, UInt64)
)
ENGINE = AggregatingMergeTree
ORDER BY (branch, day)

-- در Materialized View: uniqState(customer_id) AS customers
SELECT
    day,
    uniqMerge(customers) AS unique_customers
FROM analytics.example_customer_state
GROUP BY day
ORDER BY day`

const distributedDeleteWrong = `-- در نسخه‌های رایج، mutation روی جدول Distributed پشتیبانی نمی‌شود
ALTER TABLE analytics.tx_all DELETE WHERE tx_id = 123;
-- نمونهٔ خطا: Code: 48. DB::Exception:
-- Mutations are not supported by storage Distributed`

const distributedDeleteRight = `-- روی جدول محلی، با ON CLUSTER تا همهٔ شاردها پوشش داده شوند
ALTER TABLE analytics.tx_local ON CLUSTER 'bank_cluster'
DELETE WHERE tx_id = 123;

-- تأیید از مسیر جدول توزیع‌شده
SELECT count() AS remaining
FROM analytics.tx_all
WHERE tx_id = 123`

export function Clickhouse2DistributedQueriesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کوئری روی جدول توزیع‌شده در نگاه اول مثل کوئری روی یک جدول معمولی است:{' '}
        <Ltr>SELECT ... FROM analytics.tx_all</Ltr>. اما پشت صحنه، همساز کوئری را
        به شاردها می‌فرستد، از هر شارد یک <Ltr>replica</Ltr> انتخاب می‌کند و
        نتیجه‌های جزئی را جمع می‌زند. هر جا این توزیع را از یاد ببرید، ممکن است
        کوئری خطا ندهد بلکه عدد غلط بدهد؛ و خطای بی‌صدا در گزارش بانکی بدترین نوع
        خطاست. این دام‌ها تصمیم‌گیرنده را هم درگیر می‌کند: آیا حرکت به کلاستر
        ارزش پیچیدگی و شواهد لازم را دارد؟
      </p>

      <p>
        نمودار تعاملی زیر چهار دام اصلی کوئری و عملیات در کلاستر را دنبال می‌کند:
        معماری جدول توزیع‌شده، <Ltr>JOIN</Ltr> معمولی در برابر{' '}
        <Ltr>GLOBAL JOIN</Ltr>، دام میانگین و شمارش یکتا در تجمیع دو مرحله‌ای، و
        حذف اشتباه روی <Ltr>Distributed</Ltr> در برابر حذف درست روی جدول محلی.
      </p>

      <Clickhouse2DistributedQueriesExplainer />

      <p>
        در گام ۲ نمودار، <Ltr>JOIN</Ltr> معمولی روی شاردهایی با جدول مرجع ناقص
        جمع گزارش را از ۱٫۲ میلیارد به ۷۸۰ میلیون می‌رساند، بدون اینکه خطایی بدهد؛
        این اعداد سناریوی ساده‌شده‌اند. گام‌های ۴ و ۵ نشان می‌دهند میانگین ۱۲۰ و ۸۰
        می‌شود ۱۰۰ در حالی که میانگین واقعی ۹۰ است، و جمع شمارش یکتای دو شارد ۵
        می‌شود در حالی که اجتماع واقعی ۴ کاربر است. گام ۶ هم خطای{' '}
        <Ltr>Mutations are not supported by storage Distributed</Ltr> را نشان
        می‌دهد؛ متن دقیق خطا و پشتیبانی از این عملیات بین نسخه‌ها تفاوت دارد.
      </p>

      <h2>جدول منطقی را از جدول محلی تشخیص بده</h2>

      <p>
        در کلاستر دو نوع جدول داریم. جدول محلی مثل <Ltr>analytics.tx_local</Ltr> که
        دادهٔ واقعی یک شارد را نگه می‌دارد و موتور آن <Ltr>ReplicatedMergeTree</Ltr>{' '}
        است. جدول توزیع‌شده مثل <Ltr>analytics.tx_all</Ltr> که دادهٔ خودش را ندارد
        و فقط نقش نقطهٔ ورود و همساز را بازی می‌کند. این یادآوری کوتاه از تفکیک
        تکثیر و شاردینگ است: هر شارد دادهٔ متفاوتی دارد و هر <Ltr>replica</Ltr>{' '}
        همان شارد را کامل نگه می‌دارد. کوئری روی جدول توزیع‌شده از هر نودی به همهٔ
        شاردها می‌رود؛ کوئری مستقیم روی <Ltr>tx_local</Ltr> فقط دادهٔ همان شارد را
        می‌بیند.
      </p>

      <p>
        همین تفاوت کوچک، منشأ خیلی از اشتباه‌هاست: اگر روی یک نود کوئری{' '}
        <Ltr>SELECT count() FROM analytics.tx_local</Ltr> بزنید و عدد را با کل داده
        مقایسه کنید، ممکن است فکر کنید داده گم شده است، در حالی که فقط بخشی از
        شارد را دیده‌اید. برای گزارش‌های سرتاسری از جدول <Ltr>Distributed</Ltr>{' '}
        استفاده کنید و برای عملیات نگهداری و تغییر ساختار، بدانید روی کدام جدول
        کار می‌کنید.
      </p>

      <h2>دام اول: JOIN توزیع‌شده و GLOBAL JOIN</h2>

      <p>
        در <Ltr>JOIN</Ltr> معمولی، وقتی سمت چپ یک جدول توزیع‌شده است، هر شارد
        زیرکوئری سمت راست را روی دادهٔ محلی خودش اجرا می‌کند. اگر جدول مرجع کوچک
        مثل <Ltr>analytics.branches</Ltr> (در این مثال فرضی) روی همهٔ شاردها کامل و
        یکسان نباشد، هر شارد فقط بخشی از شعب را می‌بیند. نتیجه این است که بخشی از
        تراکنش‌ها بی‌شعبه می‌مانند و جمع گزارش با واقعیت فرق می‌کند؛ بدون هیچ خطای
        اجرایی.
      </p>

      <CodeBlock
        code={joinWithoutGlobal}
        language="sql"
        filename="JOIN معمولی روی جدول توزیع‌شده با جدول مرجع ناقص"
      />

      <p>
        سه راه‌حل وجود دارد. <strong>راه اول</strong> این است که جدول مرجع کوچک را
        روی همهٔ شاردها کامل و یکسان نگه دارید؛ آن‌وقت <Ltr>JOIN</Ltr> محلی درست
        کار می‌کند و سبک‌ترین گزینه است، اما باید هم‌گام‌سازی آن را پایش کنید.
        <strong>راه دوم</strong> استفاده از <Ltr>GLOBAL JOIN</Ltr> است: سمت راست
        کوچک یک بار در همساز ساخته و به همهٔ شاردها فرستاده می‌شود.
      </p>

      <CodeBlock
        code={joinWithGlobal}
        language="sql"
        filename="GLOBAL LEFT JOIN برای جدول مرجع کوچک"
      />

      <p>
        <Ltr>GLOBAL JOIN</Ltr> هم محدودیت دارد: برای سمت راست کوچک مناسب است و
        برای جدول بزرگ، شبکه و حافظهٔ همساز را پر می‌کند؛ رفتار و تنظیماتش را هم
        در نسخهٔ خودتان بررسی کنید. <strong>راه سوم و بهترین راه</strong> برای
        گزارش‌های پرتکرار این است که <Ltr>JOIN</Ltr> را از مسیر کوئری بردارید. در
        فصل ششم دیدیم که نگه داشتن نام شعبه یا ویژگی‌های تخت ابعاد در خود جدول
        واقعی پهن، کوئری را ساده‌تر و سریع‌تر می‌کند. اگر نام شعبه یا ویژگی ابعاد
        در طول زمان تغییر می‌کند، تصمیم بگیرید گزارش تاریخی «ویژگی زمان وقوع» را
        می‌خواهد یا «ویژگی امروز»؛ این تصمیم روی طراحی و درستی تفاوت می‌گذارد.
      </p>

      <Callout variant="danger" title="JOIN ناقص خطا نمی‌دهد، عدد غلط می‌دهد">
        <p>
          اگر شاردها نسخهٔ متفاوتی از جدول مرجع داشته باشند، <Ltr>LEFT JOIN</Ltr>{' '}
          ردیف‌های بی‌تطبیق را با مقادیر خالی برمی‌گرداند یا حذف می‌کند و گزارش
          ناقص می‌شود. این خطا در لاگ‌ها دیده نمی‌شود. برای همین قبل از اتکا به{' '}
          <Ltr>JOIN</Ltr> توزیع‌شده، هم زمان‌بندی به‌روزرسانی جدول مرجع و هم
          توزیع آن روی شاردها را بررسی کنید و یک گزارش تطبیق با منبع داشته باشید.
        </p>
      </Callout>

      <h2>دام دوم: تجمیع دو مرحله‌ای و حالت میانی</h2>

      <p>
        <Ltr>ClickHouse</Ltr> در تجمیع توزیع‌شده، حالت میانی تجمیع را از شاردها به
        همساز می‌فرستد و در آنجا نهایی می‌کند. برای <Ltr>avg</Ltr> این حالت میانی
        عملاً <Ltr>(sum, count)</Ltr> است؛ پس اگر مستقیم روی جدول توزیع‌شده{' '}
        <Ltr>avg(amount)</Ltr> بزنید، نتیجه درست است. برای <Ltr>uniq</Ltr> هم
        حالت یکتاشمار جابه‌جا می‌شود و اجتماع ساخته می‌شود؛ اما توجه کنید که{' '}
        <Ltr>uniq</Ltr> تقریبی است و اگر دقت دقیق لازم دارید باید <Ltr>uniqExact</Ltr>{' '}
        و هزینهٔ حافظه‌اش را در نظر بگیرید. دام واقعی جایی شروع می‌شود که خودتان
        نتیجهٔ میانی را در یک جدول یا <Ltr>Materialized View</Ltr> ذخیره می‌کنید و
        آن را به عدد تک‌عددی تبدیل می‌کنید.
      </p>

      <p>
        مثال میانگین را ببینید: شارد اول ۱۰۰ ردیف با میانگین ۱۲۰ دارد و شارد دوم
        ۳۰۰ ردیف با میانگین ۸۰. اگر میانگین هر شارد را ذخیره کنید و بعد میانگین آن
        دو عدد را بگیرید، <Ltr>(120 + 80) / 2 = 100</Ltr> می‌شود؛ در حالی که میانگین
        واقعی با وزن ردیف‌ها <Ltr>(12,000 + 24,000) / (100 + 300) = 90</Ltr> است.
        راه درست این است که جمع و شمارش را جدا ذخیره کنید یا از{' '}
        <Ltr>avgState</Ltr> و <Ltr>avgMerge</Ltr> استفاده کنید.
      </p>

      <CodeBlock
        code={badScalarRollup}
        language="sql"
        filename="ذخیرهٔ میانگین تک‌عددی؛ دام میانگین میانگین‌ها"
      />

      <CodeBlock
        code={goodSumRollup}
        language="sql"
        filename="ذخیرهٔ جمع و شمارش؛ میانگین درست در کوئری نهایی"
      />

      <p>
        همین مسئله برای شمارش یکتا هم هست. فرض کنید شارد اول کاربرهای A، B و C را
        دارد و شارد دوم C و D را. جمع شمارش هر شارد <Ltr>3 + 2 = 5</Ltr> می‌دهد، اما
        کاربر C در هر دو شارد هست و اجتماع واقعی فقط ۴ کاربر است. راه درست، ذخیره و
        ادغام حالت تجمیعی با <Ltr>uniqState</Ltr> و <Ltr>uniqMerge</Ltr> در یک جدول{' '}
        <Ltr>AggregatingMergeTree</Ltr> است.
      </p>

      <CodeBlock
        code={avgStateTable}
        language="sql"
        filename="جدول حالت تجمیعی avg با avgState و avgMerge"
      />

      <CodeBlock
        code={uniqStateTable}
        language="sql"
        filename="جدول حالت تجمیعی uniq با uniqState و uniqMerge"
      />

      <p>
        نسبت‌ها و میانگین‌های وزنی هم همین قاعده را دارند: صورت و مخرج را جدا نگه
        دارید و تقسیم را در آخر انجام دهید. اگر جدول میانی شما میانگین یا درصد
        نگه می‌دارد، علامت خطر است. یا آن را به جمع و شمارش تبدیل کنید، یا نوع
        ستون را <Ltr>AggregateFunction</Ltr> بگذارید و در ویو از <Ltr>State</Ltr>{' '}
        و در کوئری نهایی از <Ltr>Merge</Ltr> استفاده کنید.
      </p>

      <Callout variant="info" title="avgState و uniqState جای حذف تکرار تراکنش را نمی‌گیرند">
        <p>
          مهم است تفاوت این دو مسئله را ببینید: <Ltr>avgState/avgMerge</Ltr> و{' '}
          <Ltr>uniqState/uniqMerge</Ltr> فقط حالت تجمیع را درست ترکیب می‌کنند؛
          آن‌ها «تکرار ردیف تراکنش را حذف نمی‌کنند». اگر یک تراکنش به‌دلیل retry یا
          بازپخش دو بار در داده باشد، <Ltr>sum</Ltr> آن را دو بار می‌شمارد و{' '}
          <Ltr>uniq</Ltr> روی مشتری هم مشکل را حل نمی‌کند. طبق قرارداد گزارش در
          این دوره، درستی یعنی «آخرین وضعیت معتبر هر <Ltr>tx_id</Ltr>» و گزارش موفق
          فقط وضعیت <Ltr>success</Ltr> را می‌شمارد. این یعنی حذف/اعمال نسخه باید
          قبل از تجمیع و طبق سیاست ثابت انجام شود؛ اگر اصلاح یا حذف، روز یا شعبه
          را عوض کند، نتیجهٔ متأثر در محدودهٔ قدیم و جدید باید کنترل‌شده بازسازی
          شود، نه اینکه جمع نتایج قبلی را دوباره جمع کنیم. <Ltr>SimpleAggregateFunction</Ltr>{' '}
          هم فقط برای تجمیع‌های ساده مثل <Ltr>sum</Ltr>، <Ltr>min</Ltr>،{' '}
          <Ltr>max</Ltr> و <Ltr>count</Ltr> کافی است؛ برای <Ltr>avg</Ltr> و{' '}
          <Ltr>uniq</Ltr> به حالت <Ltr>AggregateFunction</Ltr> نیاز دارید.
        </p>
      </Callout>

      <h2>دام سوم: حذف و تغییر روی Distributed</h2>

      <p>
        جدول <Ltr>Distributed</Ltr> دادهٔ خودش را ندارد، پس در نسخه‌های رایج{' '}
        <Ltr>ALTER TABLE ... DELETE</Ltr> یا <Ltr>UPDATE</Ltr> روی آن اجرا نمی‌شود
        و خطای <Ltr>Mutations are not supported by storage Distributed</Ltr>{' '}
        می‌گیرید. پشتیبانی از حذف سبک با <Ltr>DELETE FROM</Ltr> و جزئیات نحو آن
        بین نسخه‌ها تغییر می‌کند؛ روی جدول توزیع‌شده به آن تکیه نکنید و در نسخهٔ
        خودتان رفتارش را بررسی کنید. اگر به‌جای آن مستقیم روی <Ltr>tx_local</Ltr>{' '}
        یک شارد دستور را اجرا کنید، فقط همان شارد پاک می‌شود و شارد دیگر رکورد را
        نگه می‌دارد.
      </p>

      <CodeBlock
        code={distributedDeleteWrong}
        language="sql"
        filename="خطای حذف روی جدول توزیع‌شده"
      />

      <p>
        راه درست برای عملیات به‌روزرسانی/حذف موردی، اجرای دستور روی جدول محلی و با{' '}
        <Ltr>ON CLUSTER</Ltr> است تا همهٔ شاردها را بگیرد. بعد از آن، از طریق جدول
        توزیع‌شده تأیید کنید که رکورد در هیچ شاردی باقی نمانده است. دقت کنید که
        این کار یک <Ltr>mutation</Ltr> است: بخش‌های دارای رکورد بازنویسی می‌شوند،
        روی شاردهای مختلف asynchronous اجرا می‌شود و برای حذف‌های مکرر و پرتکرار
        مناسب نیست. اگر اصلاح داده بخشی از کار روزمره است، مسیر درست طراحی
        نسخه‌دار، بازسازی کنترل‌شدهٔ محدوده‌های متأثر و جدول تجمیعی است؛{' '}
        <Ltr>ReplacingMergeTree</Ltr> به‌تنهایی حذف قطعی بین INSERTهای جدا یا وسط
        شاردها را تضمین نمی‌کند و برای گزارش مرجع باید سیاست نسخه و بازسازی داشته
        باشید.
      </p>

      <CodeBlock
        code={distributedDeleteRight}
        language="sql"
        filename="حذف درست روی جدول محلی با ON CLUSTER"
      />

      <p>
        تغییر ساختار هم همین قاعده را دارد: <Ltr>ALTER TABLE</Ltr> را روی جدول
        محلی با <Ltr>ON CLUSTER</Ltr> انجام دهید، اما یادتان باشد جدول{' '}
        <Ltr>Distributed</Ltr> هم ساختار خودش را دارد. اگر ستون تازه‌ای به جدول
        محلی اضافه کرده‌اید و جدول توزیع‌شده را هم به‌روز نکنید، آن ستون از مسیر{' '}
        <Ltr>tx_all</Ltr> دیده نمی‌شود. در درس پایانی فصل، تغییر ساختار را کامل
        بررسی می‌کنیم.
      </p>

      <DeepDive title="جزئیات تجمیع توزیع‌شده و mutation">
        <DeepDiveSection title="چرا ClickHouse برای avg درست کار می‌کند؟">
          <p>
            در <Ltr>EXPLAIN</Ltr> یک کوئری توزیع‌شده ممکن است ببینید که شاردها{' '}
            <Ltr>avgState(amount)</Ltr> را برمی‌گردانند و همساز با{' '}
            <Ltr>avgMerge</Ltr> نتیجه را نهایی می‌کند. به همین دلیل خود{' '}
            <Ltr>ClickHouse</Ltr> برای <Ltr>avg</Ltr> و <Ltr>uniq</Ltr> در کوئری
            مستقیم روی جدول توزیع‌شده نتیجهٔ درست می‌دهد. مشکل وقتی است که شما در
            جدول میانی یا <Ltr>Materialized View</Ltr> نتیجه را به عدد تک‌عددی
            تبدیل می‌کنید و حالت میانی را از دست می‌دهید. تفاوت <Ltr>uniq</Ltr>{' '}
            تقریبی و <Ltr>uniqExact</Ltr> دقیق و هزینهٔ حافظه را هم در نسخهٔ خودتان
            بسنجید.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="پایش mutationهای کلاستر">
          <p>
            <Ltr>mutation</Ltr> روی جدول محلی با <Ltr>ON CLUSTER</Ltr> برای همهٔ
            شاردها ثبت می‌شود، اما اجرای آن‌ها asynchronous است و ممکن است روی
            شاردهای مختلف کمی متفاوت طول بکشد. برای دیدن وضعیت می‌توانید از{' '}
            <Ltr>system.mutations</Ltr> استفاده کنید؛ ستون‌های{' '}
            <Ltr>is_done</Ltr>، <Ltr>parts_to_do</Ltr> و{' '}
            <Ltr>latest_fail_reason</Ltr> وضعیت را نشان می‌دهند. اگر یک mutation
            شکست بخورد، تا رفع مشکل روی همان شارد باقی می‌ماند.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="آیا می‌توانیم مستقیم در tx_local بنویسیم؟">
          <p>
            از نظر فنی بله؛ هر شارد جدول محلی خودش را دارد و می‌توانید در آن درج
            کنید. اما در عمل بهتر است درج از مسیر جدول <Ltr>Distributed</Ltr>{' '}
            انجام شود تا توزیع ردیف‌ها با کلید شاردینگ یکنواخت باشد و کد برنامه
            نداند داده روی کدام شارد می‌نشیند. درج مستقیم در یک شارد فقط وقتی لازم
            است که مهاجرت یا بارگذاری کنترل‌شده انجام می‌دهید. در هر دو حالت،
            پایش توزیع حجم بین شاردها و درستی مسیر تجمیع را فراموش نکنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>JOIN با جدول مرجع ناقص روی شاردها:</strong> هر شارد فقط جدول محلی
        خودش را می‌بیند و نتیجه بی‌صدا غلط می‌شود. جدول مرجع را روی همهٔ شاردها
        کامل کنید، <Ltr>GLOBAL JOIN</Ltr> بزنید یا <Ltr>JOIN</Ltr> را حذف کنید.
      </p>

      <p>
        <strong>ذخیرهٔ میانگین یا شمارش یکتا به‌صورت عدد تک‌عددی:</strong> میانگین
        میانگین‌ها به وزن ردیف‌ها توجه نمی‌کند و جمع شمارش‌های یکتا کاربران تکراری
        را دو بار می‌شمارد. جمع و شمارش یا حالت‌های <Ltr>avgState</Ltr> و{' '}
        <Ltr>uniqState</Ltr> را ذخیره کنید.
      </p>

      <p>
        <strong>تصور اینکه uniqState تکرار تراکنش را حل می‌کند:</strong> حالت تجمیعی
        فقط ترکیب درست نتایج را ممکن می‌کند؛ حذف یا اعمال آخرین نسخهٔ هر{' '}
        <Ltr>tx_id</Ltr> مسئله‌ای جدا و قبل از تجمیع است.
      </p>

      <p>
        <strong>اجرای DELETE روی جدول Distributed:</strong> در نسخه‌های رایج با
        خطای <Ltr>Mutations are not supported by storage Distributed</Ltr> رد
        می‌شود و پشتیبانی از حذف سبک بین نسخه‌ها تغییر می‌کند. روی جدول محلی با{' '}
        <Ltr>ON CLUSTER</Ltr> اجرا کنید و از مسیر توزیع‌شده تأیید بگیرید.
      </p>

      <p>
        <strong>دیدن یک شارد و فکر کردن به کل داده:</strong> کوئری مستقیم روی{' '}
        <Ltr>tx_local</Ltr> فقط بخشی از داده را می‌بیند. برای گزارش سرتاسری از
        جدول توزیع‌شده استفاده کنید و بدانید هر کوئری روی کدام جدول اجرا می‌شود.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        در کلاستر، «کار درست» یعنی همهٔ شاردها تصویر یکسان و نتیجهٔ یکسان ببینند.
        جدول منطقی را از محلی جدا کنید، <Ltr>JOIN</Ltr> را با شاردها هم‌تراز کنید
        یا حذف کنید، به‌جای عدد تک‌عددی حالت تجمیعی یا جمع و شمارش ذخیره کنید و
        به‌یاد داشته باشید این حالت‌ها جای سیاست حذف تکرار و آخرین وضعیت معتبر را
        نمی‌گیرند. حذف و تغییر ساختار را روی جدول محلی با <Ltr>ON CLUSTER</Ltr>{' '}
        انجام دهید و پشتیبانی نسخه‌ای را بررسی کنید. اگر این قواعد را رعایت کنید،
        بیشتر دام‌های کوئری توزیع‌شده از بین می‌رود.
      </p>

      <p>
        فصل تقریباً به پایان رسیده است. در درس آخر سراغ کارهای روزمرهٔ تیم می‌رویم:
        ارتقای نسخه، تغییر ساختار جدول در کلاستر و پاسخ به حادثه‌ای که گزارش صبح
        را نیاورده است.
      </p>
    </>
  )
}
