import { Clickhouse2MaterializedViewExplainer } from '../../components/simulators/Clickhouse2MaterializedViewExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const mvExample = `-- مثال ساده‌شده و مستقل: هر ردیف event_log یک رویداد تغییرناپذیر فرضی است؛
-- این جمع رویداد خام است، نه گزارش آخرین وضعیت معتبر بانک آرین.
CREATE TABLE analytics.event_log
(
    event_id   String,
    branch     UInt8,
    tx_type    LowCardinality(String),
    amount     Decimal(18, 2),
    created_at DateTime('Asia/Tehran')
)
ENGINE = MergeTree
ORDER BY (created_at, event_id)

-- جدول مقصد: جمع‌پذیر و کوچک
CREATE TABLE analytics.event_by_minute
(
    minute      DateTime('Asia/Tehran'),
    branch      UInt8,
    tx_type     LowCardinality(String),
    amount_sum  Decimal(18, 2),
    tx_count    UInt64
)
ENGINE = SummingMergeTree
ORDER BY (branch, tx_type, minute)

-- ویو: تریگر روی درج جدول خام؛ فقط بلوک‌های تازه را می‌بیند
CREATE MATERIALIZED VIEW analytics.event_by_minute_mv
TO analytics.event_by_minute
AS
SELECT
    toStartOfMinute(created_at) AS minute,
    branch,
    tx_type,
    sum(amount) AS amount_sum,
    count() AS tx_count
FROM analytics.event_log
GROUP BY minute, branch, tx_type`

const reportQuery = `SELECT
    minute,
    branch,
    tx_type,
    sum(amount_sum) AS amount_sum,
    sum(tx_count)   AS tx_count
FROM analytics.event_by_minute
WHERE minute >= today() - 1
GROUP BY minute, branch, tx_type
ORDER BY minute, branch, tx_type`

const aggregatingExample = `CREATE TABLE analytics.event_by_minute_agg
(
    minute      DateTime('Asia/Tehran'),
    branch      UInt8,
    tx_type     LowCardinality(String),
    amount_state AggregateFunction(sum, Decimal(18, 2)),
    count_state  AggregateFunction(count)
)
ENGINE = AggregatingMergeTree
ORDER BY (branch, tx_type, minute)

CREATE MATERIALIZED VIEW analytics.event_by_minute_agg_mv
TO analytics.event_by_minute_agg
AS
SELECT
    toStartOfMinute(created_at) AS minute,
    branch,
    tx_type,
    sumState(amount) AS amount_state,
    countState()     AS count_state
FROM analytics.event_log
GROUP BY minute, branch, tx_type

-- گزارش نهایی
SELECT
    minute,
    branch,
    tx_type,
    sumMerge(amount_state) AS amount_sum,
    countMerge(count_state) AS tx_count
FROM analytics.event_by_minute_agg
GROUP BY minute, branch, tx_type`

const backfill = `-- پر کردن گذشته به‌صورت جداگانه و کنترل‌شده
INSERT INTO analytics.event_by_minute
SELECT
    toStartOfMinute(created_at) AS minute,
    branch,
    tx_type,
    sum(amount) AS amount_sum,
    count() AS tx_count
