import { Clickhouse2KafkaEngineExplainer } from '../../components/simulators/Clickhouse2KafkaEngineExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const kafkaTable = `CREATE TABLE analytics.tx_kafka
(
    event_id    String,
    tx_id       UInt64,
    revision    UInt64,
    tx_time     DateTime('Asia/Tehran'),
    branch      LowCardinality(String),
    channel     LowCardinality(String),
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2),
    customer_id UInt64,
    status      LowCardinality(String),
    source      LowCardinality(String)
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'kafka-1:9092,kafka-2:9092',
    kafka_topic_list = 'tx-events',
    kafka_group_name = 'clickhouse-tx',
    kafka_format = 'JSONEachRow',
    kafka_num_consumers = 2,
    kafka_max_block_size = 65536,
    kafka_handle_error_mode = 'stream'`

const destinationAndMv = `-- تاریخچهٔ append-only: همهٔ رویدادهای وضعیت را نگه می‌دارد، حتی تکراری‌ها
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
ORDER BY (tx_id, revision)

CREATE MATERIALIZED VIEW analytics.tx_kafka_mv
TO analytics.tx_events
AS
SELECT
    event_id,
    tx_id,
    revision,
    tx_time,
    toDate(tx_time) AS tx_day,
    branch,
    channel,
    tx_type,
    amount,
    customer_id,
    status,
    source
FROM analytics.tx_kafka
WHERE _error = ''`

const errorTable = `CREATE TABLE analytics.tx_kafka_errors
(
    raw       String,
    error     String,
    seen_at   DateTime DEFAULT now()
)
ENGINE = MergeTree
ORDER BY seen_at

CREATE MATERIALIZED VIEW analytics.tx_kafka_errors_mv
TO analytics.tx_kafka_errors
AS
SELECT
    _raw_message AS raw,
    _error       AS error
FROM analytics.tx_kafka
WHERE _error != ''`

const consumersQuery = `SELECT
    table,
    consumer_id,
    num_messages_read,
    last_poll_time,
    is_currently_used,
    exceptions.text AS last_error
