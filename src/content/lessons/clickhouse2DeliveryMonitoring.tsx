import { Clickhouse2DeliveryMonitoringExplainer } from '../../components/simulators/Clickhouse2DeliveryMonitoringExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const lagCommand = `# عقب‌ماندگی هر پارتیشن در گروه مصرف‌کننده
kafka-consumer-groups.sh \\
  --bootstrap-server kafka-1:9092 \\
  --describe \\
  --group clickhouse-tx`

const consumersQuery = `SELECT
    table,
    consumer_id,
    assignments.topic        AS topics,
    assignments.partition_id AS partitions,
    assignments.current_offset AS offsets,
    num_messages_read,
    last_poll_time,
    exceptions.text          AS last_error
FROM system.kafka_consumers`

const reconcileQueries = `-- در PostgreSQL: جمع مبلغ روز کاری قبل
SELECT count(*) AS cnt, sum(amount) AS total
FROM analytics.tx
WHERE created_at >= '2026-12-29 00:00:00'
  AND created_at <  '2026-12-30 00:00:00'
  AND status <> 'reversed'

-- در ClickHouse: همان بازه روی جدول نسخه‌پذیر
SELECT count() AS cnt, sum(amount) AS total
FROM analytics.tx FINAL
WHERE created_at >= '2026-12-29 00:00:00'
  AND created_at <  '2026-12-30 00:00:00'
  AND status <> 'reversed'
  AND is_deleted = 0`

const dedupTarget = `CREATE TABLE analytics.tx
(
    tx_id      UInt64,
    branch     UInt8,
    tx_type    LowCardinality(String),
    amount     Decimal(18, 2),
    status     LowCardinality(String),
    version    UInt64,
    is_deleted UInt8,
    created_at DateTime
)
ENGINE = ReplacingMergeTree(version, is_deleted)
ORDER BY (tx_id, branch, created_at)`

const replaySafeReport = `SELECT
    count()          AS tx_count,
    sum(amount)      AS total
