import { Clickhouse2PipelineExplainer } from '../../components/simulators/Clickhouse2PipelineExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const kafkaQueue = `CREATE TABLE analytics.tx_queue
(
    tx_id       UInt64,
    tx_time     DateTime,
    branch      LowCardinality(String),
    channel     LowCardinality(String),
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2),
    national_id String,
    status      LowCardinality(String),
    version     UInt64
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'kafka-1:9092',
    kafka_topic_list  = 'tx_events',
    kafka_group_name  = 'clickhouse-tx',
    kafka_format      = 'JSONEachRow',
    kafka_num_consumers = 3`

const dedupLayer = `CREATE TABLE analytics.tx_dedup
(
    tx_id       UInt64,
    tx_time     DateTime,
    tx_day      Date DEFAULT toDate(tx_time),
    branch      LowCardinality(String),
    channel     LowCardinality(String),
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2),
    national_id String DEFAULT '',
    status      LowCardinality(String),
    version     UInt64
)
ENGINE = ReplacingMergeTree(version)
PARTITION BY toYYYYMM(tx_day)
ORDER BY tx_id

-- بلوک خام از Kafka اول به لایهٔ حذف تکرار می‌رود
CREATE MATERIALIZED VIEW analytics.mv_tx_dedup
TO analytics.tx_dedup AS
SELECT * FROM analytics.tx_queue

-- ویوی بعدی نسخهٔ حذف‌شده را به جدول اصلی می‌ریزد
CREATE MATERIALIZED VIEW analytics.mv_tx_main
TO analytics.tx AS
SELECT tx_id, tx_time, tx_day, branch, channel, tx_type, amount, national_id, status
FROM analytics.tx_dedup FINAL

-- و همین نسخه به جدول ثانویهٔ کد ملی می‌رود
CREATE MATERIALIZED VIEW analytics.mv_tx_national
TO analytics.tx_by_national_id AS
SELECT national_id, tx_time, tx_day, tx_id, branch, channel, tx_type, amount, status
FROM analytics.tx_dedup FINAL`

const batchLoad = `# چند فایل شبانه که هر کدام از آستانه کوچک‌ترند، اول یکی می‌شوند
cat nightly-*.ndjson > /tmp/nightly-combined.ndjson

