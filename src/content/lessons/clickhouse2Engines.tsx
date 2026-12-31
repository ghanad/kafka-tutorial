import { Clickhouse2EnginesExplainer } from '../../components/simulators/Clickhouse2EnginesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const replacingExample = `CREATE DATABASE IF NOT EXISTS analytics;

CREATE TABLE analytics.tx_status
(
    tx_id       UInt64,
    status      LowCardinality(String),
    revision    UInt64,
    updated_at  DateTime
)
ENGINE = ReplacingMergeTree(revision)
ORDER BY tx_id;

INSERT INTO analytics.tx_status VALUES
    (100, 'pending', 1, now() - INTERVAL 5 MINUTE),
    (100, 'success', 2, now());`

const replacingQuery = `-- قبل از merge، هر دو نسخه در جدول‌اند
SELECT tx_id, status, revision
FROM analytics.tx_status
WHERE tx_id = 100
ORDER BY revision;`

const conflictQuery = `-- تشخیص تعارض: یک tx_id و یک revision با محتوای متفاوت
SELECT
    tx_id,
    revision,
    uniqExact(status) AS status_variants
FROM analytics.tx_status
GROUP BY tx_id, revision
HAVING status_variants > 1;`

const latestQuery = `-- آخرین وضعیت با منطق صریح کوئری؛ بدون تکیه بر زمان merge
SELECT
    tx_id,
    argMax(status, revision) AS status
FROM analytics.tx_status
GROUP BY tx_id
HAVING status = 'success';`

const summingExample = `-- مثال مستقل و ساده‌شده؛ فرض می‌کنیم رویدادهای ورودی از قبل یکتا شده‌اند
CREATE TABLE analytics.tx_minute_sum
(
    minute    DateTime,
    tx_type   LowCardinality(String),
    tx_count  UInt32,
    amount    Decimal(18, 2)
)
ENGINE = SummingMergeTree((tx_count, amount))
ORDER BY (minute, tx_type);

-- گزارش باید همیشه SUM بزند
SELECT
    minute,
    tx_type,
    sum(tx_count) AS tx_count,
    sum(amount)   AS amount
FROM analytics.tx_minute_sum
GROUP BY minute, tx_type;`

const aggregatingExample = `CREATE TABLE analytics.tx_minute
(
    minute      DateTime,
    tx_type     LowCardinality(String),
    amount_sum  AggregateFunction(sum, Decimal(18, 2)),
    tx_count    AggregateFunction(sum, UInt64)
)
ENGINE = AggregatingMergeTree
ORDER BY (minute, tx_type);

CREATE MATERIALIZED VIEW analytics.tx_minute_mv
TO analytics.tx_minute AS
SELECT
    toStartOfMinute(created_at) AS minute,
    tx_type,
    sumState(amount)            AS amount_sum,
    sumState(toUInt64(1))       AS tx_count
FROM analytics.tx
GROUP BY minute, tx_type;

SELECT
    minute,
    tx_type,
    sumMerge(amount_sum) AS total_amount,
    sumMerge(tx_count)   AS tx_count
FROM analytics.tx_minute
GROUP BY minute, tx_type;`

const collapsingExample = `-- مثال مستقل و ساده‌شده برای وضعیت یک نشست
CREATE TABLE analytics.sessions
(
    session_id  UInt64,
    state       LowCardinality(String),
    sign        Int8
)
ENGINE = CollapsingMergeTree(sign)
ORDER BY session_id;

-- وضعیت قبلی با -1 لغو و وضعیت جدید با +1 نوشته می‌شود
INSERT INTO analytics.sessions VALUES
    (7001, 'open',   1),
    (7001, 'open',  -1),
    (7001, 'closed', 1);`

const versionedExample = `-- همان مثال با نسخه؛ جفت‌های هم‌نسخه با علامت مخالف هم را خنثی می‌کنند
CREATE TABLE analytics.sessions_versioned
(
    session_id  UInt64,
    state       LowCardinality(String),
    sign        Int8,
    version     UInt32
)
ENGINE = VersionedCollapsingMergeTree(sign, version)
ORDER BY session_id;