FROM analytics.tx FINAL
WHERE created_at >= today() - 1
  AND created_at <  today()`

export function Clickhouse2DeliveryMonitoringContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        سؤال سخت مدیران بانک این بود: «چه تضمینی دارید که هیچ تراکنشی گم نمی‌شود؟»
        پاسخ صادقانه این است که <Ltr>ClickHouse</Ltr> و <Ltr>Kafka</Ltr> در این مسیر
        تضمین «دقیقاً یک بار» نمی‌دهند؛ تضمینی که عملاً به دست می‌آید «حداقل یک بار»
        است: هر پیام حتماً نوشته می‌شود، اما ممکن است در اثر خطا یا راه‌اندازی مجدد
        و بازخوانی پیش از ثبت offset، پیام دوباره هم نوشته شود. معماری خوب با این
        واقعیت کنار می‌آید، نه اینکه انکارش کند.
      </p>

      <p>
        نمودار تعاملی زیر پنج تراکنش یک روز کاری را دنبال می‌کند: نوشتن موفق، خطا
        پیش از ثبت offset، بازخوانی تکراری، تحمل تکرار در جدول مقصد و در آخر شغل
        شبانهٔ تطبیق با <Ltr>PostgreSQL</Ltr>.
      </p>

      <Clickhouse2DeliveryMonitoringExplainer />

      <p>
        در گام ۴ نمودار، با اینکه <Ltr>lag</Ltr> صفر است، جدول هفت ردیف دارد و جمع
        خام ۵۶۰ شده؛ گام ۵ هم نشان می‌دهد چرا <Ltr>SummingMergeTree</Ltr> این تکرار
        را بدتر می‌کند. گام‌های ۶ و ۹ نشان می‌دهند کلید منطقی و تطبیق شبانه چطور
        مسئله را مهار می‌کنند.
      </p>

      <h2>چرا دقیقاً یک بار نه؟</h2>

      <p>
        مسیر <Ltr>Kafka → جدول Kafka → Materialized View → MergeTree</Ltr> دو مرحلهٔ
        جدا دارد: نوشتن داده در جدول مقصد، و ثبت offset مصرف‌کننده در{' '}
        <Ltr>Kafka</Ltr>. این دو در یک تراکنش مشترک نیستند. اگر مصرف‌کننده داده را
        بنویسد و پیش از ثبت offset از کار بیفتد، پس از راه‌اندازی مجدد از همان
        offset قبلی می‌خواند و همان بلوک را دوباره می‌نویسد. همین اتفاق ممکن است در
        جابه‌جایی پارتیشن بین مصرف‌کننده‌ها یا خطای موقت شبکه هم رخ دهد.
      </p>

      <p>
        پس تضمین عملی «حداقل یک بار» است: هیچ پیامی گم نمی‌شود، به شرطی که جدول خطا
        و پایش را جدی بگیرید، اما ممکن است یک پیام بیش از یک بار در جدول مقصد
        بنشیند. سمت <Ltr>Kafka</Ltr> هم با تنظیمات تولیدکننده و تراکنش‌ها می‌توان
        بخشی از تکرارها را کم کرد، اما تضمین سرتاسری تا جدول مقصد به‌طور پیش‌فرض
        وجود ندارد.
      </p>

      <h2>راه اول: طراحی جدول مقصد برای تحمل تکرار</h2>

      <p>
        در سمت طراحی، جدول مقصد را طوری بسازید که تکراری بودن قابل تحمل باشد. راه
        اصلی این است که هر رکورد یک کلید منطقی یکتا (مثلاً <Ltr>tx_id</Ltr>) و یک
        نسخه داشته باشد و جدول مقصد <Ltr>ReplacingMergeTree</Ltr> باشد. اگر یک پیام
        دو بار نوشته شود، دو ردیف با همان کلید و همان نسخه داریم که در{' '}
        <Ltr>merge</Ltr> روی هم می‌افتند و یکی می‌ماند. تا قبل از merge هم کوئری
        گزارش با <Ltr>FINAL</Ltr> یا <Ltr>argMax</Ltr> آخرین نسخهٔ هر کلید را
        می‌بیند و تکراری را نمی‌شمارد.
      </p>

      <CodeBlock
        code={dedupTarget}
        language="sql"
        filename="جدول مقصد با کلید منطقی و نسخه"
      />

      <Callout variant="danger" title="SummingMergeTree ضدتکرار نیست">
        <p>
          یک تصور غلط رایج این است که جدول تجمیعی <Ltr>SummingMergeTree</Ltr> جمع
          تکراری را تحمل می‌کند. در واقع اگر یک بلوک دوباره از <Ltr>Kafka</Ltr>{' '}
          خوانده شود، ویو دوباره تجمیع را می‌سازد و <Ltr>SummingMergeTree</Ltr> آن
          را به جمع قبلی اضافه می‌کند؛ یعنی تکرار باعث دوباره‌شماری می‌شود. برای
          جلوگیری از آن باید پیش از تجمیع، رکورد تکراری را با کلید یکتا حذف کنید
          یا گزارش را از جدول نسخه‌پذیر با <Ltr>FINAL</Ltr> بگیرید.
        </p>
      </Callout>

      <p>
        اگر جدول تجمیعی لازم دارید، دو الگوی امن وجود دارد: یا دادهٔ خام را ابتدا
        در جدول <Ltr>ReplacingMergeTree</Ltr> با کلید <Ltr>tx_id</Ltr> نگه دارید و
        از آنجا با <Ltr>FINAL</Ltr> تجمیع کنید، یا نسخهٔ تجمیعی را با{' '}
        <Ltr>AggregatingMergeTree</Ltr> و حالت‌های یکتاشمار بسازید که به‌طور طبیعی
        تکرار کلید را بی‌اثر می‌کند. در هر دو حالت، گزارش باید طوری نوشته شود که
        به وجود ردیف تکراری حساس نباشد.
      </p>

      <h2>راه دوم: کوئری‌ای که به تکرار حساس نیست</h2>

      <p>
        همیشه فرض کنید دادهٔ تکراری ممکن است وجود داشته باشد. کوئری گزارش را با{' '}
        <Ltr>FINAL</Ltr> یا <Ltr>argMax</Ltr> روی کلید یکتا بنویسید و از شمارش ساده
        ردیف‌های خام بدون حذف تکراری پرهیز کنید. اگر گزارش را از جدول تجمیعی
        می‌خوانید، مطمئن شوید تجمیع از منبعی تغذیه می‌شود که تکرار در آن بی‌اثر شده
        است.
      </p>

      <CodeBlock
        code={replaySafeReport}
        language="sql"
        filename="گزارش مقاوم در برابر تکرار"
      />

      <p>
        نکتهٔ مهم این است که <Ltr>FINAL</Ltr> هزینهٔ خواندن دارد و روی جدول‌های
        بزرگ باید با احتیاط استفاده شود. الگوی رایج این است که دادهٔ خام نسخه‌پذیر
        را در یک جدول نگه دارید، یک ویو یا شغل دوره‌ای آن را به جدول گزارش کوچک و
        تمیز تبدیل کند، و داشبورد از جدول کوچک بخواند. هزینهٔ <Ltr>FINAL</Ltr> در
        مسیر تجمیع پرداخت می‌شود، نه در هر بار باز کردن داشبورد.
      </p>

      <h2>پایش خط لوله در سه بخش</h2>

      <p>
        پایش این خط لوله سه بخش دارد. در سمت <Ltr>Kafka</Ltr>، عقب‌ماندگی مصرف‌کننده
        (<Ltr>lag</Ltr>) یعنی فاصلهٔ آخرین offset ثبت‌شده تا انتهای تاپیک. اگر{' '}
        <Ltr>lag</Ltr> به طور پیوسته رشد کند، خط لوله عقب افتاده است و باید اندازهٔ
        دسته، تعداد مصرف‌کنندگان، یا ظرفیت سرور بررسی شود. ابزار خط فرمان{' '}
        <Ltr>Kafka</Ltr> یا پایشگرهای خوشه این عدد را برای هر پارتیشن نشان می‌دهند.
      </p>

      <CodeBlock
        code={lagCommand}
        language="bash"
        filename="دیدن lag گروه مصرف‌کننده"
      />

      <p>
        در سمت <Ltr>ClickHouse</Ltr>، جدول سیستمی{' '}
        <Ltr>system.kafka_consumers</Ltr> وضعیت هر مصرف‌کننده و وظیفه‌های آن را نشان
        می‌دهد و جدول‌های خطای درج پیام‌های ردشده را. اگر از{' '}
        <Ltr>kafka_handle_error_mode = 'stream'</Ltr> استفاده می‌کنید، جدول خطای
        خودتان را پایش کنید؛ اگر از <Ltr>dead_letter_queue</Ltr> استفاده می‌کنید،
        جدول سیستمی <Ltr>system.dead_letter_queue</Ltr> را. بی‌صدا رد شدن پیام در
        یک سیستم مالی قابل قبول نیست.
      </p>

      <CodeBlock
        code={consumersQuery}
        language="sql"
        filename="وضعیت مصرف‌کننده‌های Kafka در ClickHouse"
      />

      <p>
        در سمت جدول مقصد، مقایسهٔ تعداد ردیف یا جمع مبلغ با منبع در بازه‌های زمانی
        مشخص، تنها سنجه‌ای است که واقعاً اطمینان می‌دهد. نه <Ltr>lag</Ltr> و نه
        «مصرف‌کننده فعال است» نمی‌گویند داده درست است؛ فقط تطبیق با منبع این را
        می‌گوید.
      </p>

      <h2>شغل شبانهٔ تطبیق بانک آرین</h2>

      <p>
        تیم بانک آرین یک شغل شبانه گذاشت که هر روز مجموع مبلغ تراکنش‌های ثبت‌شده در{' '}
        <Ltr>PostgreSQL</Ltr> و مجموع مبلغ در جدول <Ltr>ClickHouse</Ltr> را برای
        روز کاری قبل تطبیق می‌داد. تفاوت صفر یعنی خط لوله سالم است؛ تفاوت غیرصفر یعنی
        باید جدول خطا و <Ltr>lag</Ltr> بررسی شود. این سنجهٔ ساده، بیشتر از هر داشبورد
        سرعت و تأخیر، اعتماد مدیران را جلب کرد.
      </p>

      <CodeBlock
        code={reconcileQueries}
        language="sql"
        filename="کوئری‌های تطبیق شبانه"
      />

      <p>
        شرط‌های فیلتر دو طرف باید دقیقاً یکی باشند: بازهٔ زمانی، وضعیت تراکنش، و
        منطق حذف. اگر در <Ltr>PostgreSQL</Ltr> تراکنش معکوس‌شده را کنار می‌گذارید،
        در <Ltr>ClickHouse</Ltr> هم باید همان شرط را اعمال کنید. تفاوت عددی که از
        اختلاف تعریف گزارش می‌آید، بدترین نوع هشدار است چون اعتماد تیم را به سنجه
        از بین می‌برد.
      </p>

      <Callout variant="tip" title="تفاوت غیرصفر، دستور کار می‌سازد">
        <p>
          وقتی تطبیق عددی غیرصفر داد، ترتیب بررسی روشن است: اول جدول خطا را ببینید
          که پیام خراب یا ردشده وجود دارد یا نه، بعد <Ltr>lag</Ltr> و وضعیت
          مصرف‌کننده، و در آخر کوئری‌های گزارش را از نظر تکراری‌شماری و فیلتر حذف
          بازبینی کنید. همین ترتیب، عیب‌یابی را از حدس به فرایند تبدیل می‌کند.
        </p>
      </Callout>

      <DeepDive title="offset، deduplication و مرزهای تضمین تحویل">
        <DeepDiveSection title="ثبت offset پس از نوشتن">
          <p>
            <Ltr>ClickHouse</Ltr> offset را بعد از نوشتن بلوک در جدول مقصد ثبت
            می‌کند. همین ترتیب است که تضمین «حداقل یک بار» را می‌سازد: اگر بین نوشتن
            و ثبت offset خطا رخ دهد، بلوک دوباره خوانده می‌شود، پس هیچ پیامی گم
            نمی‌شود؛ اما ممکن است دوباره نوشته شود. اگر offset قبل از نوشتن ثبت
            می‌شد، پیام گم می‌شد که بدتر است.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="insert_deduplicate چه می‌کند و چه نمی‌کند؟">
          <p>
            در جدول‌های <Ltr>ReplicatedMergeTree</Ltr>، <Ltr>ClickHouse</Ltr> می‌تواند
            بلوک‌های درج کاملاً یکسان را با هش بلوک تشخیص دهد و دوباره ننویسد
            (<Ltr>insert_deduplicate</Ltr>). این کمک می‌کند وقتی همان بلوک درج دقیقاً
            دوباره فرستاده شود، اما جایگزین کلید منطقی نیست: اگر بازخوانی{' '}
            <Ltr>Kafka</Ltr> بلوک را با ترکیب یا مرز متفاوتی بسازد یا جدول مقصد
            replicated نباشد، این مکانیزم جلوی تکرار را نمی‌گیرد. طراحی درست همچنان
            کلید منطقی و <Ltr>ReplacingMergeTree</Ltr> است.
          </p>
        </DeepDiveSection>

        <DeepDiveSection title="چرا پایش lag کافی نیست؟">
          <p>
            <Ltr>lag</Ltr> فقط فاصلهٔ offset مصرف‌شده از انتهای تاپیک را نشان می‌دهد.
            اگر مصرف‌کننده گیر کرده باشد، <Ltr>lag</Ltr> رشد می‌کند و مشخص است؛ اما
            اگر داده تکراری نوشته شده باشد یا جدول خطا پیام‌هایی را نگه داشته باشد،{' '}
            <Ltr>lag</Ltr> می‌تواند صفر باشد. به همین دلیل پایش سه‌لایه‌ای (Kafka،
            ClickHouse، تطبیق مقصد) لازم است و هیچ‌کدام جای دیگری را نمی‌گیرد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>وعدهٔ دقیقاً یک بار:</strong> گفتن اینکه مسیر <Ltr>Kafka</Ltr> به{' '}
        <Ltr>ClickHouse</Ltr> تضمین دقیقاً یک بار می‌دهد، انتظار غلط می‌سازد. وعدهٔ
        درست «حداقل یک بار به‌علاوهٔ تحمل تکرار در مقصد» است.
      </p>

      <p>
        <strong>تکیه بر SummingMergeTree برای حذف تکراری:</strong> این موتور تکرار
        را جمع می‌زند و دوباره‌شماری را بدتر می‌کند. برای تحمل تکرار به کلید منطقی
        و <Ltr>ReplacingMergeTree</Ltr> یا تجمیع امن نیاز دارید.
      </p>

      <p>
        <strong>نگاه کردن فقط به lag:</strong> <Ltr>lag</Ltr> صفر به معنای درستی داده
        نیست؛ ممکن است تکراری‌ها نوشته شده باشند یا پیام بد در جدول خطا مانده باشد.
        تطبیق با منبع را فراموش نکنید.
      </p>

      <p>
        <strong>شرط‌های ناهم‌خوان در تطبیق:</strong> اگر بازه یا فیلترهای دو طرف
        یکی نباشد، عدد تطبیق همیشه غیرصفر می‌شود و تیم بعد از چند روز به آن بی‌اعتماد
        می‌شود. تعریف گزارش را یک بار مکتوب و در دو طرف یکسان پیاده کنید.
      </p>

      <h2>جمع‌بندی فصل</h2>

      <p>
        داده به سه شکل به <Ltr>ClickHouse</Ltr> می‌رسد: دسته‌ای از فایل، ناهمگام با
        بافر سمت سرور، یا جریانی از <Ltr>Kafka</Ltr>. ویو تجمیعی روی درج، ستون
        فقرات تبدیل دادهٔ خام به نتیجهٔ گزارش است. برای رونویسی از پایگاه تراکنشی،{' '}
        <Ltr>CDC</Ltr> مسیر کامل‌تری است اما موتور جدول مقصد باید با تکرار و
        به‌روزرسانی سازگار باشد. و در همهٔ این‌ها، فرض «حداقل یک بار» و یک سنجهٔ
        تطبیق ساده، پایهٔ اعتماد عملیاتی است.
      </p>

      <p>
        فصل پنجم اینجا تمام می‌شود. در فصل ششم سراغ کوئری، مدل‌سازی تحلیلی و
        بهینه‌سازی می‌رویم و یاد می‌گیریم با <Ltr>EXPLAIN</Ltr> و ابزارهای کوئری
        ببینیم <Ltr>ClickHouse</Ltr> چطور داده را می‌خواند و کجا می‌شود سریع‌ترش
        کرد.
      </p>
    </>
  )
}