FROM analytics.event_log
WHERE created_at < '2026-12-01'
GROUP BY minute, branch, tx_type`

export function Clickhouse2MaterializedViewContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Materialized View</Ltr> در <Ltr>ClickHouse</Ltr> با آنچه از{' '}
        <Ltr>PostgreSQL</Ltr> می‌شناسید متفاوت است و این تفاوت مهم‌ترین منبع
        سوءتفاهم در کار با <Ltr>ClickHouse</Ltr> است. اینجا{' '}
        <Ltr>Materialized View</Ltr> یک کوئری ذخیره‌شده نیست که هر بار موقع{' '}
        <Ltr>SELECT</Ltr> اجرا شود؛ یک تریگر روی درج است. هر بار که بلوکی از داده
        به جدول مبدأ نوشته می‌شود، همان بلوک به عنوان ورودی به کوئری ویو داده
        می‌شود و نتیجه در جدول مقصد نوشته می‌شود.
      </p>

      <p>
        نمودار تعاملی زیر دو <Ltr>INSERT</Ltr> متوالی در یک جدول رویداد خام فرضی را
        دنبال می‌کند: ویو هر بار فقط بلوک تازه را می‌بیند، آن را بر اساس دقیقه و نوع
        گروه می‌زند و در جدول <Ltr>SummingMergeTree</Ltr> می‌نویسد. این یک مثال
        ساده‌شده و مستقل برای نشان‌دادن مکانیک ویو است؛ جمع رویدادهای خام با گزارش
        «آخرین وضعیت معتبر هر تراکنش» در بانک آرین یکی نیست.
      </p>

      <Clickhouse2MaterializedViewExplainer />

      <p>
        در گام ۲ نمودار، سه ردیف خام بلوک <Ltr>A</Ltr> به دو ردیف تجمیعی تبدیل
        می‌شود و گام ۳ نشان می‌دهد بلوک <Ltr>B</Ltr> دوباره از صفر گروه‌بندی می‌شود،
        نه روی نتیجهٔ قبلی. گام‌های ۶ و ۷ هم دو محدودیت مهم را نشان می‌دهند: ویو
        گذشته را نمی‌بیند و حذف یا تغییر در مبدأ را بازمحاسبه نمی‌کند. گام آخر هم
        به این نکته می‌رسد که ویو در مسیر درج اجرا می‌شود و کندی یا خطای آن می‌تواند
        درج را تحت تأثیر بگذارد.
      </p>

      <h2>تریگر روی درج، نه کوئری کش‌شده</h2>

      <p>
        وقتی در <Ltr>ClickHouse</Ltr> یک <Ltr>Materialized View</Ltr> می‌سازید، در
        واقع سه چیز تعریف می‌کنید: جدول مبدأ، یک کوئری <Ltr>SELECT</Ltr>، و یک جدول
        مقصد که با <Ltr>TO</Ltr> مشخص می‌شود. از آن به بعد، هر بلوک درج‌شده در جدول
        مبدأ یک بار از این کوئری عبور می‌کند و خروجی‌اش در جدول مقصد می‌نشیند. ویو
        چیزی دربارهٔ داده‌های موجود ذخیره نمی‌کند و در زمان <Ltr>SELECT</Ltr> هم
        اجرا نمی‌شود؛ فقط یک مسیر تبدیل در زمان درج است.
      </p>

      <p>
        همین تعریف ساده، الگوی اصلی تحویل داده در <Ltr>ClickHouse</Ltr> را می‌سازد:
        جدول خام دست‌نخورده می‌ماند، جدول مقصد کوچک و از پیش تجمیع‌شده است، و
        گزارش‌ها از جدول کوچک می‌خوانند. اگر بعداً خواستید تعریف تجمیع را عوض کنید،
        جدول مقصد را بازمی‌سازید و گذشته را از جدول خام دوباره پر می‌کنید.
      </p>

      <h2>چهار نتیجهٔ مستقیم</h2>

      <p>
        <strong>اول، ویو فقط دادهٔ تازه را می‌بیند، نه دادهٔ موجود.</strong> اگر ویو
        را بعد از پر شدن جدول مبدأ بسازید، هیچ داده‌ای برای گذشته پردازش نمی‌شود.
        این باور غلط که «ویو را می‌سازم و خودش جدول را می‌خواند و پر می‌کند» رایج
        است؛ در واقع ویو فقط درج‌های بعد از ساخت خودش را می‌بیند و گذشته باید
        جداگانه پر شود.
      </p>

      <p>
        <strong>دوم، ویو تکرار بین INSERTهای جدا یا اصلاح گذشته را حذف نمی‌کند.</strong>{' '}
        ویو روی بلوک ورودی همان <Ltr>INSERT</Ltr> کار می‌کند؛ نه ردیف‌های قبلی همین
        جدول را می‌بیند، نه تغییرات بعدی. اگر همان رویداد یا نسخهٔ اصلاحی در یک{' '}
        <Ltr>INSERT</Ltr> دیگر برسد، ویو دوباره آن را پردازش و به مقصد اضافه می‌کند.
        پس نمی‌توان گفت «ویو با زنجیرهٔ <Ltr>FINAL</Ltr> بین درج‌ها رفع تکرار می‌کند».
      </p>

      <p>
        <strong>سوم، ویو روی merge یا حذف مبدأ بازمحاسبه نمی‌شود.</strong> ویو روی
        درج فعال است، نه روی <Ltr>merge</Ltr> یا <Ltr>mutation</Ltr> جدول مبدأ. اگر
        ردیفی را از جدول خام حذف کنید، ردیف تجمیعی آن در جدول مقصد باقی می‌ماند. برای
        همین جدول‌های تجمیعی معمولاً از تاریخچهٔ تغییرناپذیر ساخته می‌شوند و اصلاح
        دیررس با بازسازی محدودهٔ متأثر اعمال می‌شود، نه با انتظار از ویو.
      </p>

      <p>
        <strong>چهارم، ویو در مسیر درج مشترک است؛ مقصد مستقل مطلق نیست.</strong> ویو
        بخشی از پردازش همان <Ltr>INSERT</Ltr> است و خروجی‌اش در جدول مقصد نوشته
        می‌شود. کندی، خطا یا ازدحام جدول مقصد می‌تواند درج در جدول مبدأ را کند یا
        ناموفق کند؛ به‌خصوص اگر چند ویو سنگین روی یک جدول مبدأ باشند. جدول مبدأ
        دست‌نخورده می‌ماند و مقصد یک نسخهٔ فشرده و تجمیع‌شدهٔ تازه است، اما این
        تکثیر با هزینهٔ اثرگذاری روی مسیر درج همراه است.
      </p>

      <Callout variant="warning" title="ویو جایگزین backfill نیست">
        <p>
          اگر جدول مبدأ از قبل داده دارد، بعد از ساخت ویو جدول مقصد خالی است. یک
          بار کوئری تجمیعی روی دادهٔ تاریخی اجرا کنید و نتیجه را در جدول مقصد
          بنویسید؛ وگرنه گزارش‌های گذشته ناقص می‌مانند.
        </p>
      </Callout>

      <h2>مثال ساده‌شده: از رویداد خام به جمع دقیقه‌ای</h2>

      <p>
        <strong>این مثال مستقل و ساده‌شده است:</strong> جدول <Ltr>analytics.event_log</Ltr>{' '}
        فرض می‌کند هر ردیف یک رویداد تغییرناپذیر است و ویو هر بلوک تازه را بر اساس
        شعبه، نوع و دقیقه جمع می‌زند و در <Ltr>SummingMergeTree</Ltr> می‌نویسد. این
        الگو برای رویدادهای تغییرناپذیر یا تجمیع‌های کمکی مناسب است، اما گزارش موفق
        بانک آرین «آخرین وضعیت معتبر هر <Ltr>tx_id</Ltr>» است؛ در آن گزارش، جمع
        مبلغ رویدادهای خام می‌تواند تکرار و اصلاح را دوباره بشمارد. برای آن گزارش
        باید تاریخچهٔ رویدادها را نگه داشت، آخرین وضعیت معتبر را با{' '}
        <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> قطعی ساخت و جدول گزارش را برای
        محدودهٔ متأثر بازسازی کرد.
      </p>

      <CodeBlock
        code={mvExample}
        language="sql"
        filename="جدول مقصد جمع‌پذیر و ویو تجمیع دقیقه‌ای (مثال ساده‌شده)"
      />

      <p>
        نکتهٔ ظریف <Ltr>SummingMergeTree</Ltr> این است که جمع‌زدن را در زمان{' '}
        <Ltr>merge</Ltr> انجام می‌دهد، نه لزوماً در لحظهٔ درج. پس ممکن است برای یک
        کلید چند ردیف در جدول مقصد ببینید. کوئری گزارش باید همیشه با{' '}
        <Ltr>SUM</Ltr> و <Ltr>GROUP BY</Ltr> نوشته شود تا چه بخش‌ها ادغام شده باشند
        و چه نشده باشند، جواب درست باشد. اما دقت کنید: <Ltr>SummingMergeTree</Ltr>{' '}
        فقط ردیف‌های هم‌کلید را جمع می‌زند؛ اگر یک رویداد تکراری در بلوک بعدی دوباره
        برسد، ویو دوباره آن را تجمیع می‌کند و جمع دو بار حساب می‌شود.
      </p>

      <CodeBlock
        code={reportQuery}
        language="sql"
        filename="کوئری گزارش روی جدول تجمیعی (مثال ساده‌شده)"
      />

      <p>
        اگر به‌جای جمع ساده به حالت‌های تجمیعی مثل میانگین یا یکتاشماری نیاز دارید،
        جدول مقصد را <Ltr>AggregatingMergeTree</Ltr> می‌سازید و در ویو از توابع{' '}
        <Ltr>sumState</Ltr> و <Ltr>countState</Ltr> استفاده می‌کنید. گزارش نهایی هم
        با <Ltr>sumMerge</Ltr> و <Ltr>countMerge</Ltr> خوانده می‌شود. ایده همان
        تجمیع مرحله‌ای است، فقط حالت‌ها قابل تعمیم‌ترند. این حالت‌ها هم ضدتکرار
        نیستند: اگر بلوک تکراری دوباره برسد، <Ltr>sumState</Ltr> دوباره به جمع
        اضافه می‌کند. <Ltr>uniqState</Ltr> فقط برای شمارش مقادیر یکتاست و جمع مبلغ را
        در برابر تکرار مقاوم نمی‌کند؛ دو تراکنش مستقل با مبلغ برابر هم باید هر دو
        حساب شوند.
      </p>

      <CodeBlock
        code={aggregatingExample}
        language="sql"
        filename="همان الگو با AggregatingMergeTree (مثال ساده‌شده)"
      />

      <h2>نکتهٔ ظریف: مرز دسته، نه بازهٔ زمانی</h2>

      <p>
        ویو روی هر بلوک درج یک بار اجرا می‌شود؛ پس نتیجه‌اش وابسته به شکل
        دسته‌بندی درج است، نه به یک بازهٔ زمانی ثابت. اگر یک بلوک شامل دادهٔ دو روز
        باشد، ویو هر دو روز را با هم جمع می‌زند — مگر اینکه کلید گروه‌بندی شامل
        روز یا دقیقه باشد. این اشکالی ندارد اگر جدول مقصد تجمیعی باشد و کوئری‌ها هم
        جمع بزنند؛ اما اگر انتظار دارید هر ردیف ویو دقیقاً یک دقیقهٔ مشخص باشد،
        باید کلید زمانی را در <Ltr>GROUP BY</Ltr> نگه دارید تا مرزها حفظ شوند.
      </p>

      <p>
        همین نکته دلیل دیگری هم دارد: اگر حجم بلوک‌های درج را خیلی ریز کنید، ویو هم
        برای هر بلوک جدا اجرا می‌شود و تعداد ردیف‌های میانی در جدول مقصد بالا
        می‌رود. جدول تجمیعی فقط وقتی کوچک می‌ماند که درج‌های مبدأ درشت و تمیز
        باشند و <Ltr>merge</Ltr> فرصت جمع کردن داشته باشد.
      </p>

      <DeepDive title="POPULATE، جدول درونی و چند جزئیات دیگر Materialized View">
        <DeepDiveSection title="TO در برابر جدول درونی">
          <p>
            وقتی ویو را با <Ltr>TO analytics.event_by_minute</Ltr> می‌سازید، جدول مقصد
            جدول مستقلی است که خودتان تعریف کرده‌اید. اگر <Ltr>TO</Ltr> را ننویسید،{' '}
            <Ltr>ClickHouse</Ltr> یک جدول درونی با نام <Ltr>.inner.</Ltr> می‌سازد.
            جدول مستقل با <Ltr>TO</Ltr> خواناتر و قابل مدیریت‌تر است؛ به‌خصوص وقتی
            بخواهید موتور مقصد، پارتیشن‌بندی یا <Ltr>TTL</Ltr> آن را خودتان انتخاب
            کنید.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="POPULATE چه می‌کند و تله‌اش چیست؟">
          <p>
            با <Ltr>CREATE MATERIALIZED VIEW ... POPULATE</Ltr> می‌توانید هنگام ساخت
            ویو، دادهٔ موجود جدول مبدأ را هم یک بار پردازش کنید. اما در فاصلهٔ
            ساختن ویو و اجرای populate، درج‌های تازه ممکن است در populate دیده نشوند
            و از دست بروند. برای دادهٔ در حال ورود امن‌تر است که ویو را خالی بسازید و
            گذشته را با یک <Ltr>INSERT ... SELECT</Ltr> کنترل‌شده پر کنید.
          </p>
          <CodeBlock
            code={backfill}
            language="sql"
            filename="پر کردن گذشته به‌صورت جداگانه"
          />
        </DeepDiveSection>

        <DeepDiveSection title="زنجیرهٔ ویوها">
          <p>
            می‌توانید روی جدول مقصد یک ویو، ویوی دیگری هم بسازید تا تبدیل مرحله‌ای
            شود. این کار گاهی مفید است، اما هر لایه تأخیر و پیچیدگی عیب‌یابی اضافه
            می‌کند. قاعدهٔ ساده: هر ویو یک تبدیل روشن انجام دهد و مسیر داده در
            مستندات تیم کوتاه و قابل ردیابی بماند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>قاعدهٔ طراحی</h2>

      <p>
        ویو را روی جدولی بگذارید که درج آن تمیز و دسته‌ای است، و جدول مقصد را طوری
        انتخاب کنید که جمع‌پذیر باشد. به یاد داشته باشید که ویو در مسیر درج اجرا
        می‌شود و یک لایهٔ اضافه در همان <Ltr>INSERT</Ltr> است: چند ویو سنگین یا خطا
        در مقصد، درج را کند یا ناموفق می‌کند. اگر ویو شما به <Ltr>JOIN</Ltr> یا
        زیرکوئری روی جدول‌های دیگر نیاز دارد، معمولاً نشانهٔ این است که کار را در
        جای اشتباهی گذاشته‌اید؛ چون ویو در زمان درج و برای هر بلوک اجرا می‌شود و هر
        بار آن <Ltr>JOIN</Ltr> را تکرار می‌کند. اگر غنی‌سازی لازم است، بهتر است پیش
        از رسیدن به جدول خام انجام شود یا با یک دیکشنری سبک در زمان خواندن.
      </p>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>انتظار رفتار PostgreSQL:</strong> در <Ltr>PostgreSQL</Ltr> ویو
        مادی‌شده با <Ltr>REFRESH</Ltr> به‌روز می‌شود و می‌توانید از آن کوئری بزنید؛
        در <Ltr>ClickHouse</Ltr> ویو فقط با درج‌های جدید پر می‌شود و <Ltr>SELECT</Ltr>{' '}
        از خود ویو در عمل کوئری از جدول مقصد است.
      </p>

      <p>
        <strong>ساخت ویو بعد از بارگذاری:</strong> جدول مقصد خالی می‌ماند و کسی
        متوجه نمی‌شود، مگر اینکه گزارش یک بازهٔ زمانی را با جدول خام مقایسه کند.
        همیشه بعد از ساخت ویو، یک رکورد آزمایشی درج کنید و جدول مقصد را بررسی کنید.
      </p>

      <p>
        <strong>انتظار بازمحاسبه با حذف یا merge مبدأ:</strong> ویو فقط جریان درج را
        می‌بیند. حذف داده در مبدأ کار ویو نیست؛ اگر گزارش باید حذف را منعکس کند،
        باید طراحی ویو و جدول مقصد از ابتدا برای آن سازگار باشد.
      </p>

      <p>
        <strong>کوئری بدون SUM روی جدول SummingMergeTree:</strong> تا وقتی{' '}
        <Ltr>merge</Ltr> کامل نشده، ممکن است چند ردیف هم‌کلید در جدول مقصد باشد.
        گزارش بدون <Ltr>GROUP BY</Ltr> و <Ltr>SUM</Ltr> عدد اشتباه می‌دهد.
      </p>

      <p>
        <strong>انتظار حذف تکرار از ویو:</strong> ویو بین <Ltr>INSERT</Ltr>های جدا
        رفع تکرار نمی‌کند و اصلاح گذشته را خودکار اعمال نمی‌کند. برای گزارش آخرین
        وضعیت معتبر، تاریخچهٔ قابل بازپخش را نگه دارید، آخرین نسخهٔ قطعی هر{' '}
        <Ltr>tx_id</Ltr> را انتخاب کنید و جدول گزارش را برای محدودهٔ متأثر بازسازی
        کنید.
      </p>

      <p>
        <strong>فرض استقلال کامل مسیر درج:</strong> کندی یا خطای ویو یا جدول مقصد
        می‌تواند درج در جدول مبدأ را هم کند یا متوقف کند. ظرفیت مقصد و تعداد ویوها
        را مانند بخشی از ظرفیت درج در نظر بگیرید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        <Ltr>Materialized View</Ltr> در <Ltr>ClickHouse</Ltr> یک تریگر در زمان درج
        است: فقط بلوک‌های تازه را می‌بیند، دادهٔ خام را تغییر نمی‌دهد، بین{' '}
        <Ltr>INSERT</Ltr>های جدا رفع تکرار نمی‌کند و اصلاح یا حذف گذشته را بازمحاسبه
        نمی‌کند. ویو بخشی از مسیر درج مشترک است؛ کندی یا خطای آن می‌تواند درج را کند
        یا ناموفق کند. این ابزار برای تبدیل بلوک‌های تازه به نتیجهٔ سبک مناسب است، به
        شرط آنکه جدول مقصد جمع‌پذیر باشد و گذشته جداگانه پر شود. برای گزارش
        آخرین‌وضعیت بانک آرین، تاریخچه، نسخهٔ قطعی و بازسازی کنترل‌شده لازم است. در
        درس بعد می‌بینیم همین ویو چطور روی جدول <Ltr>Kafka</Ltr> می‌نشیند.
      </p>
    </>
  )
}