# یک INSERT دسته‌ای، یک بخش درشت، ادغام کم
clickhouse-client --query "INSERT INTO analytics.tx FORMAT JSONEachRow" \\
  < /tmp/nightly-combined.ndjson`

export function Clickhouse2PipelineContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دادهٔ بانک آرین از چند مسیر می‌آمد. تراکنش‌های خرده‌فروشی را یک سرویس پرداخت
        به شکل رویداد به <Ltr>Kafka</Ltr> می‌فرستاد. تراکنش‌های اینترنت بانک در{' '}
        <Ltr>PostgreSQL</Ltr> نوشته می‌شدند و با <Ltr>CDC</Ltr> و{' '}
        <Ltr>Debezium</Ltr> به <Ltr>Kafka</Ltr> رونویسی می‌شدند. دادهٔ تاریخی و
        تسویهٔ پایان روز هم از فایل‌های شبانه می‌آمد. هر سه مسیر باید به یک نقطه
        برسند: جدول‌های مقصد.
      </p>

      <p>
        نمودار تعاملی زیر این مسیر را گام‌به‌گام دنبال می‌کند: از سه منبع و تاپیک
        شش‌پارتیشنی تا دو نمونهٔ <Ltr>ClickHouse</Ltr>، لایهٔ حذف تکرار و در آخر مسیر
        جداگانهٔ فایل‌های شبانه. در گام‌های ۵ و ۶ می‌بینیم یک پیام تکراری چطور از
        جمع‌های مالی حذف می‌شود.
      </p>

      <Clickhouse2PipelineExplainer />

      <h2>یک تاپیک، سه منبع</h2>

      <p>
        معماری ساده و یکدست این شد: یک تاپیک <Ltr>Kafka</Ltr> واحد برای رویدادهای
        تراکنش با فرمت <Ltr>JSON</Ltr>، که هر سه منبع در آن می‌نویسند؛ به جز فایل‌های
        تاریخی که مستقیم از فایل بارگذاری می‌شوند. «یکدست» بودن یعنی همهٔ مصرف‌کننده‌ها
        و جدول‌های مقصد فقط یک قرارداد داده را می‌شناسند، نه سه قرارداد متفاوت برای
        سه منبع.
      </p>

      <p>
        نکتهٔ طراحی در سمت کافکا: تعداد پارتیشن تاپیک باید با تعداد مصرف‌کننده‌ها
        هماهنگ باشد، وگرنه یک مصرف‌کنندهٔ بیکار دارید یا یک مصرف‌کننده که دو پارتیشن
        را با تأخیر می‌خواند. تیم بانک آرین با دو نمونهٔ <Ltr>ClickHouse</Ltr>، تاپیک
        را با شش پارتیشن تعریف کرد تا هر نمونه بتواند سه پارتیشن را موازی بخواند.
        این کار هم <Ltr>lag</Ltr> را پایین نگه داشت و هم اندازهٔ هر بلوک نوشته‌شده را
        در حد مناسب نگه داشت.
      </p>

      <CodeBlock code={kafkaQueue} language="sql" filename="جدول موتور Kafka روی تاپیک تراکنش‌ها" />

      <p>
        جدول <Ltr>tx_queue</Ltr> خودش انبار داده نیست؛ یک مصرف‌کننده با گروه مشخص{' '}
        <Ltr>clickhouse-tx</Ltr> است که هر بار بلوکی از پیام‌ها را می‌خواند. عدد{' '}
        <Ltr>kafka_num_consumers = 3</Ltr> روی هر نمونه با شش پارتیشن تاپیک جور است:
        در مجموع شش مصرف‌کننده روی شش پارتیشن. اگر تعداد پارتیشن‌ها بیشتر بود،
        مصرف‌کننده‌های بیشتر یا نمونهٔ بیشتری لازم داشتیم.
      </p>

      <h2>مسئلهٔ تکرار و لایهٔ میانی</h2>

      <p>
        تضمین مسیر «حداقل یک بار» است، پس پیام‌ها ممکن است دوباره برسند. این را در
        فصل پنجم دیدیم: نوشتن در جدول و ثبت <Ltr>offset</Ltr> در یک تراکنش مشترک
        نیستند و خطا یا راه‌اندازی مجدد می‌تواند باعث بازخوانی شود. تصمیم تیم این بود
        که جدول‌های گزارش‌دهی از دادهٔ درست تغذیه شوند و کپی‌های تکراری یک تراکنش در
        جمع مبلغ اثری نگذارند.
      </p>

      <p>
        راهش این بود که جریان خام ابتدا به یک جدول میانی با موتور{' '}
        <Ltr>ReplacingMergeTree</Ltr> با کلید شناسهٔ تراکنش و ستون نسخه برود، و بعد
        ویوی بعدی از نسخهٔ حذف‌شدهٔ آن به جدول اصلی بریزد. به این ترتیب تکرار در
        ورودی، پیش از رسیدن به تجمیع نهایی حذف می‌شود. هزینه‌اش یک لایهٔ بیشتر و کمی
        تأخیر است، اما درست بودن اعداد مالی را تضمین می‌کند.
      </p>

      <CodeBlock code={dedupLayer} language="sql" filename="از Kafka به لایهٔ حذف تکرار و سپس دو مقصد" />

      <Callout variant="warning" title="ReplacingMergeTree فوراً ردیف تکراری را حذف نمی‌کند">
        <p>
          جدول <Ltr>ReplacingMergeTree</Ltr> در زمان <Ltr>merge</Ltr> نسخه‌های تکراری
          یک کلید را کنار می‌گذارد؛ تا قبل از آن ممکن است هر دو ردیف روی دیسک باشند.
          به همین دلیل ویوی بعدی با <Ltr>FINAL</Ltr> می‌خواند تا فقط آخرین نسخهٔ هر
          تراکنش را ببیند. این کار هزینهٔ خواندن دارد و در عمل باید رفتار ویو و{' '}
          <Ltr>FINAL</Ltr> را با یک پیام تکراری در محیط تمرینی تست کنید؛ صحت اعداد
          مالی ارزش این تست را دارد.
        </p>
      </Callout>

      <p>
        چون یک بلوک روی <Ltr>Kafka</Ltr> پس از حذف تکرار به دو مقصد نوشته می‌شود، دو
        مسیر جدول اصلی و جدول ثانویه مستقل‌اند و کندی یکی روی دیگری اثر ندارد.
        توجه کنید که هر دو جدول مقصد باید از یک نقطهٔ حذف‌شده تغذیه شوند؛ اگر یکی
        مستقیم از <Ltr>Kafka</Ltr> و دیگری از جدول میانی پر شود، ممکن است عددهای دو
        گزارش با هم اختلاف پیدا کنند.
      </p>

      <h2>مسیر فایل‌های شبانه و دادهٔ تاریخی</h2>

      <p>
        دادهٔ تاریخی و فایل‌های تسویهٔ شبانه مسیرشان جداست و مستقیم با بارگذاری دسته‌ای
        به همان جدول‌ها می‌ریزند. اینجا همان گفتمان فصل پنجم است: درج دسته‌ای، بخش‌های
        درشت، ادغام کم. برای فایل‌های شبانه، تیم یک محدودیت گذاشت که فایل‌های کمتر از
        یک آستانهٔ مشخص را با هم ترکیب کنند تا یک درج چند تکهٔ کوچک نسازند.
      </p>

      <CodeBlock code={batchLoad} language="bash" filename="ترکیب فایل‌های کوچک پیش از درج دسته‌ای" />

      <p>
        اگر فایل‌های شبانه بدون ترکیب درج شوند، هر فایل یک <Ltr>part</Ltr> کوچک
        می‌سازد و صف ادغام و تعداد بخش‌ها بالا می‌رود. آستانه را با توجه به حجم فایل‌ها
        و سقف بخش‌ها انتخاب می‌کنیم؛ مثلاً ترکیب فایل‌های زیر چند مگابایت تا رسیدن به
        یک دستهٔ چند ده مگابایتی.
      </p>

      <DeepDive title="جزئیات عملیاتی خط لوله: از هماهنگی پارتیشن تا جدول خطا">
        <DeepDiveSection title="چرا شش پارتیشن و دو نمونه با سه مصرف‌کننده؟">
          <p>
            در <Ltr>Kafka</Ltr> هر پارتیشن در هر لحظه فقط به یک مصرف‌کننده در یک گروه
            داده می‌شود. اگر شش پارتیشن و دو نمونه با{' '}
            <Ltr>kafka_num_consumers = 3</Ltr> داشته باشیم، شش مصرف‌کنندهٔ هم‌اندازه
            داریم و همهٔ پارتیشن‌ها موازی خوانده می‌شوند. اگر هر نمونه دو مصرف‌کننده
            داشتیم، دو پارتیشن بی‌مصرف می‌ماندند و <Ltr>lag</Ltr> آن‌ها رشد می‌کرد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="اندازهٔ بلوک و تعداد ردیف‌ها">
          <p>
            موتور <Ltr>Kafka</Ltr> هر بار تا سقف تنظیمات بلوک، پیام جمع می‌کند و آن را
            به ویوها می‌دهد. اگر بلوک‌ها خیلی کوچک باشند، تعداد بخش‌ها بالا می‌رود؛
            اگر خیلی بزرگ باشند، تأخیر و مصرف حافظه بیشتر می‌شود. تناسب پارتیشن‌ها با
            مصرف‌کننده‌ها و نرخ ورود داده کمک می‌کند بلوک‌ها در محدودهٔ سالم بمانند.
            این تنظیمات را در محیط تمرینی با نرخ واقعی بسنجید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="جدول خطا و پیام‌های بدساختار">
          <p>
            هر خطای تبدیل <Ltr>JSON</Ltr> یا نوع داده باید جایی قابل دیدن باشد. با
            تنظیمات مربوط به جدول خطا در موتور <Ltr>Kafka</Ltr> می‌توان پیام‌های
            ردشده را در یک جدول <Ltr>MergeTree</Ltr> ریخت و روی آن هشدار فوری گذاشت؛
            در غیر این صورت پیام بدساختار فقط مصرف‌کننده را متوقف یا لاگ را شلوغ
            می‌کند. در درس پایش همین پروژه، جدول خطا یکی از دو سیگنال سطح خط لوله است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="حذف تکرار روی جدول ثانویه هم لازم است">
          <p>
            جدول نازک کد ملی هم از نسخهٔ حذف‌شده تغذیه می‌شود تا جست‌وجوی نقطه‌ای
            نتایج تکراری نشان ندهد. اگر جدول ثانویه را با <Ltr>ReplacingMergeTree</Ltr>{' '}
            با کلید <Ltr>tx_id</Ltr> نسازید و کپی تکراری واردش شود، ممکن است یک
            تراکنش دو بار در فهرست پشتیبانی دیده شود. هم‌راستایی کلید حذف تکرار با
            کلید جست‌وجو را در طراحی جدول در نظر بگیرید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>نوشتن مستقیم از Kafka به جدول‌های تجمیعی:</strong> هر بازخوانی پیام،
        جمع را دوباره اضافه می‌کند. <Ltr>SummingMergeTree</Ltr> ضدتکرار نیست؛ حذف
        تکرار باید پیش از تجمیع انجام شود.
      </p>

      <p>
        <strong>پارتیشن تاپیک بیشتر از ظرفیت مصرف‌کننده:</strong> پارتیشن‌های بی‌مصرف
        عقب می‌افتند و <Ltr>lag</Ltr> فقط روی بعضی پارتیشن‌ها رشد می‌کند. تعداد
        پارتیشن و مصرف‌کننده را با هم طراحی کنید.
      </p>

      <p>
        <strong>رها کردن فایل‌های شبانه به حال خود:</strong> درج تعداد زیادی فایل
        کوچک، صف ادغام را اشغال می‌کند و به <Ltr>Too many parts</Ltr> می‌رسد. ترکیب
        فایل‌ها قبل از درج بخشی از خط لوله است، نه یک بهینه‌سازی اختیاری.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        خط لولهٔ بانک آرین سه منبع را به یک تاپیک <Ltr>JSON</Ltr> می‌رساند، با موتور
        <Ltr>Kafka</Ltr> و مصرف‌کننده‌های هماهنگ با پارتیشن‌ها می‌خواند، در یک جدول
        میانی <Ltr>ReplacingMergeTree</Ltr> تکرار را پیش از تجمیع حذف می‌کند و دو
        جدول اصلی و ثانویه را از نسخهٔ حذف‌شده تغذیه می‌کند. فایل‌های شبانه هم جدا و
        دسته‌ای و پس از ترکیب فایل‌های کوچک وارد می‌شوند. حالا نوبت جدول‌های تجمیعی
        است که از دل پرسش‌های تحلیلی ساخته می‌شوند.
      </p>
    </>
  )
}
