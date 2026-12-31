import { Clickhouse2CdcPostgresExplainer } from '../../components/simulators/Clickhouse2CdcPostgresExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const watermarkQuery = `-- مثال ساده‌شده: core.tx جدول هستهٔ PostgreSQL است، نه جدول ClickHouse
SELECT tx_id, branch, tx_type, amount, status, revision, updated_at
FROM core.tx
WHERE updated_at > '2026-12-29 03:00:00'
ORDER BY updated_at`

const debeziumEvent = `{
  "op": "u",
  "before": {
    "tx_id": 9823411,
    "revision": 6,
    "status": "pending",
    "amount": "125000.00"
  },
  "after": {
    "tx_id": 9823411,
    "revision": 7,
    "status": "success",
    "amount": "125000.00"
  },
  "source": {
    "db": "core",
    "table": "tx",
    "lsn": 24018592,
    "txId": 7312
  }
}`

const historyTable = `-- تاریخچهٔ append-only: همهٔ رویدادهای وضعیت برای بازپخش و حسابرسی می‌مانند
CREATE TABLE analytics.tx_events
(
    event_id    String,
    tx_id       UInt64,
    revision    UInt64,
    tx_time     DateTime('Asia/Tehran'),
    tx_day      Date DEFAULT toDate(tx_time),
    branch      LowCardinality(String),
    channel     LowCardinality(String),
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2),
    customer_id UInt64,
    status      LowCardinality(String),
    source      LowCardinality(String),
    ingested_at DateTime DEFAULT now()
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(ingested_at)
ORDER BY (tx_id, revision)`

const cdcKafka = `CREATE TABLE analytics.tx_cdc_kafka
(
    raw String
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'kafka-1:9092,kafka-2:9092',
    kafka_topic_list = 'pg.core.tx',
    kafka_group_name = 'clickhouse-tx-cdc',
    kafka_format = 'JSONAsString',
    kafka_num_consumers = 2,
    kafka_max_block_size = 65536,
    kafka_handle_error_mode = 'stream'`

const cdcMv = `-- مثال ساده‌شده: revision از هستهٔ منبع می‌آید، نه از lsn یا زمان دریافت
-- فرض سناریو: برای حذف/ابطال، هسته رویداد وضعیت با revision تازه تولید می‌کند
-- (مثلاً outbox یا soft delete). اگر هسته فقط DELETE فیزیکی می‌زند و revision
-- تازه‌ای ندارد، این نگاشت قابل اتکا نیست و باید قاعدهٔ نسخهٔ حذف تعریف شود.
-- توصیه: decimal.handling.mode را در Debezium روی string بگذارید و مبلغ را از رشته بخوانید.
CREATE MATERIALIZED VIEW analytics.tx_cdc_mv
TO analytics.tx_events
AS
SELECT
    concat('cdc:', toString(JSONExtractUInt(raw, 'source', 'lsn'))) AS event_id,
    if(
        JSONExtractString(raw, 'op') = 'd',
        JSONExtractUInt(raw, 'before', 'tx_id'),
        JSONExtractUInt(raw, 'after', 'tx_id')
    ) AS tx_id,
    if(
        JSONExtractString(raw, 'op') = 'd',
        JSONExtractUInt(raw, 'before', 'revision') + 1,
        JSONExtractUInt(raw, 'after', 'revision')
    ) AS revision,
    if(
        JSONExtractString(raw, 'op') = 'd',
        toDateTime('1970-01-01 00:00:00', 'Asia/Tehran'),
        toDateTime(JSONExtractString(raw, 'after', 'tx_time'), 'Asia/Tehran')
    ) AS tx_time,
    if(
        JSONExtractString(raw, 'op') = 'd',
        'deleted',
        JSONExtractString(raw, 'after', 'status')
    ) AS status,
    if(
        JSONExtractString(raw, 'op') = 'd',
        JSONExtractString(raw, 'before', 'branch'),
        JSONExtractString(raw, 'after', 'branch')
    ) AS branch,
    if(
        JSONExtractString(raw, 'op') = 'd',
        '',
        JSONExtractString(raw, 'after', 'channel')
    ) AS channel,
    if(
        JSONExtractString(raw, 'op') = 'd',
        '',
        JSONExtractString(raw, 'after', 'tx_type')
    ) AS tx_type,
    if(
        JSONExtractString(raw, 'op') = 'd',
        toDecimal64(0, 2),
        toDecimal64(JSONExtractString(raw, 'after', 'amount'), 2)
    ) AS amount,
    if(
        JSONExtractString(raw, 'op') = 'd',
        0,
        JSONExtractUInt(raw, 'after', 'customer_id')
    ) AS customer_id,
    'cdc' AS source
FROM analytics.tx_cdc_kafka
WHERE _error = ''`

const reportFromState = `-- گزارش از جدول وضعیتِ بازسازی‌شده خوانده می‌شود، نه از تاریخچهٔ خام
-- (tx_state با بازسازی کنترل‌شده از tx_events ساخته می‌شود؛ جزئیات در فصل هشتم)
SELECT
    branch,
    count()     AS tx_count,
    sum(amount) AS total_amount
FROM analytics.tx_state
WHERE status = 'success'
  AND tx_day = toDate(now('Asia/Tehran')) - 1
GROUP BY branch`

export function Clickhouse2CdcPostgresContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در سناریوی فرضی بانک آرین، <Ltr>PostgreSQL</Ltr> هستهٔ مرجع ثبت تراکنش
        است و دادهٔ زیادی از قبل در آن قرار دارد. دو راه برای رساندن تغییرات آن به{' '}
        <Ltr>ClickHouse</Ltr> وجود دارد: استخراج دوره‌ای با کوئری بر اساس ستون زمان
        به‌روزرسانی، یا تغییر داده مبتنی بر لاگ (<Ltr>CDC</Ltr>) که تغییرات را از
        لاگ تراکنش <Ltr>PostgreSQL</Ltr> می‌خواند. تفاوت این دو فقط سرعت نیست؛
        کامل بودن تغییرات، دیدن حذف‌ها و ترتیب آن‌هاست. <Ltr>CDC</Ltr> جایگزین{' '}
        <Ltr>Kafka</Ltr> نیست و در عمل معمولاً رویدادها را به یک تاپیک{' '}
        <Ltr>Kafka</Ltr> می‌فرستد و از همان مسیر به <Ltr>ClickHouse</Ltr> می‌رساند.
      </p>

      <p>
        نمودار تعاملی زیر یک ردیف تراکنش فرضی را از <Ltr>PostgreSQL</Ltr> در لحظهٔ
        اسنپ‌شات، به‌روزرسانی و حذف دنبال می‌کند و نشان می‌دهد <Ltr>Debezium</Ltr>،{' '}
        <Ltr>Kafka</Ltr> و ویوی افزودنی چطور آن را به تاریخچهٔ{' '}
        <Ltr>analytics.tx_events</Ltr> می‌رسانند. این مثال ساده‌شده برای
        نشان‌دادن مکانیک CDC است؛ جدول‌های گزارش از همین تاریخچه و با بازسازی
        کنترل‌شده ساخته می‌شوند، نه با زنجیرهٔ <Ltr>ReplacingMergeTree</Ltr> و{' '}
        <Ltr>FINAL</Ltr>.
      </p>

      <Clickhouse2CdcPostgresExplainer />

      <p>
        در گام‌های ۲ و ۳ نمودار، به‌روزرسانی با <Ltr>op = u</Ltr> و{' '}
        <Ltr>lsn</Ltr> تازه در <Ltr>WAL</Ltr> ثبت می‌شود و ویو آن را به‌صورت یک
        ردیف تازه در تاریخچه اضافه می‌کند. گام ۴ نشان می‌دهد حذف فقط در قالب رویداد{' '}
        <Ltr>op = d</Ltr> قابل دیدن است و گام‌های ۵ تا ۷ تفاوت «تاریخچهٔ کامل» با
        «آخرین وضعیت معتبر» و نقش بازسازی کنترل‌شده را روشن می‌کنند.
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
        filename="استخراج دوره‌ای ساده (شبه‌کد روی هستهٔ PostgreSQL)"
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

      <p>
        <strong>تصمیم بانک آرین:</strong> برای هستهٔ تراکنش، <Ltr>CDC</Ltr> انتخاب
        می‌شود چون حذف و ترتیب لاگ را می‌بیند و بار اسکن دوره‌ای روی پایگاه
        تراکنشی نمی‌گذارد. هزینه‌اش راه‌اندازی و نگهداری <Ltr>Debezium</Ltr>،
        دسترسی <Ltr>replication</Ltr>، پایش replication slot و قرارداد رویداد
        است. اگر گزارش فعلی با replica خواندنی یا فایل شبانه کافی است و حذف/اصلاح
        درون‌روزی لازم نیست، «فعلاً CDC اضافه نکنیم» گزینهٔ معقولی است؛ بازنگری وقتی
        لازم می‌شود که تازگی یا اصلاح دیررس با آن مسیر برآورده نشود.
      </p>

      <h2>راه دوم: CDC، خواندن از لاگ تراکنش</h2>

      <p>
        <Ltr>CDC</Ltr> یعنی تغییر داده مبتنی بر لاگ. ابزاری مثل <Ltr>Debezium</Ltr>{' '}
        به پایگاه داده وصل می‌شود، از مکانیزم منطقی لاگ <Ltr>PostgreSQL</Ltr>{' '}
        تغییرات را می‌خواند، و هر رویداد درج، به‌روزرسانی و حذف را با ساختار مشخص
        به یک تاپیک <Ltr>Kafka</Ltr> می‌فرستد. از آنجا به بعد، مسیر همان زنجیرهٔ
        جدول <Ltr>Kafka</Ltr>، <Ltr>Materialized View</Ltr> و تاریخچهٔ{' '}
        <Ltr>tx_events</Ltr> است.
      </p>

      <p>
        هر رویداد <Ltr>Debezium</Ltr> شامل نوع عملیات (<Ltr>op</Ltr>)، تصویر قبل و
        بعد از تغییر، و اطلاعات منبع از جمله شمارهٔ ترتیب لاگ (<Ltr>lsn</Ltr>) است.
        برای حذف، تصویر <Ltr>after</Ltr> خالی است و تصویر <Ltr>before</Ltr> کلید
        ردیف را دارد. همین ساختار است که کامل بودن تغییرات از جمله حذف‌ها و ترتیب
        رویدادها را ممکن می‌کند. اما <Ltr>lsn</Ltr> فقط ترتیب رویدادها در همان{' '}
        <Ltr>PostgreSQL</Ltr> را نشان می‌دهد؛ نسخهٔ کسب‌وکار هر تراکنش{' '}
        (<Ltr>revision</Ltr>) باید یکنوا از هستهٔ منبع بیاید تا با هویت پایدار{' '}
        <Ltr>tx_id</Ltr> و مقادیر مجاز وضعیت (
        <Ltr>pending/success/failed/reversed/deleted</Ltr>) یک قرارداد واحد بسازد.
      </p>

      <CodeBlock
        code={debeziumEvent}
        language="json"
        filename="نمونهٔ ساده‌شدهٔ رویداد به‌روزرسانی Debezium"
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
        به‌روزرسانی درجا ندارد؛ هر رویداد یک ردیف تازه است. مسیر پیشنهادی در
        سناریوی بانک آرین یک تاریخچهٔ append-only به نام{' '}
        <Ltr>analytics.tx_events</Ltr> است که همهٔ رویدادها را برای بازپخش،
        حسابرسی و ساخت کنترل‌شدهٔ جدول‌های گزارش نگه می‌دارد. ویوی روی جدول{' '}
        <Ltr>Kafka</Ltr> فقط بلوک‌های تازه را به همین تاریخچه اضافه می‌کند؛ نه
        تکرار بین درج‌های جدا را حذف می‌کند و نه اصلاح گذشته را به جدول‌های
        پایین‌دستی می‌رساند.
      </p>

      <CodeBlock
        code={historyTable}
        language="sql"
        filename="تاریخچهٔ append-only رویدادهای وضعیت"
      />

      <Callout variant="warning" title="چرا زنجیرهٔ ReplacingMergeTree و FINAL را به‌عنوان مقصد CDC انتخاب نکردیم؟">
        <p>
          این زنجیره ساده به نظر می‌رسد اما تضمین درستی گزارش را نمی‌دهد:{' '}
          <Ltr>Materialized View</Ltr> فقط بلوک ورودی را می‌بیند و حذف تکرار بین{' '}
          <Ltr>INSERT</Ltr>های جدا یا اصلاح نتایج گذشته را انجام نمی‌دهد؛{' '}
          <Ltr>merge</Ltr> پس‌زمینه زمان قطعی ندارد و نتیجهٔ قبلی مقصد را پس
          نمی‌گیرد؛ هویت <Ltr>ReplacingMergeTree</Ltr> کل <Ltr>ORDER BY</Ltr> است
          و ستون تغییرپذیر مثل روز یا شعبه نسخه‌های یک شناسه را جدا می‌کند؛{' '}
          <Ltr>merge</Ltr> بین پارتیشن‌ها انجام نمی‌شود؛ نسخه‌های مساوی تعارضشان
          باید صریح تعیین شود؛ و جایگزینی آخرین نسخه تاریخچهٔ حسابرسی را نگه
          نمی‌دارد. کندی یا خطای ویو هم چون روی مسیر درج مشترک است می‌تواند مصرف و
          نوشتن را تحت تأثیر بگذارد. به همین دلیل آخرین وضعیت معتبر را از تاریخچه
          استخراج و جدول‌های گزارش را کنترل‌شده بازسازی می‌کنیم.
        </p>
      </Callout>

      <p>
        <strong>حذف در قرارداد وضعیت:</strong> در این سناریو فرض می‌کنیم ابطال یا
        حذف هم یک رویداد وضعیت با <Ltr>revision</Ltr> تازه و وضعیت{' '}
        <Ltr>deleted</Ltr> است؛ مثلاً هسته با <Ltr>soft delete</Ltr> یا{' '}
        <Ltr>outbox</Ltr> این رویداد را تولید می‌کند. اگر هسته فقط{' '}
        <Ltr>DELETE</Ltr> فیزیکی می‌زند و نسخهٔ تازه‌ای ندارد، <Ltr>CDC</Ltr> به‌تنهایی
        نمی‌تواند نسخهٔ کسب‌وکار حذف را بسازد؛ این یک سؤال باز و پیش‌نیاز قرارداد
        است که باید با تیم هسته روشن شود. در گزارش موفق، ردیف‌های{' '}
        <Ltr>deleted</Ltr> و وضعیت‌های غیر <Ltr>success</Ltr> از جمع و شمارش کنار
        می‌روند اما در تاریخچهٔ حسابرسی می‌مانند.
      </p>

      <p>
        از سمت <Ltr>Kafka</Ltr>، پیام‌های <Ltr>Debezium</Ltr> را می‌توان با قالب{' '}
        <Ltr>JSONAsString</Ltr> به‌صورت متن خام گرفت و در <Ltr>Materialized View</Ltr>{' '}
        فیلدها را با توابع <Ltr>JSONExtract*</Ltr> بیرون کشید. این کار کنترل کامل
        روی نگاشت فیلدها و تفاوت‌های قالب <Ltr>Debezium</Ltr> می‌دهد؛ اما برای مبلغ
        اعشاری نباید از <Ltr>JSONExtractFloat</Ltr> استفاده کرد چون دقت را از دست
        می‌دهد. حالت <Ltr>decimal.handling.mode</Ltr> را در <Ltr>Debezium</Ltr> روی{' '}
        <Ltr>string</Ltr> بگذارید و مبلغ را از رشته با{' '}
        <Ltr>toDecimal64</Ltr> بخوانید. هویت رویداد (<Ltr>event_id</Ltr>) هم از
        جایگاه پیام مثل <Ltr>lsn</Ltr> ساخته می‌شود؛ این هویت انتقال است و با{' '}
        <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> کسب‌وکار یکی نیست.
      </p>

      <CodeBlock
        code={cdcKafka}
        language="sql"
        filename="جدول Kafka برای تاپیک CDC"
      />

      <CodeBlock
        code={cdcMv}
        language="sql"
        filename="ویو استخراج فیلدها از رویداد Debezium و افزودن به تاریخچه (مثال ساده‌شده)"
      />

      <Callout variant="warning" title="حذف در CDC دو مرحله دارد">
        <p>
          ردیف حذف‌شده به‌صورت رویداد وضعیت با <Ltr>status = 'deleted'</Ltr> وارد
          تاریخچه می‌شود و تا وقتی جدول‌های گزارش از تاریخچه بازسازی نشوند، در
          گزارش دیده نمی‌شود. فیلتر وضعیت و سیاست گزارش (در گزارش موفق فقط{' '}
          <Ltr>status = 'success'</Ltr>) باید در همان لایه‌ای اعمال شود که گزارش‌ها
          از آن می‌خوانند؛ نه با انتظار از <Ltr>merge</Ltr> یا ویو.
        </p>
      </Callout>

      <p>
        گزارش‌ها از جدول وضعیتِ بازسازی‌شده (<Ltr>tx_state</Ltr>) یا جدول‌های
        تجمیعی خوانده می‌شوند، نه از تاریخچهٔ خام. ساخت <Ltr>tx_state</Ltr> یعنی
        انتخاب ردیف با بیشترین <Ltr>revision</Ltr> برای هر <Ltr>tx_id</Ltr>،
        قرنطینه و هشدار برای نسخه‌های مساوی با محتوای متفاوت، و جایگزینی
        کنترل‌شدهٔ محدوده‌های متأثر (روز و شعبهٔ قدیم و جدید). این کار در فصل هشتم
        با جزئیات و مثال عددی آمده است.
      </p>

      <CodeBlock
        code={reportFromState}
        language="sql"
        filename="گزارش از جدول وضعیت بازسازی‌شده"
      />

      <h2>تصمیم‌های پیشنهادی در سناریوی بانک آرین</h2>

      <p>
        این‌ها تصمیم‌های پیشنهادی‌اند، نه تجربهٔ مستند بانک آرین. اول،{' '}
        <strong>هویت کسب‌وکار از هسته می‌آید:</strong> <Ltr>tx_id</Ltr> پایدار و{' '}
        <Ltr>revision</Ltr> یکنوا از هستهٔ تراکنش؛ <Ltr>lsn</Ltr> فقط ترتیب محلی
        همان <Ltr>PostgreSQL</Ltr> است و برای نسخه‌گذاری سراسری وقتی چند منبع یا
        فایل تسویه وارد می‌شوند کافی نیست. همچنین <Ltr>lsn</Ltr> رویدادهای
        اسنپ‌شات اولیه ممکن است خالی یا صفر باشد؛ اگر به آن تکیه کنید، ترتیب
        اسنپ‌شات و جریان بعدی باید صریح طراحی شود.
      </p>

      <p>
        <strong>دوم، تاریخچه و وضعیت جدا هستند.</strong> <Ltr>tx_events</Ltr> روی
        زمان ورود تغییرناپذیر (<Ltr>ingested_at</Ltr>) پارتیشن‌بندی می‌شود و کلید
        مرتب‌سازی‌اش <Ltr>(tx_id, revision)</Ltr> است تا نسخه‌های یک تراکنش کنار
        هم باشند؛ حتی اگر اصلاح، روز یا شعبه را عوض کند. جدول‌های گزارش روی روز
        کاری پارتیشن‌بندی می‌شوند و با بازسازی کنترل‌شده جایگزین می‌شوند.
      </p>

      <p>
        <strong>سوم، حذف و گزارش صریح‌اند.</strong> حذف فیزیکی در{' '}
        <Ltr>MergeTree</Ltr> آنی نیست و حذف باید در قرارداد وضعیت به‌صورت{' '}
        <Ltr>status = 'deleted'</Ltr> با نسخهٔ مشخص بیاید. فیلتر{' '}
        <Ltr>status = 'success'</Ltr> در لایهٔ گزارش اعمال می‌شود و تاریخچه برای
        حسابرسی و بازپخش نگه داشته می‌شود.
      </p>

      <DeepDive title="داخل CDC: اسنپ‌شات، ترتیب لاگ و تله‌های replication slot">
        <DeepDiveSection title="اسنپ‌شات اولیه و جریان بعدی">
          <p>
            هنگام اولین اتصال، <Ltr>Debezium</Ltr> یک اسنپ‌شات از دادهٔ موجود می‌گیرد
            و رویدادها را با <Ltr>op = r</Ltr> می‌فرستد؛ بعد از آن وارد جریان{' '}
            <Ltr>WAL</Ltr> می‌شود. رویدادهای اسنپ‌شات ممکن است <Ltr>lsn</Ltr> واقعی
            نداشته باشند یا مقدار اولیه داشته باشند. اگر هویت رویداد را از{' '}
            <Ltr>lsn</Ltr> می‌سازید، برای اسنپ‌شات باید شناسهٔ جایگزین یا پیشوند
            صریح تعریف کنید تا با رویدادهای جریان قاطی نشود. نسخهٔ کسب‌وکار{' '}
            <Ltr>revision</Ltr> همچنان باید از خود رکورد هسته بیاید.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="چرا replication slot خطرناک است؟">
          <p>
            <Ltr>PostgreSQL</Ltr> تا وقتی replication slot فعال است، فایل‌های{' '}
            <Ltr>WAL</Ltr> لازم برای آن را نگه می‌دارد. اگر <Ltr>Debezium</Ltr> یا{' '}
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

        <DeepDiveSection title="تعارض نسخه‌های مساوی">
          <p>
            اگر دو رویداد با یک <Ltr>tx_id</Ltr> و یک <Ltr>revision</Ltr> ولی
            محتوای متفاوت برسند، نباید یکی خودسرانه برنده شود. این وضعیت باید
            «تعارض» شناخته شود، قرنطینه و هشدار داده شود و نسخهٔ درست از منبع
            گرفته شود. تکرار همان <Ltr>tx_id</Ltr>، <Ltr>revision</Ltr> و محتوا
            بی‌اثر است و در استخراج آخرین وضعیت یک ردیف می‌شود.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>استفاده از زمان دریافت یا lsn به‌عنوان نسخهٔ کسب‌وکار:</strong> با
        چند مصرف‌کننده یا تأخیر شبکه، ردیف قدیمی‌تر ممکن است دیرتر برسد و نسخهٔ
        بالاتر بگیرد. نسخهٔ کسب‌وکار (<Ltr>revision</Ltr>) باید از هستهٔ منبع
        بیاید؛ <Ltr>lsn</Ltr> فقط ترتیب محلی همان منبع است.
      </p>

      <p>
        <strong>انتظار رفع تکرار از ویو:</strong> ویو فقط بلوک تازه را به تاریخچه
        اضافه می‌کند. تکرار پیام یا بازخوانی بلوک در تاریخچه می‌ماند و باید در
        استخراج آخرین وضعیت با <Ltr>(tx_id, revision)</Ltr> و قاعدهٔ تعارض مدیریت
        شود.
      </p>

      <p>
        <strong>اتکا به ReplacingMergeTree برای درستی گزارش:</strong> هویت آن کل{' '}
        <Ltr>ORDER BY</Ltr> است، merge زمان قطعی ندارد و بین پارتیشن‌ها انجام
        نمی‌شود، و تاریخچهٔ حسابرسی را نگه نمی‌دارد. گزارش نباید به زمان merge
        وابسته باشد.
      </p>

      <p>
        <strong>انتظار حذف آنی:</strong> حذف فیزیکی در <Ltr>MergeTree</Ltr> آنی
        نیست و حذف باید در قرارداد وضعیت به‌صورت رویداد <Ltr>deleted</Ltr> با
        نسخهٔ مشخص بیاید. فیلتر گزارش باید همیشه سیاست وضعیت را اعمال کند.
      </p>

      <p>
        <strong>فراموش کردن پایش replication slot:</strong> توقف طولانی{' '}
        <Ltr>Debezium</Ltr> می‌تواند دیسک <Ltr>PostgreSQL</Ltr> را با{' '}
        <Ltr>WAL</Ltr> پر کند. این ریسک باید در طراحی عملیاتی و هشدارها دیده شود.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        برای رونویسی از پایگاه تراکنشی، استخراج دوره‌ای ساده است اما حذف‌ها، ترتیب
        تغییرات و بار روی پایگاه منبع را از دست می‌دهد. <Ltr>CDC</Ltr> با{' '}
        <Ltr>Debezium</Ltr> تغییرات را کامل و مرتب از لاگ می‌خواند و به مسیر{' '}
        <Ltr>Kafka</Ltr> و ویوی افزودنی می‌رساند. اما مقصد این مسیر تاریخچهٔ
        قابل‌بازپخش <Ltr>tx_events</Ltr> است؛ آخرین وضعیت معتبر از همان تاریخچه
        استخراج و جدول‌های گزارش کنترل‌شده بازسازی می‌شوند. در درس بعد، سؤال
        مدیران را می‌بینیم: چه تضمینی داریم که در این مسیر داده گم نشود یا دو بار
        نیاید؟
      </p>
    </>
  )
}
