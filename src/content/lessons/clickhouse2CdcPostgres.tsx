import { Clickhouse2CdcPostgresExplainer } from '../../components/simulators/Clickhouse2CdcPostgresExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const watermarkQuery = `-- استخراج دوره‌ای با ستون زمان به‌روزرسانی
SELECT tx_id, branch, tx_type, amount, status, updated_at
FROM analytics.tx
WHERE updated_at > '2026-12-29 03:00:00'
ORDER BY updated_at`

const debeziumEvent = `{
  "op": "u",
  "before": {
    "tx_id": 9823411,
    "status": "pending",
    "amount": 125000.00
  },
  "after": {
    "tx_id": 9823411,
    "status": "approved",
    "amount": 125000.00
  },
  "source": {
    "db": "analytics",
    "table": "tx",
    "lsn": 24018592,
    "txId": 7312
  }
}`

const cdcTarget = `CREATE TABLE analytics.tx_current
(
    tx_id      UInt64,
    branch     UInt8,
    tx_type    LowCardinality(String),
    amount     Decimal(18, 2),
    status     LowCardinality(String),
    version    UInt64,
    is_deleted UInt8
)
ENGINE = ReplacingMergeTree(version, is_deleted)
ORDER BY tx_id`

const cdcKafka = `CREATE TABLE analytics.tx_cdc_kafka
(
    raw String
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'kafka-1:9092,kafka-2:9092',
    kafka_topic_list = 'pg.analytics.tx',
    kafka_group_name = 'clickhouse-tx-cdc',
    kafka_format = 'JSONAsString',
    kafka_handle_error_mode = 'stream'`

const cdcMv = `CREATE MATERIALIZED VIEW analytics.tx_cdc_mv
TO analytics.tx_current
AS
SELECT
    if(
        JSONExtractString(raw, 'op') = 'd',
        JSONExtractUInt(raw, 'before', 'tx_id'),
        JSONExtractUInt(raw, 'after', 'tx_id')
    ) AS tx_id,
    if(
        JSONExtractString(raw, 'op') = 'd',
        0,
        JSONExtractUInt(raw, 'after', 'branch')
    ) AS branch,
    if(
        JSONExtractString(raw, 'op') = 'd',
        '',
        JSONExtractString(raw, 'after', 'tx_type')
    ) AS tx_type,
    if(
        JSONExtractString(raw, 'op') = 'd',
        toDecimal64(0, 2),
        toDecimal64(JSONExtractFloat(raw, 'after', 'amount'), 2)
    ) AS amount,
    if(
        JSONExtractString(raw, 'op') = 'd',
        'deleted',
        JSONExtractString(raw, 'after', 'status')
    ) AS status,
    JSONExtractUInt(raw, 'source', 'lsn') AS version,
    toUInt8(JSONExtractString(raw, 'op') = 'd') AS is_deleted
FROM analytics.tx_cdc_kafka
WHERE _error = ''`

const cdcReport = `-- گزارش وضعیت جاری: آخرین نسخه را انتخاب کنید
SELECT
    tx_id,
    argMax(status, version)     AS status,
    argMax(amount, version)     AS amount,
    argMax(is_deleted, version) AS is_deleted
FROM analytics.tx_current
GROUP BY tx_id
HAVING is_deleted = 0

-- یا با FINAL که نسخه‌ها را در زمان خواندن ترکیب می‌کند
SELECT tx_id, status, amount, version
FROM analytics.tx_current FINAL
WHERE is_deleted = 0`

export function Clickhouse2CdcPostgresContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بخش بزرگی از دادهٔ بانک آرین از قبل در پایگاه دادهٔ تراکنشی{' '}
        <Ltr>PostgreSQL</Ltr> بود. دو راه برای رساندن آن به <Ltr>ClickHouse</Ltr>{' '}
        وجود دارد: استخراج دوره‌ای با کوئری بر اساس ستون زمان به‌روزرسانی، یا تغییر
        داده مبتنی بر لاگ (<Ltr>CDC</Ltr>) که تغییرات را از لاگ تراکنش{' '}
        <Ltr>PostgreSQL</Ltr> می‌خواند. تفاوت این دو فقط سرعت نیست؛ کامل بودن
        تغییرات و ترتیب آن‌هاست.
      </p>

      <p>
        نمودار تعاملی زیر یک ردیف تراکنش را از <Ltr>PostgreSQL</Ltr> در لحظهٔ
        به‌روزرسانی و حذف دنبال می‌کند و می‌بیند <Ltr>Debezium</Ltr>،{' '}
        <Ltr>Kafka</Ltr> و <Ltr>ReplacingMergeTree</Ltr> چطور آن را به جدول مقصد
        می‌رسانند.
      </p>

      <Clickhouse2CdcPostgresExplainer />

      <p>
        در گام ۲ نمودار، به‌روزرسانی با <Ltr>op = u</Ltr> و <Ltr>lsn</Ltr> تازه در{' '}
        <Ltr>WAL</Ltr> ثبت می‌شود و گام ۴ نشان می‌دهد حذف فقط در قالب رویداد{' '}
        <Ltr>op = d</Ltr> قابل دیدن است. گام‌های ۵ و ۶ هم تفاوت کوئری ساده با کوئری{' '}
        <Ltr>FINAL</Ltr> را قبل و بعد از <Ltr>merge</Ltr> نشان می‌دهند؛ این تفاوت
        قلب طراحی جدول مقصد CDC است.
      </p>

      <h2>راه اول: استخراج دوره‌ای با ستون زمان</h2>

      <p>
        ساده‌ترین راه این است که هر چند دقیقه یک شغل، ردیف‌های تغییر‌یافته را با
        شرط <Ltr>updated_at &gt; last_watermark</Ltr> از <Ltr>PostgreSQL</Ltr>{' '}
        بخواند و در <Ltr>ClickHouse</Ltr> بریزد. برای جدول‌های کوچک و کم‌تغییر مثل
        فهرست شعب یا نوع تراکنش قابل قبول است، اما برای هستهٔ تراکنش سه مشکل جدی
        دارد.
      </p>

      <CodeBlock
        code={watermarkQuery}
        language="sql"
        filename="استخراج دوره‌ای ساده"
      />

      <p>
        <strong>بار روی پایگاه تراکنشی:</strong> هر اسکن روی جدول بزرگ تراکنش، در
        ساعات شلوغ با کوئری‌های مشتری رقابت می‌کند. ایندکس روی{' '}
        <Ltr>updated_at</Ltr> کمک می‌کند، اما بار همچنان روی همان سروری است که
        گزارش نباید آن را زمین بزند.
      </p>

      <p>
        <strong>از دست رفتن حذف‌ها:</strong> ردیفی که حذف شده دیگر در جدول نیست تا
        کوئری آن را ببیند. مگر اینکه حذف را «نرم» کنید و به‌جای حذف، یک ستون{' '}
        <Ltr>deleted_at</Ltr> بگذارید. بدون این کار، رونوشت <Ltr>ClickHouse</Ltr>{' '}
        ردیف حذف‌شده را برای همیشه زنده نگه می‌دارد.
      </p>

      <p>
        <strong>ترتیب در آپدیت‌های هم‌زمان:</strong> دو تراکنش هم‌زمان ممکن است زمان
        ثبت متفاوتی داشته باشند که با ترتیب commit یکی نیست، یا ستون زمان با دقت
        کافی دو تغییر را از هم جدا نکند. نتیجه این است که ممکن است نسخهٔ قدیمی‌تر
        بعد از نسخهٔ جدیدتر وارد شود. برای جدول‌های کوچک قابل قبول است؛ برای هستهٔ
        تراکنش نه.
      </p>

      <h2>راه دوم: CDC، خواندن از لاگ تراکنش</h2>

      <p>
        <Ltr>CDC</Ltr> یعنی تغییر داده مبتنی بر لاگ. ابزاری مثل <Ltr>Debezium</Ltr>{' '}
        به پایگاه داده وصل می‌شود، از مکانیزم منطقی لاگ <Ltr>PostgreSQL</Ltr>{' '}
        تغییرات را می‌خواند، و هر رویداد درج، به‌روزرسانی و حذف را با ساختار مشخص
        به یک تاپیک <Ltr>Kafka</Ltr> می‌فرستد. از آنجا به بعد، مسیر همان زنجیرهٔ
        جدول <Ltr>Kafka</Ltr>، <Ltr>Materialized View</Ltr> و جدول مقصد است که در
        دو درس قبل ساختیم.
      </p>

      <p>
        هر رویداد <Ltr>Debezium</Ltr> شامل نوع عملیات (<Ltr>op</Ltr>)، تصویر قبل و
        بعد از تغییر، و اطلاعات منبع از جمله شمارهٔ ترتیب لاگ (<Ltr>lsn</Ltr>) است.
        برای حذف، تصویر <Ltr>after</Ltr> خالی است و تصویر <Ltr>before</Ltr> کلید
        ردیف را دارد. همین ساختار است که کامل بودن تغییرات از جمله حذف‌ها و ترتیب
        رویدادها را ممکن می‌کند.
      </p>

      <CodeBlock
        code={debeziumEvent}
        language="json"
        filename="نمونهٔ رویداد به‌روزرسانی Debezium"
      />

      <Callout variant="info" title="پیش‌نیازهای PostgreSQL برای CDC">
        <p>
          برای <Ltr>Debezium</Ltr> با connector <Ltr>PostgreSQL</Ltr>، پایگاه باید
          با <Ltr>wal_level = logical</Ltr> اجرا شود، یک publication و replication
          slot منطقی داشته باشد و کاربر connector دسترسی replication بگیرد. تغییر{' '}
          <Ltr>wal_level</Ltr> معمولاً راه‌اندازی مجدد می‌خواهد و باید در پنجرهٔ
          نگهداری برنامه‌ریزی شود.
        </p>
      </Callout>

      <h2>چالش اصلی: ماهیت append-only در ClickHouse</h2>

      <p>
        <Ltr>CDC</Ltr> رویدادها را می‌فرستد، اما جدول <Ltr>MergeTree</Ltr> حذف یا
        به‌روزرسانی درجا ندارد؛ هر رویداد یک ردیف تازه است. اینجاست که خانوادهٔ
        موتورهای فصل چهارم به کار می‌آید: جدول مقصد را با{' '}
        <Ltr>ReplacingMergeTree</Ltr> می‌سازید، هر رویداد به‌روزرسانی را با نسخهٔ
        بالاتر می‌فرستید و موتور در زمان ادغام فقط آخرین نسخه را نگه می‌دارد. برای
        حذف، رویداد حذف را به‌صورت ردیفی با پرچم <Ltr>is_deleted = 1</Ltr> می‌فرستید
        و در لایهٔ گزارش یا ویو آن را از نتیجه بیرون می‌گذارید.
      </p>

      <CodeBlock
        code={cdcTarget}
        language="sql"
        filename="جدول مقصد CDC با ReplacingMergeTree"
      />

      <p>
        در تعریف <Ltr>ReplacingMergeTree(version, is_deleted)</Ltr>، آرگومان اول
        ستون نسخه است که آخرین ردیف هر کلید را تعیین می‌کند و آرگومان دوم پرچم حذف
        است: ردیفی که آخرین نسخه‌اش <Ltr>is_deleted = 1</Ltr> باشد در زمان{' '}
        <Ltr>merge</Ltr> از جدول پاک می‌شود. کلید <Ltr>ORDER BY</Ltr> هم باید شامل
        شناسهٔ ردیف اصلی باشد تا نسخه‌های یک ردیف روی هم بیفتند. اگر{' '}
        <Ltr>ORDER BY</Ltr> چند ستون دارد، شناسهٔ ردیف اصلی باید یکی از آن‌ها باشد و
        نسخه‌ها با همان کلید یکسان جمع شوند.
      </p>

      <p>
        از سمت <Ltr>Kafka</Ltr>، پیام‌های <Ltr>Debezium</Ltr> را می‌توان با قالب{' '}
        <Ltr>JSONAsString</Ltr> به‌صورت متن خام گرفت و در <Ltr>Materialized View</Ltr>{' '}
        فیلدها را با توابع <Ltr>JSONExtract*</Ltr> بیرون کشید. این کار کنترل کامل
        روی نگاشت فیلدها و تفاوت‌های قالب <Ltr>Debezium</Ltr> می‌دهد.
      </p>

      <CodeBlock
        code={cdcKafka}
        language="sql"
        filename="جدول Kafka برای تاپیک CDC"
      />

      <CodeBlock
        code={cdcMv}
        language="sql"
        filename="ویو استخراج فیلدها از رویداد Debezium"
      />

      <Callout variant="warning" title="حذف در CDC دو مرحله دارد">
        <p>
          ردیف حذف‌شده همیشه با <Ltr>op = d</Ltr> وارد جدول مقصد می‌شود و تا زمان{' '}
          <Ltr>merge</Ltr> آن‌جا می‌ماند. اگر جدول مقصد را بدون پرچم{' '}
          <Ltr>is_deleted</Ltr> ساخته باشید یا ویو گزارش آن را فیلتر نکند، داشبورد
          تراکنش‌های حذف‌شده را نشان می‌دهد. فیلتر حذف را در همان ویویی که گزارش‌ها
          از آن می‌خوانند اعمال کنید.
        </p>
      </Callout>

      <p>
        برای خواندن وضعیت جاری از جدول مقصد، یا باید آخرین نسخهٔ هر کلید را با{' '}
        <Ltr>argMax</Ltr> انتخاب کنید یا از <Ltr>FINAL</Ltr> استفاده کنید. کوئری
        بدون این کار، ردیف‌های نسخه‌های مختلف و ردیف‌های حذف‌شده را با هم می‌بیند و
        عدد گزارش اشتباه می‌شود.
      </p>

      <CodeBlock
        code={cdcReport}
        language="sql"
        filename="گزارش‌گیری از وضعیت جاری"
      />

      <h2>سه تصمیم عملی بانک آرین</h2>

      <p>
        <strong>اول، کلید مرتب‌سازی جدول مقصد باید شامل شناسهٔ ردیف اصلی باشد</strong>{' '}
        تا کپی‌ها روی هم بیفتند و <Ltr>ReplacingMergeTree</Ltr> بتواند کار کند.
        شناسهٔ تراکنش، شناسهٔ شعبه و نوع را در کلید نگه می‌داریم، اما محور تطبیق
        نسخه‌ها همان شناسهٔ ردیف اصلی است.
      </p>

      <p>
        <strong>دوم، ستون نسخه باید قابل‌اعتماد باشد.</strong> بانک آرین از{' '}
        <Ltr>lsn</Ltr> یا شمارهٔ تراکنش منبع استفاده کرد، نه از زمان دریافت؛ چون
        زمان دریافت بین مسیرهای مختلف جابه‌جا می‌شود و دو نمونهٔ{' '}
        <Ltr>ClickHouse</Ltr> یا یک راه‌اندازی مجدد می‌توانند ردیف‌ها را با ترتیب
        متفاوتی برسانند. <Ltr>lsn</Ltr> ترتیب واقعی تغییر در منبع را نشان می‌دهد.
      </p>

      <p>
        <strong>سوم، منطق حذف صریحاً در ویوهای گزارش اعمال شد</strong> تا داشبورد
        ردیف حذف‌شده را نشان ندهد. حذف فیزیکی در <Ltr>MergeTree</Ltr> وجود ندارد؛
        پس یا گزارش‌ها با <Ltr>FINAL</Ltr> و شرط <Ltr>is_deleted = 0</Ltr> می‌خوانند
        یا ویوهای گزارش، حالت حذف را از قبل کنار می‌گذارند.
      </p>

      <DeepDive title="داخل CDC: اسنپ‌شات، ترتیب لاگ و تله‌های replication slot">
        <DeepDiveSection title="اسنپ‌شات اولیه و جریان بعدی">
          <p>
            هنگام اولین اتصال، <Ltr>Debezium</Ltr> یک اسنپ‌شات از دادهٔ موجود می‌گیرد
            و رویدادها را با <Ltr>op = r</Ltr> می‌فرستد؛ بعد از آن وارد جریان{' '}
            <Ltr>WAL</Ltr> می‌شود. رویدادهای اسنپ‌شات ممکن است <Ltr>lsn</Ltr> واقعی
            نداشته باشند یا مقدار اولیه داشته باشند. اگر نسخه‌گذاری را طوری طراحی
            کنید که <Ltr>lsn</Ltr> جریان همیشه از اسنپ‌شات بزرگ‌تر باشد (مثلاً شمارهٔ
            ترتیب یا <Ltr>lsn</Ltr> با مقدار پیش‌فرض صفر برای اسنپ‌شات)، ترتیب نسخه‌ها
            درست می‌ماند.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="چرا replication slot خطرناک است؟">
          <p>
            <Ltr>PostgreSQL</Ltr> تا وقتی replication slot فعال است، فایل‌های{' '}
            <Ltr>WAL</Ltr> لازم برای آن را نگه می‌دارد. اگر <Ltr>Debezium</Ltr> یا
            <Ltr>Kafka Connect</Ltr> مدت طولانی از کار بیفتد و کسی متوجه نشود، این
            فایل‌ها روی دیسک پایگاه تراکنشی انباشته می‌شوند تا دیسک پر شود. پایش
            اندازهٔ slot و هشدار روی تأخیر آن بخشی جدانشدنی از عملیات CDC است.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="نگاشت اعداد اعشاری در JSON">
          <p>
            <Ltr>Debezium</Ltr> بسته به تنظیم <Ltr>decimal.handling.mode</Ltr> ممکن
            است اعداد اعشاری را به‌صورت عدد، رشته یا ساختار exact بفرستد. در سمت
            <Ltr>ClickHouse</Ltr> باید نگاشت <Ltr>JSONExtract*</Ltr> با همان حالت
            هم‌خوان باشد، وگرنه مبلغ‌ها یا صفر می‌شوند یا دقت خود را از دست می‌دهند.
            این یکی از پرتکرارترین خطاهای اول راه‌اندازی CDC است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>استفاده از زمان دریافت به‌عنوان نسخه:</strong> با چند مصرف‌کننده یا
        تأخیر شبکه، ردیف قدیمی‌تر ممکن است دیرتر برسد و نسخهٔ بالاتر بگیرد. نسخه باید
        از ترتیب منبع (<Ltr>lsn</Ltr> یا شمارهٔ تراکنش) بیاید.
      </p>

      <p>
        <strong>فراموش کردن شناسهٔ ردیف در ORDER BY:</strong> اگر کلید مرتب‌سازی
        شناسهٔ ردیف اصلی را نداشته باشد، نسخه‌های یک ردیف هم‌کلید نیستند و{' '}
        <Ltr>ReplacingMergeTree</Ltr> هرگز آن‌ها را جایگزین نمی‌کند.
      </p>

      <p>
        <strong>کوئری بدون FINAL یا argMax:</strong> قبل از merge نسخه‌های متعدد در
        جدول‌اند. گزارش ساده تعداد و مبلغ را چند برابر نشان می‌دهد. همیشه از آخرین
        نسخهٔ هر کلید استفاده کنید.
      </p>

      <p>
        <strong>انتظار حذف آنی در جدول مقصد:</strong> ردیف نشان‌دار حذف فقط در زمان{' '}
        <Ltr>merge</Ltr> و در صورت استفاده از <Ltr>is_deleted</Ltr> در تعریف موتور
        پاک می‌شود. فیلتر گزارش باید همیشه حذف را اعمال کند.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        برای رونویسی از پایگاه تراکنشی، استخراج دوره‌ای ساده است اما حذف‌ها، ترتیب
        تغییرات و بار روی پایگاه منبع را از دست می‌دهد. <Ltr>CDC</Ltr> با{' '}
        <Ltr>Debezium</Ltr> تغییرات را کامل و مرتب از لاگ می‌خواند و به مسیر{' '}
        <Ltr>Kafka</Ltr> و <Ltr>Materialized View</Ltr> می‌رساند. اما موتور جدول
        مقصد باید با تکراری و به‌روزرسانی سازگار باشد: <Ltr>ReplacingMergeTree</Ltr>{' '}
        با کلید شناسهٔ ردیف، نسخهٔ قابل‌اعتماد از منبع، و منطق حذف صریح در گزارش. در
        درس بعد، سؤال مدیران را می‌بینیم: چه تضمینی داریم که در این مسیر داده گم
        نشود یا دو بار نیاید؟
      </p>
    </>
  )
}