INSERT INTO analytics.sessions_versioned VALUES
    (7001, 'open',   1, 1),
    (7001, 'open',  -1, 1),
    (7001, 'closed', 1, 2);`

export function Clickhouse2EnginesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>MergeTree</Ltr> حالت پایه است، اما چند موتور مشتق‌شده برای نیازهای
        واقعی وجود دارد که هر کدام منطق ادغام متفاوتی دارند. نکتهٔ مشترک همه‌شان
        این است که تصمیم‌شان را در زمان <Ltr>merge</Ltr> پس‌زمینه می‌گیرند، نه در
        لحظهٔ درج. پس این خانواده ابزار <strong>جمع‌وجور کردن داده در پس‌زمینه</strong>{' '}
        است، نه شبیه‌سازی <Ltr>UPDATE</Ltr> تراکنشی. مثال‌های این درس مستقل و
        ساده‌شده‌اند؛ اگر دیتابیس <Ltr>analytics</Ltr> را نساخته‌اید، اول{' '}
        <Ltr>CREATE DATABASE IF NOT EXISTS analytics;</Ltr> را اجرا کنید.
      </p>

      <p>
        نمودار تعاملی زیر یک کلید تکراری را در پنج موتور مختلف دنبال می‌کند: قبل از{' '}
        <Ltr>merge</Ltr> چه ردیف‌هایی در جدول‌اند و بعد از <Ltr>merge</Ltr> چه چیزی
        باقی می‌ماند.
      </p>

      <Clickhouse2EnginesExplainer />

      <p>
        در گام‌های ۱ و ۲ نمودار، دو نسخهٔ یک تراکنش در <Ltr>ReplacingMergeTree</Ltr>{' '}
        به یک نسخه تبدیل می‌شوند؛ گام‌های ۵ و ۶ نشان می‌دهند چطور{' '}
        <Ltr>AggregatingMergeTree</Ltr> حالت‌های تجمیعی را در <Ltr>merge</Ltr> با هم
        ترکیب می‌کند.
      </p>

      <h2>ReplacingMergeTree: آخرین نسخه، با شرط‌های دقیق</h2>

      <p>
        در سناریوی بانک آرین، وضعیت معتبر یک تراکنش با <Ltr>tx_id</Ltr> پایدار و
        <Ltr>revision</Ltr> یکنوا از منبع حقیقت تعیین می‌شود؛ وضعیت‌ها{' '}
        <Ltr>pending</Ltr>، <Ltr>success</Ltr>، <Ltr>failed</Ltr>،{' '}
        <Ltr>reversed</Ltr> و <Ltr>deleted</Ltr> هستند و گزارش موفق فقط{' '}
        <Ltr>status = 'success'</Ltr> را می‌شمارد. <Ltr>ReplacingMergeTree(revision)</Ltr>{' '}
        در <Ltr>merge</Ltr> ردیف‌هایی را که کلید <Ltr>ORDER BY</Ltr> و پارتیشن‌شان
        یکسان است جمع می‌کند و ردیف با بیشترین <Ltr>revision</Ltr> را نگه می‌دارد.
        اگر ستون نسخه را ندهید، ترتیب درج ملاک می‌شود که برای دادهٔ دیررس یا
        بی‌ترتیب قابل اتکا نیست؛ پس ستون نسخهٔ صریح و یکنوا لازم است.
      </p>

      <Callout variant="warning" title="هویت، کل ORDER BY است">
        <p>
          <Ltr>ReplacingMergeTree</Ltr> فقط ردیف‌هایی را «تکراری» می‌بیند که کلید{' '}
          <Ltr>ORDER BY</Ltr>شان دقیقاً یکسان باشد. اگر ستون تغییرپذیری مثل{' '}
          <Ltr>status</Ltr> یا <Ltr>updated_at</Ltr> را وارد <Ltr>ORDER BY</Ltr>{' '}
          کنید، هر تغییر وضعیت یک کلید جدید می‌سازد و نسخه‌های یک{' '}
          <Ltr>tx_id</Ltr> هرگز جایگزین هم نمی‌شوند. در مثال زیر{' '}
          <Ltr>ORDER BY tx_id</Ltr> درست است چون <Ltr>tx_id</Ltr> پایدار است.
        </p>
      </Callout>

      <p>
        دو مرز دیگر هم به همان اندازه مهم‌اند. اول، <Ltr>merge</Ltr> بین پارتیشن‌ها
        انجام نمی‌شود: اگر جدول را بر اساس <Ltr>updated_at</Ltr> ماهانه پارتیشن‌بندی
        کنید و نسخهٔ جدید تراکنش در ماه بعد برسد، نسخهٔ قدیمی در پارتیشن قبلی می‌ماند
        و هیچ merge یا <Ltr>FINAL</Ltr>ی آن دو را با هم جایگزین نمی‌کند. دوم، در
        کلاستر (فصل هفتم) جایگزینی فقط داخل هر شارد انجام می‌شود؛ اگر یک{' '}
        <Ltr>tx_id</Ltr> به دو شارد برود، نسخه‌ها آن‌جا با هم دیده نمی‌شوند. راه‌حل
        طراحی است: پارتیشن‌بندی بر اساس ستون تغییرناپذیر (مثلاً تاریخ خود تراکنش) یا
        شاردینگ بر اساس <Ltr>tx_id</Ltr>، و در غیر این صورت جمع‌بندی صریح سراسری در
        گزارش.
      </p>

      <p>
        تا وقتی <Ltr>merge</Ltr> انجام نشود، هر دو نسخه در جدول‌اند:
      </p>

      <CodeBlock
        code={replacingExample}
        language="sql"
        filename="ReplacingMergeTree با revision یکنوا"
      />

      <CodeBlock
        code={replacingQuery}
        language="sql"
        filename="تا وقتی merge نرسیده، هر دو نسخه دیده می‌شوند"
      />

      <p>
        اگر دو ردیف با یک <Ltr>tx_id</Ltr> و یک <Ltr>revision</Ltr> ولی محتوای
        متفاوت برسند، این تکرار بی‌خطر نیست؛ <strong>تعارض</strong> است. طبق مستندات
        وقتی دو ردیف نسخهٔ یکسان داشته باشند، ردیف آخرین‌درج‌شده نگه داشته می‌شود؛
        اما این انتخاب بر اساس ترتیب رسیدن است، نه قاعدهٔ کسب‌وکار، و به
        ترتیب بازپخش، merge و شارد وابسته است. پس نباید در سکوت به آن تکیه کرد.
        سیاست پیشنهادی سناریو: تکرار همان نسخه با همان محتوا بی‌اثر (idempotent)
        است؛ نسخهٔ تکراری با محتوای متفاوت باید تشخیص داده، قرنطینه یا ثبت شود تا
        مالک داده تصمیم بگیرد. نسخهٔ قدیمی‌تر که دیر می‌رسد هم نباید برنده شود؛ نه
        در merge و نه در کوئری.
      </p>

      <h2>FINAL و argMax: نه جایگزین هم، نه بی‌هزینه</h2>

      <p>
        <Ltr>FINAL</Ltr> به موتور می‌گوید همان منطق جایگزینی را در زمان خواندن
        اعمال کند؛ برای <Ltr>ReplacingMergeTree</Ltr> یعنی مرتب‌سازی و انتخاب
        نسخهٔ برنده در هر پارتیشن و حذف ردیف‌های حذف‌شده (اگر پارامتر{' '}
        <Ltr>is_deleted</Ltr> را تعریف کرده باشید). این تضمین فقط داخل همان پارتیشن
        است، تعارض هم‌نسخه را طبق سیاست کسب‌وکار حل نمی‌کند و هزینهٔ خواندن دارد:
        کار merge در زمان کوئری انجام می‌شود و حافظه و پردازندهٔ بیشتری می‌خواهد.
        نسخه‌های جدید <Ltr>ClickHouse</Ltr> بهینه‌سازی‌هایی برای <Ltr>FINAL</Ltr>{' '}
        دارند، اما هزینه صفر نیست و مقدارش به نسخه و داده بستگی دارد.
      </p>

      <p>
        <Ltr>argMax(status, revision)</Ltr> منطق شما در کوئری است، نه رفتار موتور:
        می‌تواند آخرین وضعیت را حتی وقتی نسخه‌ها در پارتیشن‌های مختلف‌اند، با
        گروه‌بندی سراسری پیدا کند، ولی همهٔ نسخه‌ها را می‌خواند و باید شرط‌ها را
        درست بچینید: اول آخرین وضعیت را انتخاب کنید، بعد فیلتر{' '}
        <Ltr>status = 'success'</Ltr> را بزنید؛ اگر اول فیلتر کنید، تاریخچه را از
        دست می‌دهید. اگر <Ltr>argMax</Ltr> روی نسخه‌های مساوی تعارض داشته باشد،
        نتیجه‌اش مبنای قطعی ندارد. اگر از حذف نسخه‌دار (<Ltr>is_deleted</Ltr>) استفاده
        می‌کنید، <Ltr>argMax</Ltr> باید tombstone را هم در منطق خود لحاظ کند.
        <Ltr>FINAL</Ltr> و <Ltr>argMax</Ltr> هر دو ابزارند، اما یکی رفتار موتور
        را در خواندن اعمال می‌کند و دیگری انتخاب شما را؛ جای هم نمی‌نشینند.
      </p>

      <p>
        در سناریوی بانک آرین، تصمیم این بود که گزارش‌ها به <Ltr>merge</Ltr> تکیه
        نکنند و <Ltr>FINAL</Ltr> ابزار پیش‌فرض همهٔ گزارش‌ها نباشد. گزارش‌ها یا
        منطق صریح آخرین نسخه را در کوئری دارند (با سیاست تعارض و حجم قابل‌قبول) یا
        از جدول وضعیتِ کنترل‌شده‌ای می‌خوانند که پس از حذف تکرار و اعمال آخرین نسخه
        ساخته می‌شود. اگر حجم یک جدول کوچک است و هزینهٔ <Ltr>FINAL</Ltr> قابل قبول،
        <Ltr>FINAL</Ltr> گزینهٔ ساده‌تری است؛ معیار بازبینی، زمان پاسخ گزارش و هزینهٔ
        خواندن است.
      </p>

      <Callout variant="warning" title="حذف با is_deleted و مرز تاریخچه">
        <p>
          اگر <Ltr>ReplacingMergeTree(revision, is_deleted)</Ltr> را به کار ببرید،
          حذف هم یک ردیف نسخه‌دار است: <Ltr>is_deleted</Ltr> از نوع{' '}
          <Ltr>UInt8</Ltr> است و فقط همراه ستون نسخه کار می‌کند؛ <Ltr>1</Ltr> یعنی
          حذف‌شده و <Ltr>0</Ltr> یعنی ردیف وضعیت. <Ltr>FINAL</Ltr> ردیف‌های
          حذف‌شده را از نتیجه کنار می‌گذارد، اما خواندن عادی باید خودش{' '}
          <Ltr>is_deleted</Ltr> را فیلتر کند. طبق مستندات، حذف فیزیکی ردیف‌ها
          به‌طور پیش‌فرض در merge انجام نمی‌شود و پاک‌سازی فیزیکی به تنظیم یا
          عملیات جداگانه (مثلاً <Ltr>OPTIMIZE ... FINAL CLEANUP</Ltr> در نسخه‌هایی
          که پشتیبانی می‌کنند، یا TTL) نیاز دارد. پشتیبانی این پارامتر از نسخه‌های
          حدوداً ۲۳.۲ به بعد اضافه شده و باید برای نسخهٔ شما بررسی شود. مهم‌تر
          اینکه جایگزینی آخرین نسخه تاریخچه را نگه نمی‌دارد: نسخه‌های قدیمی در
          merge کنار گذاشته می‌شوند. اگر تاریخچهٔ حسابرسی لازم است، آن را در جدول
          append-only جدا نگه دارید و وضعیت جاری را از آن بسازید.
        </p>
      </Callout>

      <DeepDive title="تشخیص تعارض و انتخاب صریح آخرین نسخه">
        <p>
          این کوئری نمونهٔ تشخیص تعارض را برای یک{' '}
          <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> نشان می‌دهد. اگر{' '}
          <Ltr>status_variants</Ltr> بزرگ‌تر از یک باشد، یعنی دو ردیف با نسخهٔ
          یکسان و محتوای متفاوت داریم و تصمیم با مالک داده است.
        </p>
        <CodeBlock
          code={conflictQuery}
          language="sql"
          filename="تشخیص تعارض هم‌نسخه"
        />
        <p>
          نمونهٔ خواندن صریح آخرین وضعیت هم چنین است؛ توجه کنید که فیلتر{' '}
          <Ltr>status = 'success'</Ltr> بعد از انتخاب آخرین نسخه اعمال می‌شود، نه
          روی ردیف‌های خام.
        </p>
        <CodeBlock
          code={latestQuery}
          language="sql"
          filename="آخرین وضعیت موفق با argMax"
        />
        <p>
          این کوئری فرض می‌کند نسخهٔ تکراری با محتوای متفاوت قبلاً قرنطینه شده است؛
          در غیر این صورت نتیجهٔ <Ltr>argMax</Ltr> روی نسخه‌های مساوی قطعی نیست.
        </p>
      </DeepDive>

      <h2>SummingMergeTree: جمع ردیف‌های هم‌کلید، نه حذف تکرار</h2>

      <p>
        برای جدول‌های شمارشی که هر درج یک مقدار عددی دارد و گزارش به جمع کل نیاز
        دارد، <Ltr>SummingMergeTree</Ltr> ردیف‌هایی با کلید <Ltr>ORDER BY</Ltr>{' '}
        یکسان را در <Ltr>merge</Ltr> (فقط داخل یک پارتیشن) با هم جمع می‌زند. شرط
        لازم این است که کوئری‌ها با <Ltr>SUM</Ltr> بنویسند، چون بخش‌های ادغام‌نشده هنوز
        ردیف‌های جزئی دارند؛ بدون <Ltr>SUM</Ltr> جواب به این بستگی پیدا می‌کند که
        آیا <Ltr>merge</Ltr> تا این لحظه اجرا شده یا نه.
      </p>

      <Callout variant="danger" title="جمع، تکرار را حذف نمی‌کند">
        <p>
          <Ltr>SummingMergeTree</Ltr> هیچ تشخیص تکرار یا نسخه‌ای ندارد. اگر یک رویداد
          ۱۰۰ واحدی دو بار درج شود، جمع ۲۰۰ می‌شود؛ دقیقاً همان عددی که دو تراکنش
          مستقل ۱۰۰ واحدی می‌سازند. یکتاشماری شناسه‌ها هم جمع مبالغ را در برابر
          تکرار مقاوم نمی‌کند. برای بانک آرین، دو تراکنش مستقل با مبلغ مساوی باید هر
          دو شمرده شوند، پس یکتایی باید در هویت رویداد و قبل از جمع‌شدن تضمین شود
          (فصل پنجم)، نه با موتور <Ltr>SummingMergeTree</Ltr>.
        </p>
      </Callout>

      <p>
        مثال زیر یک جدول متریک دقیقه‌ای مستقل را نشان می‌دهد که فقط وقتی درست است
        که ورودی‌های آن از قبل یکتا و بدون تکرار تحویل شده باشند. گزینهٔ «فعلاً کاری
        نکنیم» هم وجود دارد: اگر جدول خام کوچک است و جمع مستقیم روی آن سریع است،
        این جدول متریک پیچیدگی اضافه می‌کند.
      </p>

      <CodeBlock
        code={summingExample}
        language="sql"
        filename="SummingMergeTree برای شمارش دقیقه‌ای"
      />

      <h2>AggregatingMergeTree: حالت‌های تجمیعی و وابستگی به Materialized View</h2>

      <p>
        <Ltr>AggregatingMergeTree</Ltr> حالت تعمیم‌یافتهٔ همان ایده است: به جای جمع
        ساده، حالت‌های ترکیبی مثل مجموع، شمارش، کمینه و بیشینه را در ستون‌های
        <Ltr>AggregateFunction</Ltr> نگه می‌دارد و در <Ltr>merge</Ltr> حالت‌های
        هم‌کلید را با هم ترکیب می‌کند. هنگام نوشتن <Ltr>sumState</Ltr> حالت را
        می‌سازد و هنگام خواندن <Ltr>sumMerge</Ltr> حالت‌ها را با هم ترکیب می‌کند؛
        خواندن خام حالت‌ها بدون <Ltr>Merge</Ltr> جواب درست نمی‌دهد.
      </p>

      <p>
        این موتور معمولاً با یک <Ltr>Materialized View</Ltr> ترکیب می‌شود که هر بلوک
        تازهٔ جدول خام را می‌بیند و حالت‌ها را در جدول مقصد می‌نویسد. دو نکته را از
        همین ابتدا در تصمیم‌تان لحاظ کنید: <Ltr>Materialized View</Ltr> فقط روی
        درج‌های بعد از ساخت خودش کار می‌کند و دادهٔ قبلی را خودکار پر نمی‌کند؛ و اگر
        جدول خام نسخه‌های تکراری یک تراکنش را بگیرد، هر نسخه در حالت تجمیعی جمع
        می‌شود، چون <Ltr>AggregatingMergeTree</Ltr> هم تکرار را حذف نمی‌کند. اگر
        <Ltr>merge</Ltr> بعدی جدول خام نسخه‌ها را جمع کند، <Ltr>Materialized View</Ltr>{' '}
        عقب‌گرد نمی‌کند و نتیجهٔ قبلی را اصلاح نمی‌کند. کندی یا خطای{' '}
        <Ltr>Materialized View</Ltr> هم روی مسیر درج جدول خام اثر می‌گذارد؛ جزئیات
        این قرارداد در فصل پنجم می‌آید.
      </p>

      <p>
        در سناریوی بانک آرین این الگو برای داشبوردهای تجمیعی انتخاب شد چون خواندن
        جدول کوچک حالت‌ها از اسکن جدول خام ارزان‌تر است؛ ولی ادعای بهبود باید با بار
        نماینده اندازه‌گیری شود و روی جدول‌های دارای نسخهٔ تکراری فقط بعد از
        یکتاسازی یا با تفکیک وضعیت معتبر استفاده شود.
      </p>

      <CodeBlock
        code={aggregatingExample}
        language="sql"
        filename="Materialized View + AggregatingMergeTree روی جدول tx فصل سوم"
      />

      <Callout variant="info" title="کدام موتور؟">
        <p>
          فقط جمع سادهٔ ستون‌های عددی روی دادهٔ یکتا؟ <Ltr>SummingMergeTree</Ltr>.
          میانگین، کمینه، بیشینه یا شمارش متمایز؟ <Ltr>AggregatingMergeTree</Ltr>.
          آخرین وضعیت یک شناسهٔ پایدار با نسخهٔ یکنوا؟ <Ltr>ReplacingMergeTree</Ltr>{' '}
          با کلید پایدار و سیاست تعارض. اگر هیچ‌کدام دلیل کافی ندارند، جدول خام
          <Ltr>MergeTree</Ltr> و کوئری ساده گزینهٔ معتبرتری است.
        </p>
      </Callout>

      <h2>CollapsingMergeTree و VersionedCollapsingMergeTree</h2>

      <p>
        این موتورها برای داده‌ای هستند که به شکل <strong>ردیف وضعیت (+1)</strong> و{' '}
        <strong>ردیف لغو (-1)</strong> نوشته می‌شود: برای به‌روزرسانی یک وضعیت، ردیف
        قبلی را با <Ltr>sign = -1</Ltr> لغو و وضعیت جدید را با <Ltr>sign = +1</Ltr>{' '}
        درج می‌کنید. در <Ltr>merge</Ltr>، ردیف‌های هم‌کلید با علامت‌های مخالف هم را
        خنثی می‌کنند. شرط مهم این است که در <Ltr>CollapsingMergeTree</Ltr> ردیف{' '}
        <Ltr>+1</Ltr> از نظر ترتیب قبل از <Ltr>-1</Ltr> باشد؛ اگر درج‌ها موازی یا
        بی‌ترتیب برسند یا در بخش‌های مختلف بیفتند، خنثی‌سازی تضمین نمی‌شود. تا وقتی{' '}
        <Ltr>merge</Ltr> نرسیده، برای دیدن وضعیت باید <Ltr>sum(sign)</Ltr> را در
        کوئری حساب کنید.
      </p>

      <p>
        <Ltr>VersionedCollapsingMergeTree</Ltr> یک ستون نسخه اضافه می‌کند تا جفت‌های
        هم‌کلید و هم‌نسخه با علامت مخالف شناسایی شوند؛ به این ترتیب ترتیب رسیدن
        ردیف‌ها اهمیت کمتری پیدا می‌کند و نسخهٔ جدیدتر باقی می‌ماند. با این حال
        منطق <Ltr>sign</Ltr> و نسخه باید درست نوشته شود و همهٔ محدودیت‌های
        پارتیشن و merge سر جای خود است.
      </p>

      <CodeBlock
        code={collapsingExample}
        language="sql"
        filename="CollapsingMergeTree برای وضعیت یک نشست"
      />

      <p>
        برای بانک آرین، وضعیت تراکنش با <Ltr>ReplacingMergeTree(revision)</Ltr> مدل
        شد چون <Ltr>revision</Ltr> یکنوا از منبع حقیقت می‌آید و نسخهٔ دیررس نباید
        برنده شود؛ در <Ltr>CollapsingMergeTree</Ltr> باید نظم جفت‌های +1/-1 را خودتان
        تضمین کنید. اگر جفت‌های هم‌نسخه و کنترل‌شده می‌خواهید، نسخهٔ{' '}
        <Ltr>Versioned</Ltr> گزینهٔ بهتری است.
      </p>

      <CodeBlock
        code={versionedExample}
        language="sql"
        filename="VersionedCollapsingMergeTree با جفت‌های هم‌نسخه"
      />

      <h2>قاعدهٔ تصمیم</h2>

      <p>
        این خانواده ابزار جمع‌وجور کردن فیزیکی داده در زمان ادغام‌اند. اگر الگوی
        داده‌تان را طوری طراحی کنید که درج همیشه <Ltr>append</Ltr> باشد و منطق
        گزارش بدون فرض انجام <Ltr>merge</Ltr> درست بماند، هزینه‌ها کنترل می‌شود.
        اگر ناچارید مدام به کوئری بگویید نسخهٔ درست کدام است یا به{' '}
        <Ltr>merge</Ltr> امید ببندید، طراحی را بازبینی کنید.
      </p>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>تکیه بر حذف فوری تکراری‌ها:</strong> <Ltr>ReplacingMergeTree</Ltr> و{' '}
        <Ltr>SummingMergeTree</Ltr> زمان <Ltr>merge</Ltr> را تضمین نمی‌کنند. اگر
        کوئری بدون <Ltr>SUM</Ltr> یا بدون انتخاب صریح آخرین نسخه نوشته شده، در
        آزمایش درست است و در تولید ممکن است غلط شود.
      </p>

      <p>
        <strong>ستون تغییرپذیر در کلید جایگزینی:</strong> اگر <Ltr>status</Ltr> یا
        <Ltr>updated_at</Ltr> در <Ltr>ORDER BY</Ltr> باشد، نسخه‌های یک{' '}
        <Ltr>tx_id</Ltr> کلیدهای متفاوت می‌گیرند و جایگزین نمی‌شوند.
      </p>

      <p>
        <strong>فرض جایگزینی بین پارتیشن‌ها یا شاردها:</strong> <Ltr>merge</Ltr> و{' '}
        <Ltr>FINAL</Ltr> مرز پارتیشن را رد نمی‌کنند و در کلاستر جایگزینی محلی است.
      </p>

      <p>
        <strong>استفاده از FINAL به‌عنوان ابزار بهینه‌سازی:</strong> <Ltr>FINAL</Ltr>{' '}
        گاهی لازم و معقول است، اما اگر برای بیشتر گزارش‌ها لازم شد، یا هزینهٔ خواندن
        بالاست، منطق گزارش را به مکانیزم ادغام گره زده‌اید؛ جدول وضعیت کنترل‌شده
        یا منطق صریح بهتر است.
      </p>

      <p>
        <strong>گمان اینکه جمع یا حالت تجمیعی تکرار را حذف می‌کند:</strong>{' '}
        <Ltr>SummingMergeTree</Ltr> و <Ltr>AggregatingMergeTree</Ltr> تکرار رویداد را
        تشخیص نمی‌دهند؛ دو تراکنش مستقل با مبلغ مساوی باید هر دو شمرده شوند و
        تکرار همان تراکنش نباید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        خانوادهٔ <Ltr>MergeTree</Ltr> شامل موتورهایی است که در زمان{' '}
        <Ltr>merge</Ltr> یک نوع جمع‌وجور کردن انجام می‌دهند: نگه داشتن بیشترین
        نسخه، جمع عددی، ترکیب حالت‌های تجمیعی و خنثی کردن ردیف‌های +1/-1. همهٔ آن‌ها
        فقط داخل یک پارتیشن کار می‌کنند، زمان merge قطعی نیست و جای{' '}
        <Ltr>UPDATE</Ltr> تراکنشی را نمی‌گیرند. <Ltr>ReplacingMergeTree</Ltr> با
        کلید پایدار و نسخهٔ یکنوا می‌تواند پایهٔ وضعیت باشد، اما گزارش باید صحت را
        از منطق خودش بگیرد، تعارض هم‌نسخه را تعیین کند و تاریخچهٔ حسابرسی را جدا
        نگه دارد. در درس بعد سراغ ابزارهای حذف و تغییر داده می‌رویم: <Ltr>TTL</Ltr>{' '}
        و <Ltr>mutation</Ltr>.
      </p>
    </>
  )
}