FROM system.kafka_consumers`

export function Clickhouse2KafkaEngineContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        موتور <Ltr>Kafka</Ltr> در <Ltr>ClickHouse</Ltr> یک جدول است که ظاهرش مثل جدول
        است اما داده را نگه نمی‌دارد. این جدول یک مصرف‌کننده از یک تاپیک است. وقتی
        از آن <Ltr>SELECT</Ltr> می‌زنید، <Ltr>ClickHouse</Ltr> از <Ltr>Kafka</Ltr>{' '}
        می‌خواند و هر بار که یک بلوک خوانده می‌شود، آن بلوک از سمت{' '}
        <Ltr>Kafka</Ltr> مصرف می‌شود. این رفتار کلید درک همه‌چیز است: جدول{' '}
        <Ltr>Kafka</Ltr> یک صف جاری است، نه یک انبار.
      </p>

      <p>
        نمودار تعاملی زیر اول نشان می‌دهد چرا <Ltr>SELECT</Ltr> مستقیم از جدول{' '}
        <Ltr>Kafka</Ltr> داده را از دسترس بقیه خارج می‌کند و بعد زنجیرهٔ درست، گروه
        مصرف‌کنندهٔ مشترک، پیام خراب و اندازهٔ بلوک را دنبال می‌کند.
      </p>

      <Clickhouse2KafkaEngineExplainer />

      <p>
        در گام ۲ نمودار، یک <Ltr>SELECT ... LIMIT 3</Ltr> سه پیام را خواند و offset را
        جلو برد؛ همان سه پیام دیگر برای مصرف‌کنندهٔ بعدی نیستند. گام ۴ نشان می‌دهد
        دو نمونهٔ <Ltr>ClickHouse</Ltr> با یک نام گروه چطور پارتیشن‌ها را بین خود
        تقسیم می‌کنند، و گام ۵ می‌بیند که یک پیام خراب چطور مصرف‌کننده را روی همان
        offset قفل می‌کند. در گام ۳ هم توجه کنید مقصد، تاریخچهٔ append-only است؛ ویو
        تکرار را حذف نمی‌کند.
      </p>

      <h2>چرا SELECT مستقیم از جدول Kafka اشتباه است؟</h2>

      <p>
        جدول <Ltr>Kafka</Ltr> هیچ ردیفی را در خود نگه نمی‌دارد که بعداً بشود از آن
        خواند؛ هر <Ltr>SELECT</Ltr> به معنی «از تاپیک بخوان و offset گروه مصرف‌کننده
        را جلو ببر» است. نتیجه این است که کوئری شما داده را از تاپیک برمی‌دارد و
        کسی که بعداً بیاید دیگر آن را نمی‌بیند. حتی برای دیدن یک نمونه داده هم بهتر
        است به‌جای کوئری از جدول <Ltr>Kafka</Ltr>، یک تاپیک آزمایشی یا ابزار{' '}
        <Ltr>Kafka</Ltr> جدا داشته باشید. عادت درست این است که جدول{' '}
        <Ltr>Kafka</Ltr> فقط یک سر راه باشد، نه مقصد کوئری.
      </p>

      <h2>زنجیرهٔ درست: Kafka table، ویو، جدول مقصد</h2>

      <p>
        الگوی درست، زنجیرهٔ سه‌تایی است: جدول <Ltr>Kafka</Ltr> به عنوان منبع، یک{' '}
        <Ltr>Materialized View</Ltr> روی آن، و یک جدول <Ltr>MergeTree</Ltr> به عنوان
        مقصد. ویو هر بلوک خوانده‌شده از <Ltr>Kafka</Ltr> را می‌گیرد و در جدول مقصد
        می‌نویسد. مقصد را در اینجا تاریخچهٔ append-only رویداد وضعیت{' '}
        <Ltr>analytics.tx_events</Ltr> می‌گیریم تا همهٔ رویدادها برای بازپخش و
        حسابرسی بمانند؛ ویو فقط اضافه می‌کند و تکرار بین بلوک‌ها یا اصلاح گذشته را
        حذف نمی‌کند. کارکردن با این زنجیره همان الگوی ویو روی درج است؛ فقط این بار
        جدول مبدأ یک مصرف‌کنندهٔ <Ltr>Kafka</Ltr> است.
      </p>

      <CodeBlock
        code={kafkaTable}
        language="sql"
        filename="تعریف جدول Kafka برای تاپیک tx-events"
      />

      <CodeBlock
        code={destinationAndMv}
        language="sql"
        filename="جدول مقصد MergeTree و ویو اتصال"
      />

      <Callout variant="warning" title="جدول Kafka بدون ویو و جدول مقصد">
        <p>
          اگر جدول <Ltr>Kafka</Ltr> بسازید و ویو را فراموش کنید، چیزی در جدول مقصد
          نوشته نمی‌شود و تا وقتی کوئری‌ای از جدول <Ltr>Kafka</Ltr> نخواند،
          مصرف‌کننده کار نمی‌کند. همیشه هر سه ضلع زنجیره را با هم بسازید و بلافاصله
          با یک پیام آزمایشی کل مسیر را بررسی کنید. مقصد این زنجیره در اینجا یک
          تاریخچهٔ append-only است؛ ویو هر بلوک خوانده‌شده را فقط اضافه می‌کند و
          تکرار یا اصلاح را حذف نمی‌کند. کندی یا خطای ویو و جدول مقصد هم می‌تواند
          مسیر درج/مصرف را کند یا متوقف کند، چون ویو بخشی از همین مسیر است.
        </p>
      </Callout>

      <h2>پارامترهایی که باید آگاهانه انتخاب شوند</h2>

      <p>
        نام تاپیک (<Ltr>kafka_topic_list</Ltr>) و آدرس بروکرها{' '}
        (<Ltr>kafka_broker_list</Ltr>) مشخص‌اند. گروه مصرف‌کننده{' '}
        (<Ltr>kafka_group_name</Ltr>) تعیین می‌کند که چند نمونه از{' '}
        <Ltr>ClickHouse</Ltr> بتوانند موازی از یک تاپیک بخوانند و بار بین آن‌ها
        تقسیم شود. برای بانک آرین که دو نمونه <Ltr>ClickHouse</Ltr> داشت، گروه
        مشترک باعث شد هر دو موازی بخوانند و هر کدام بخشی از پیام‌ها را بردارد.
      </p>

      <p>
        <strong>گروه مصرف‌کننده، مرز مالکیت داده است:</strong> همهٔ نمونه‌هایی که یک
        نام گروه دارند، با هم یک مصرف‌کننده‌اند و هر پیام فقط به یکی از آن‌ها
        می‌رسد؛ اما یک مصرف‌کننده می‌تواند چند پارتیشن را بخواند. پس برابری تعداد
        مصرف‌کننده‌ها و پارتیشن‌ها قانون نیست: با ۶ پارتیشن و ۴ مصرف‌کننده لزوماً دو
        پارتیشن بیکار نمی‌مانند؛ هر چهار مصرف‌کننده می‌توانند فعال باشند و دو
        مصرف‌کننده دو پارتیشن بگیرند. اگر تعداد مصرف‌کننده‌ها از پارتیشن‌ها بیشتر
        شود، مصرف‌کننده‌های اضافه بیکار می‌مانند و lag به ظرفیت، توزیع بار و وضعیت
        مصرف‌کننده‌ها بستگی دارد، نه فقط به تعداد آن‌ها. اگر دو سیستم مستقل با دو نام
        گروه متفاوت به یک تاپیک وصل شوند، هر کدام یک نسخهٔ کامل از پیام‌ها را
        می‌گیرند؛ پس یک نام گروه برای هر مسیر مستقل بگذارید و مراقب باشید اشتباهی
        دو گروه برای یک مسیر نسازید.
      </p>

      <p>
        فرمت داده هم مهم است، مثلاً <Ltr>JSONEachRow</Ltr>، <Ltr>JSONAsString</Ltr>{' '}
        یا <Ltr>Protobuf</Ltr>، و باید با فرمتی که تولیدکننده می‌فرستد بخواند. اگر
        تولیدکننده JSON می‌فرستد و جدول <Ltr>Protobuf</Ltr> انتظار دارد، همهٔ پیام‌ها
        خراب تلقی می‌شوند. <Ltr>kafka_num_consumers</Ltr> تعداد مصرف‌کننده‌های همان
        نمونه را تعیین می‌کند و <Ltr>kafka_max_block_size</Ltr> اندازهٔ بلوکی است که
        در هر بار خواندن به ویو و جدول مقصد می‌رسد.
      </p>

      <h2>رفتار خطا در دادهٔ بد</h2>

      <p>
        مسئلهٔ مهم، رفتار خطا در دادهٔ بد است. اگر یک پیام در تاپیک فرمت نادرست
        داشته باشد، با تنظیم پیش‌فرض مصرف‌کننده استثنا می‌دهد و روی همان پیام گیر
        می‌کند و کل خط لولهٔ آن پارتیشن می‌ایستد. <Ltr>ClickHouse</Ltr> گزینه‌هایی
        دارد برای رد کردن خطا یا نوشتن پیام خراب در جدول خطا به جای توقف.
      </p>

      <p>
        گزینهٔ <Ltr>kafka_handle_error_mode</Ltr> با مقدار{' '}
        <Ltr>stream</Ltr> پیام خراب را به‌صورت ردیفی با ستون‌های مجازی{' '}
        <Ltr>_raw_message</Ltr> و <Ltr>_error</Ltr> در اختیار ویوها می‌گذارد. یک
        ویو دوم همان ردیف‌ها را در جدول خطا می‌نویسد و ویو اصلی با شرط{' '}
        <Ltr>_error = ''</Ltr> فقط پیام‌های سالم را به مقصد می‌فرستد. گزینهٔ{' '}
        <Ltr>kafka_skip_broken_messages</Ltr> هم پیام خراب را بی‌صدا رد می‌کند که
        در سیستم مالی پذیرفتنی نیست. در محیط تولید باید پیام خراب نگه داشته و جدول
        خطا پایش شود؛ در سناریوی بانک آرین، تیم داده هر پیام ردشده را با متن خام و
        علت خطا نگه می‌داشت و در گزارش مغایرت بررسی می‌کرد. نام و وجود گزینه‌های
        خطا به نسخه وابسته است؛ پیش از اتکا در نسخهٔ خود بررسی کنید.
      </p>

      <CodeBlock
        code={errorTable}
        language="sql"
        filename="جدول خطا و ویوی مسیر پیام‌های خراب"
      />

      <Callout variant="info" title="شکل دیگر مهار خطا: dead letter queue">
        <p>
          در برخی نسخه‌های <Ltr>ClickHouse</Ltr> مقدار{' '}
          <Ltr>dead_letter_queue</Ltr> برای <Ltr>kafka_handle_error_mode</Ltr> وجود
          دارد و جدول سیستمی <Ltr>system.dead_letter_queue</Ltr> پیام‌های خراب را
          نگه می‌دارد. این قابلیت در همهٔ نسخه‌ها یکسان نیست؛ در نسخهٔ خود بررسی
          کنید و اگر موجود نبود، مسیر جدول خطا با <Ltr>stream</Ltr> را نگه دارید.
          هر دو مسیر یک هدف دارند: جریان متوقف نشود و پیام خراب برای بررسی باقی
          بماند.
        </p>
      </Callout>

      <h2>اندازهٔ بلوک و دام Too many parts از سمت Kafka</h2>

      <p>
        درج از <Ltr>Kafka</Ltr> همچنان به بخش‌های جدول مقصد تبدیل می‌شود و مسئلهٔ
        اندازهٔ دسته سر جای خود باقی است. پارامتر <Ltr>kafka_max_block_size</Ltr>{' '}
        تعیین می‌کند که هر بار چند پیام در یک بلوک خوانده و به ویو داده شود. اگر این
        عدد کوچک باشد، دوباره به همان دام <Ltr>Too many parts</Ltr> می‌افتید، این بار
        از سمت <Ltr>Kafka</Ltr>. از طرف دیگر عدد خیلی بزرگ هم حافظهٔ مصرف‌کننده و
        اندازهٔ بلوک درج را بالا می‌برد؛ باید با نرخ ورودی و ظرفیت <Ltr>merge</Ltr>{' '}
        هم‌خوان باشد.
      </p>

      <p>
        تعداد مصرف‌کننده‌ها هم روی تعداد بخش‌ها اثر دارد: دو نمونهٔ موازی یا چند
        مصرف‌کننده روی یک نمونه، هر کدام درج‌های جدا و بخش‌های جدا می‌سازند. موازی
        بودن خوب است تا جایی که بخش‌ها هنوز درشت بمانند و <Ltr>merge</Ltr> از آن‌ها
        عقب نماند.
      </p>

      <h2>پایش مصرف‌کننده</h2>

      <p>
        جدول سیستمی <Ltr>system.kafka_consumers</Ltr> وضعیت هر مصرف‌کننده و وظیفه‌های
        آن را نشان می‌دهد: تعداد پیام‌های خوانده‌شده، آخرین زمان poll، این‌که
        مصرف‌کننده الان فعال است یا نه، و آخرین استثنایی که دیده. همین جدول اولین
        جایی است که بعد از هر تغییر در تنظیمات یا دیدن رشد lag باید سراغش بروید.
        در درس ۵-۵ پایش کامل خط لوله و معنای lag را می‌بینیم.
      </p>

      <CodeBlock
        code={consumersQuery}
        language="sql"
        filename="وضعیت مصرف‌کننده‌های Kafka در ClickHouse"
      />

      <DeepDive title="offset، at-least-once و آنچه در جدول Kafka دیده نمی‌شود">
        <DeepDiveSection title="offset کجا ذخیره می‌شود؟">
          <p>
            <Ltr>ClickHouse</Ltr> پس از خواندن هر بلوک و نوشتن آن در جدول مقصد،
            offset مصرف‌کننده را در <Ltr>Kafka</Ltr> ثبت می‌کند. اگر بین نوشتن بخش در
            جدول مقصد و ثبت offset خطا یا راه‌اندازی مجدد رخ دهد، همان بلوک دوباره
            خوانده و دوباره نوشته می‌شود. به همین دلیل مسیر <Ltr>Kafka</Ltr> به{' '}
            <Ltr>ClickHouse</Ltr> تضمین «حداقل یک بار» می‌دهد، نه «دقیقاً یک بار»؛
            پس بلوک تکراری دوباره به تاریخچه اضافه می‌شود. تحمل این تکرار با مدل
            تاریخچه + آخرین وضعیت معتبر هر <Ltr>tx_id</Ltr> بر اساس{' '}
            <Ltr>revision</Ltr> و بازسازی کنترل‌شده انجام می‌شود که در درس ۵-۵
            می‌بینیم.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="جدول Kafka چه چیزهایی را ذخیره نمی‌کند؟">
          <p>
            جدول <Ltr>Kafka</Ltr> نه دادهٔ تاریخی دارد و نه <Ltr>part</Ltr> روی دیسک
            می‌سازد؛ فقط وضعیت مصرف‌کننده و تنظیمات را دارد. به همین دلیل{' '}
            <Ltr>SELECT count() FROM tx_kafka</Ltr> عددی از «حجم جدول» نمی‌دهد، بلکه
            در واقع یک مصرف از تاپیک است. اگر به تاریخچه نیاز دارید، آن را در جدول
            مقصد <Ltr>MergeTree</Ltr> نگه دارید و از همان کوئری بزنید.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="توقف امن مصرف‌کننده">
          <p>
            اگر بخواهید موقتاً مصرف را متوقف کنید، جدول <Ltr>Kafka</Ltr> را drop
            نکنید؛ چون ویو و تنظیمات مسیر از بین می‌رود و راه‌اندازی دوباره ممکن
            است به بازخوانی پیام‌ها منجر شود. کافی است ویو را جدا کنید یا جدول را
            موقتاً با <Ltr>DETACH TABLE</Ltr> کنار بگذارید و برای تغییر تنظیمات با{' '}
            <Ltr>ATTACH TABLE</Ltr> و تعریف تازه برگردانید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>استفاده از جدول Kafka به عنوان انبار داده:</strong> این جدول یک
        مصرف‌کننده است و با هر خواندن جلو می‌رود. دادهٔ ماندگار باید در جدول مقصد{' '}
        <Ltr>MergeTree</Ltr> باشد.
      </p>

      <p>
        <strong>ساخت جدول Kafka بدون ویو:</strong> داده در تاپیک می‌ماند و هیچ چیز
        وارد جدول مقصد نمی‌شود؛ چون مصرف‌کننده تا وقتی کسی از جدول نخواند، بلوکی
        نمی‌گیرد. همیشه زنجیرهٔ کامل را بسازید.
      </p>

      <p>
        <strong>گروه مصرف‌کنندهٔ تکراری برای یک مسیر:</strong> اگر به‌جای یک نام گروه
        مشترک، برای هر نمونه نام جدا بگذارید یا مسیر دوم بسازید، هر گروه کل تاپیک را
        می‌خواند و داده در جدول مقصد دو بار می‌نشیند.
      </p>

      <p>
        <strong>رد کردن بی‌صدای پیام خراب:</strong> با{' '}
        <Ltr>kafka_skip_broken_messages</Ltr> خطا رد می‌شود و کسی نمی‌فهمد. در
        سیستم مالی، پیام بد باید در جدول خطا دیده شود و گزارش مغایرت بگیرد.
      </p>

      <p>
        <strong>انتظار حذف تکرار از ویو یا جدول Kafka:</strong> ویو فقط بلوک تازه را
        به تاریخچه اضافه می‌کند؛ اگر بلوک یا پیام بازپخش شود، ردیف تکراری وارد
        تاریخچه می‌شود. این تکرار با کلید <Ltr>tx_id</Ltr> و <Ltr>revision</Ltr> و
        مدل آخرین‌وضعیت تحمل می‌شود، نه با حذف آن در ویو.
      </p>

      <p>
        <strong>یکی دانستن برابری تعداد مصرف‌کننده و پارتیشن:</strong> یک مصرف‌کننده
        می‌تواند چند پارتیشن بخواند؛ با ۶ پارتیشن و ۴ مصرف‌کننده لزوماً دو پارتیشن
        بیکار نمی‌مانند. lag را با اندازه‌گیری ظرفیت، توزیع و وضعیت مصرف‌کننده‌ها
        بسنجید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        موتور <Ltr>Kafka</Ltr> در <Ltr>ClickHouse</Ltr> یک جدول مصرف‌کننده است، نه یک
        صف ذخیره‌ساز. <Ltr>SELECT</Ltr> مستقیم از آن داده را مصرف می‌کند، پس الگوی
        درست همیشه زنجیرهٔ جدول <Ltr>Kafka</Ltr>، <Ltr>Materialized View</Ltr> و
        جدول <Ltr>MergeTree</Ltr> است؛ در اینجا مقصد یک تاریخچهٔ append-only است که
        تکرار را تحمل می‌کند و آخرین‌وضعیت از آن ساخته می‌شود. پارامترهای گروه
        مصرف‌کننده، فرمت، رفتار خطا، نسخه و اندازهٔ بلوک باید آگاهانه انتخاب و پایش
        شوند. در درس بعد می‌بینیم چگونه تغییرات یک پایگاه تراکنشی{' '}
        <Ltr>PostgreSQL</Ltr> با <Ltr>CDC</Ltr> به همین زنجیره می‌رسد.
      </p>
    </>
  )
}
