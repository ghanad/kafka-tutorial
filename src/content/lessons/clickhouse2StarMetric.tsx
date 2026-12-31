import { Clickhouse2StarMetricExplainer } from '../../components/simulators/Clickhouse2StarMetricExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const wideFact = `CREATE TABLE analytics.tx
(
    tx_id        UInt64,
    tx_time      DateTime,
    tx_day       Date DEFAULT toDate(tx_time, 'Asia/Tehran'),
    branch       LowCardinality(String),
    branch_name  LowCardinality(String),
    channel      LowCardinality(String),
    tx_type      LowCardinality(String),
    status       LowCardinality(String),
    amount       Decimal(18, 2),
    customer_id  UInt64,
    details      String
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(tx_day)
ORDER BY (branch, tx_day, tx_time)`

const dailyMetric = `CREATE TABLE analytics.tx_daily_metric
(
    day         Date,
    branch      LowCardinality(String),
    tx_type     LowCardinality(String),
    amount_sum  Decimal(18, 2),
    tx_count    UInt64
)
ENGINE = SummingMergeTree((amount_sum, tx_count))
PARTITION BY toYYYYMM(day)
ORDER BY (branch, tx_type, day)

CREATE MATERIALIZED VIEW analytics.tx_daily_metric_mv
TO analytics.tx_daily_metric
AS
SELECT
    tx_day AS day,
    branch,
    tx_type,
    sum(amount) AS amount_sum,
    count()     AS tx_count
FROM analytics.tx
WHERE status = 'success'
GROUP BY day, branch, tx_type`

const additiveNotAverage = `-- بد: میانگین در جدول متریک ذخیره می‌شود
avg_amount Decimal(18, 2)

-- خوب: جمع و شمارش را نگه دارید و میانگین را وقت کوئری بگیرید
amount_sum Decimal(18, 2),
tx_count   UInt64

SELECT sum(amount_sum) / sum(tx_count) AS avg_amount
FROM analytics.tx_daily_metric
WHERE day >= today() - 30`

const ratioExample = `-- بد: درصد موفقیت به‌عنوان یک عدد ذخیره شود
success_rate Decimal(5, 4)

-- خوب: صورت و مخرج جدا نگه داشته شوند
success_count UInt64,
total_count   UInt64

SELECT sum(success_count) / sum(total_count) AS success_rate
FROM analytics.tx_daily_metric`

const aggregateState = `CREATE TABLE analytics.tx_channel_hourly
(
    hour         DateTime,
    channel      LowCardinality(String),
    amount_state AggregateFunction(sum, Decimal(18, 2)),
    count_state  AggregateFunction(count)
)
ENGINE = AggregatingMergeTree
ORDER BY (channel, hour)

CREATE MATERIALIZED VIEW analytics.tx_channel_hourly_mv
TO analytics.tx_channel_hourly
AS
SELECT
    toStartOfHour(tx_time) AS hour,
    channel,
    sumState(amount) AS amount_state,
    countState()     AS count_state
FROM analytics.tx
WHERE status = 'success'
GROUP BY hour, channel

-- خواندن نتیجه: حالت‌ها با تابع Merge همان تجمیع ترکیب می‌شوند
SELECT
    channel,
    sumMerge(amount_state) AS total_amount,
    countMerge(count_state) AS tx_count
FROM analytics.tx_channel_hourly
GROUP BY channel`

const weeklyFromDaily = `-- فرض: هفته از دوشنبه شروع می‌شود و تعریف معیار یکسان است
SELECT
    toMonday(day) AS week_start,
    branch,
    sum(amount_sum) / sum(tx_count) AS avg_amount
FROM analytics.tx_daily_metric
WHERE day >= today() - 28
  AND day < today()
GROUP BY week_start, branch`

export function Clickhouse2StarMetricContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مدل‌سازی داده‌ی تحلیلی در <Ltr>ClickHouse</Ltr> با الگوی ستاره‌ای کلاسیک
        تفاوت دارد. در انبار داده‌ی ستاره‌ای، ابعاد جدول‌های نرمال‌شده و حقایق یک
        جدول باریک است. در <Ltr>ClickHouse</Ltr> این الگو را با احتیاط به کار
        می‌برند، چون <Ltr>JOIN</Ltr>هایی که انبار ستاره‌ای را می‌سازند، همان چیزی
        هستند که اینجا می‌توانند گران باشند.
      </p>

      <Callout variant="warning" title="مبنای گزارش باید درست باشد، نه فقط سریع">
        <p>
          در سناریوی بانک آرین، گزارش یعنی «آخرین وضعیت معتبر هر{' '}
          <Ltr>tx_id</Ltr>» با شناسهٔ پایدار و نسخهٔ یکنوا که از منبع می‌آید؛
          وضعیت‌های مجاز <Ltr>pending</Ltr>، <Ltr>success</Ltr>،{' '}
          <Ltr>failed</Ltr>، <Ltr>reversed</Ltr> و <Ltr>deleted</Ltr> هستند و گزارش
          موفق فقط <Ltr>status = 'success'</Ltr> را حساب می‌کند. تکرار همان نسخه
          بی‌اثر است، نسخهٔ قدیمی‌ترِ دیررس نباید برنده شود و دو تراکنش مستقل با مبلغ
          مساوی هر دو باید حساب شوند. <Ltr>Materialized View</Ltr> و{' '}
          <Ltr>SummingMergeTree</Ltr> این قواعد را خودکار اجرا نمی‌کنند; جدول
          متریک باید از مبنای معتبر ساخته شود و اصلاح یا بازپخش با جایگزینی
          کنترل‌شدهٔ محدودهٔ متأثر (روز یا شعبهٔ قدیم و جدید) انجام شود.
        </p>
      </Callout>

      <p>
        نمودار تعاملی زیر مسیر تبدیل یک رویداد خام به جدول واقعی پهن و سپس جدول
        متریک را دنبال می‌کند و نشان می‌دهد چرا متریک‌ها باید جمع‌پذیر باشند.
      </p>

      <Clickhouse2StarMetricExplainer />

      <p>
        در گام ۱ نمودار، ساختار ستاره‌ای کلاسیک با ابعاد جدا دیده می‌شود و در
        گام‌های ۲ و ۳ همان رویدادها در یک جدول پهن با نام شعبه‌ی تخت می‌نشینند.
        گام‌های ۴ و ۵ نقش <Ltr>Materialized View</Ltr> و جدول متریک را نشان
        می‌دهند و گام‌های ۶ و ۷ توضیح می‌دهند چرا ذخیره‌ی میانگین یا نسبت اشتباه است
        و باید جمع و شمارش یا صورت و مخرج را نگه داشت. گام ۸ هم مرز سازگاری
        حالت‌های تجمیعی را نشان می‌دهد.
      </p>

      <h2>جدول واقعی پهن، به‌جای ستاره‌ی نرمال‌شده</h2>

      <p>
        الگوی جاافتاده، جدول واقعی (<Ltr>fact</Ltr>) پهن است: یک ردیف به ازای هر
        رویداد، با ستون‌های ابعاد درون آن به صورت تخت. مدل ساده‌شدهٔ این فصل برای
        تراکنش بانک آرین، ستون‌های شناسه‌ی تراکنش، زمان و روز، شعبه و نام شعبه،
        کانال، نوع، وضعیت، مبلغ، شناسهٔ داخلی مشتری و جزئیات را دارد. ابعاد تکراری
        مثل نام شعبه با <Ltr>LowCardinality</Ltr> ذخیره شدند تا هم فشرده باشند و هم
        ارزان خوانده شوند.
      </p>

      <CodeBlock
        code={wideFact}
        language="sql"
        filename="جدول واقعی پهن تراکنش‌های بانک آرین (مدل ساده‌شدهٔ فصل)"
      />

      <p>
        در انبار داده‌ی کلاسیک، نام شعبه فقط در جدول <Ltr>dim_branch</Ltr> بود و
        هر گزارش آن را <Ltr>JOIN</Ltr> می‌کرد. اینجا همان نام در ستون{' '}
        <Ltr>branch_name</Ltr> کنار رویداد تکرار می‌شود. چون تعداد شعبه‌ها کم است و
        نام‌ها تکرار می‌شوند، <Ltr>LowCardinality</Ltr> هر مقدار را به یک شناسه‌ی
        کوچک تبدیل می‌کند و حجم اضافه ناچیز می‌ماند. در عوض، گزارش‌ها دیگر برای
        گرفتن نام شعبه <Ltr>JOIN</Ltr>ی لازم ندارند. توجه کنید که شناسهٔ ملی در این
        جدول تکرار نمی‌شود؛ برای تحلیل مشتری از <Ltr>customer_id</Ltr> پایدار
        استفاده می‌شود و تبدیل <Ltr>national_id</Ltr> به آن در سرویس هویت انجام
        می‌شود.
      </p>

      <p>
        نکته‌ی مهم این است که این تصمیم در زمان طراحی جدول گرفته می‌شود، نه در
        زمان نوشتن گزارش. اگر بعداً بفهمید نام شعبه را همیشه لازم دارید، افزودن آن
        به جدول پهن آسان است؛ اما اگر از ابتدا جدول را باریک و نرمال بسازید، هر
        گزارش باید هزینه‌ی <Ltr>JOIN</Ltr> را بپردازد. در عوض، اگر نام شعبه مرتب
        عوض می‌شود، تصمیم درباره‌ی نمایش نام تاریخی یا نام جاری را باید قبل از
        ذخیره‌ی تخت مشخص کنید.
      </p>

      <h2>جدول‌های متریک، جواب‌های آماده‌ی گزارش‌های پرتکرار</h2>

      <p>
        کنار آن، جدول‌های متریک یا تجمیعی می‌آیند که از طریق{' '}
        <Ltr>Materialized View</Ltr> از جدول واقعی پر می‌شوند. این جدول‌ها هر کدام
        به یک سؤال تحلیلی پرتکرار جواب می‌دهند: گردش روزانه به تفکیک شعبه، تعداد
        تراکنش ساعتی به تفکیک کانال، توزیع مبلغ‌ها به تفکیک نوع. کوئری داشبوردها
        روی این جدول‌های کوچک اجرا می‌شود، نه روی جدول واقعی.
      </p>

      <CodeBlock
        code={dailyMetric}
        language="sql"
        filename="جدول متریک گردش روزانه به تفکیک شعبه و نوع"
      />

      <p>
        شکلی که در کد بالا می‌بینید، الگوی تجمیع روزانه است. در سناریوی آموزشی
        فرض می‌کنیم جدول واقعی هفتصد میلیون ردیف و جدول متریک روزانه با ده شعبه و
        سه نوع تراکنش حدود نود هزار ردیف دارد؛ این‌ها عدد نمایشی‌اند. نکته‌ی مهم‌تر
        این است که <Ltr>Materialized View</Ltr> روی هر بلوک درج اجرا می‌شود و نتیجه
        را به جدول مقصد اضافه می‌کند؛ پس اگر ردیفی اصلاح، برگشت یا حذف شود، ردیف
        قبلی در جدول متریک پس گرفته نمی‌شود. به همین دلیل این ویو باید از مبنای
        وضعیت معتبر تغذیه شود یا پس از اصلاح داده، محدودهٔ متأثر به‌صورت کنترل‌شده
        بازسازی و جایگزین شود. جمع زدن دوباره روی عدد قبلی راه‌حل نیست.
      </p>

      <h2>جمع‌پذیر بودن، شرط اصلی جدول متریک</h2>

      <p>
        نکته‌ی طراحی مهم: هر جدول متریک باید نسبت به تفکیک و ترکیب بازه‌ها جمع‌پذیر
        باشد. اگر متریک شما میانگین است، به جای میانگین، جمع و شمارش را ذخیره کنید و
        میانگین را در زمان کوئری بگیرید. اگر متریک شما نسبت است، صورت و مخرج را جدا
        نگه دارید. این قاعده که در آمار به آن «حالت تجمیعی» می‌گویند، پایه‌ی{' '}
        <Ltr>AggregatingMergeTree</Ltr> است و باعث می‌شود اعداد نهایی در دانه‌بندی‌های
        مختلف با هم سازگار بمانند، مشروط به اینکه تعریف معیار و محدوده‌ی داده یکی
        باشد.
      </p>

      <CodeBlock
        code={additiveNotAverage}
        language="sql"
        filename="ذخیره‌ی جمع و شمارش به جای میانگین"
      />

      <p>
        چرا میانگین میانگین‌ها غلط است؟ فرض کنید روز اول دو تراکنش با میانگین ۱۰۰
        تومان و روز دوم ده تراکنش با میانگین ۱۰۰۰ تومان دارید. اگر میانگین دو روز
        را ساده بگیرید ۵۵۰ تومان می‌شود، در حالی که میانگین واقعی همه‌ی تراکنش‌ها
        (۲۰۰ + ۱۰۰۰۰) تقسیم بر ۱۲ یعنی ۸۵۰ تومان است. وقتی جمع و شمارش را ذخیره
        کنید، <Ltr>sum(amount_sum) / sum(tx_count)</Ltr> برای همان تعریف معیار درست
        است، هر چند جدول در دانه‌بندی‌های مختلف و بخش‌های ادغام‌نشده باشد.
      </p>

      <CodeBlock
        code={ratioExample}
        language="sql"
        filename="صورت و مخرج جدا برای متریک‌های نسبتی"
      />

      <p>
        برای متریک‌های پیچیده‌تر مثل <Ltr>uniq</Ltr> یا چندک‌ها، ذخیره‌ی یک عدد
        ساده کافی نیست. اینجا <Ltr>AggregatingMergeTree</Ltr> وارد کار می‌شود: در
        ویو از <Ltr>sumState</Ltr> و <Ltr>countState</Ltr> استفاده می‌کنید و در
        گزارش با <Ltr>sumMerge</Ltr> و <Ltr>countMerge</Ltr> می‌خوانید. حالت
        تجمیعی برای هر تابع تعریف می‌شود و در <Ltr>merge</Ltr> پس‌زمینه و در خواندن
        به‌درستی با هم ترکیب می‌شود.
      </p>

      <CodeBlock
        code={aggregateState}
        language="sql"
        filename="AggregatingMergeTree برای حالت‌های تجمیعی"
      />

      <Callout variant="warning" title="SummingMergeTree و حالت تجمیعی حذف تکرار نیستند">
        <p>
          <Ltr>SummingMergeTree</Ltr> فقط ردیف‌های هم‌کلید را در <Ltr>merge</Ltr>{' '}
          پس‌زمینه جمع می‌زند و <Ltr>AggregatingMergeTree</Ltr> حالت‌ها را ترکیب
          می‌کند؛ هیچ‌کدام تصمیم نمی‌گیرند کدام نسخهٔ یک تراکنش معتبر است. اگر یک
          رویداد دو بار وارد شود یا نسخهٔ قدیمی‌تر دیر برسد، جمع مبلغ می‌تواند دو بار
          یا با مقدار قدیمی حساب شود. یکتاشماری شناسه هم جمع مبالغ را در برابر تکرار
          مقاوم نمی‌کند: دو تراکنش مستقل با مبلغ مساوی باید هر دو حساب شوند و{' '}
          <Ltr>count(DISTINCT tx_id)</Ltr> فقط تعداد یکتا را می‌شمارد. حذف تکرار و
          انتخاب نسخه وظیفهٔ قرارداد هویت/نسخه در مسیر ورود و مبنای معتبر گزارش
          است.
        </p>
      </Callout>

      <Callout variant="warning" title="میانه و چندک را با میانگین اشتباه نگیرید">
        <p>
          میانگین با جمع و شمارش جمع‌پذیر است، اما میانه و صدک‌ها نه. برای آن‌ها از
          حالت‌های تجمیعی مثل <Ltr>quantileState</Ltr> یا{' '}
          <Ltr>uniqState</Ltr> استفاده کنید، نه از یک عدد گردشده در جدول متریک.
          خروجی <Ltr>uniqState</Ltr> هم بسته به نسخه و تنظیمات تقریبی است؛ اگر عدد
          دقیق کسب‌وکار لازم است، تعریف و دقت آن را جدا تأیید کنید.
        </p>
      </Callout>

      <h2>روزانه یا هفتگی؟ تصمیم با هزینه، تقویم و SLO</h2>

      <p>
        اگر جمع و شمارش روزانهٔ درست داشته باشید، میانگین وزنی هفته را می‌توانید
        مستقیماً از همان جدول روزانه بگیرید، به شرطی که تعریف معیار (مثلاً فقط{' '}
        <Ltr>status = 'success'</Ltr>) و تقویم (شروع هفته و منطقهٔ زمانی{' '}
        <Ltr>Asia/Tehran</Ltr>) در گزارش و جدول یکی باشند. ساختن جدول هفتگی
        پیش‌فرض نیست؛ فقط وقتی منطقی است که هزینهٔ محاسبه یا SLO گزارش هفتگی واقعاً
        توجیهش کند. جدول هفتگی اضافه یعنی یک ویو و یک جدول بیشتر برای نگهداری،
        merge و بازسازی؛ و اگر اصلاحی در یک روز رخ دهد، باید محدودهٔ قدیم و جدید
        هفته هم بازسازی شود. مقایسهٔ هفتهٔ ناقص با هفتهٔ کامل هم باید در گزارش صریح
        باشد.
      </p>

      <CodeBlock
        code={weeklyFromDaily}
        language="sql"
        filename="گرفتن میانگین وزنی هفته از جدول روزانه"
      />

      <DeepDive title="دانه‌بندی جدول‌های متریک و نگهداری آن‌ها">
        <DeepDiveSection title="چند جدول متریک برای چند سؤال">
          <p>
            یک بانک معمولاً چند جدول متریک اصلی دارد: روزانه به تفکیک شعبه، ساعتی
            به تفکیک کانال، و توزیع مبلغ به تفکیک نوع. هر جدول از یک{' '}
            <Ltr>Materialized View</Ltr> روی همان جدول واقعی پر می‌شود. جدول‌های
            متریک را نباید بی‌دلیل زیاد کرد؛ هر ویو روی هر درج اجرا می‌شود و هزینه‌ی
            نگهداری و <Ltr>merge</Ltr> دارد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سازگاری بین دانه‌بندی‌ها">
          <p>
            اگر جدول روزانه از یک مبنای معتبر ساخته شود و متریک‌ها جمع‌پذیر باشند،
            جمع جدول روزانه برای هر بازه با گزارش مستقیم روی همان مبنا یکی خواهد
            بود. اگر جایی میانگین یا درصد خام ذخیره شده باشد، یا یکی از جدول‌ها
            بعد از اصلاح داده بازسازی نشده باشد، این سازگاری از بین می‌رود و هر
            گزارش بسته به اینکه از کدام جدول بخواند عدد متفاوتی می‌دهد. هر جدول
            مشتق‌شده باید محدودهٔ اصلاح خودش را داشته باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="TTL و بازه‌ی نگهداری">
          <p>
            جدول‌های متریک معمولاً عمر طولانی‌تری از داده‌ی خام دارند یا برعکس، بسته
            به نیاز گزارش. برای هر کدام <Ltr>TTL</Ltr> جدا تعریف کنید تا داده‌ی
            بی‌مصرف روی دیسک نماند. اگر جدول روزانه چند سال نگه داشته می‌شود اما
            جدول خام فقط سه ماه، باید بدانید بازسازی گزارش‌های قدیمی از مبنای خام
            ممکن نیست. این تصمیم را هم بر اساس گزارش‌های واقعی و نیاز بازیابی
            بگیرید، نه حدس.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>کپی کردن مدل ستاره‌ای کلاسیک:</strong> نرمال‌سازی ابعاد و{' '}
        <Ltr>JOIN</Ltr> در هر گزارش، وقتی ابعاد بزرگ یا پرتغییر باشند هزینه‌ی زیادی
        دارد. ابعاد کوچک و کم‌تغییر را در جدول واقعی تخت کنید.
      </p>

      <p>
        <strong>ذخیره‌ی میانگین در جدول متریک:</strong> میانگین جمع‌پذیر نیست و
        ترکیب آن در بازه‌ها یا دانه‌بندی‌ها جواب غلط می‌دهد؛ جمع و شمارش را ذخیره
        کنید.
      </p>

      <p>
        <strong>نسبت به‌جای صورت و مخرج:</strong> درصد را به‌صورت یک عدد ذخیره نکنید؛
        با وزن‌دهی دوباره در گزارش، عدد نهایی غلط می‌شود. مخرج را هم صریح تعریف
        کنید: اینکه کدام وضعیت‌ها در مخرج می‌آیند یک تصمیم کسب‌وکار است.
      </p>

      <p>
        <strong>انتظار حذف تکرار از موتور تجمیع:</strong> <Ltr>SummingMergeTree</Ltr>{' '}
        و <Ltr>AggregatingMergeTree</Ltr> جای قرارداد نسخه و هویت را نمی‌گیرند و{' '}
        <Ltr>uniq</Ltr> جلوی جمع دوبارهٔ مبلغ را نمی‌گیرد.
      </p>

      <p>
        <strong>ساخت جدول متریک برای سؤالی که کسی نمی‌پرسد:</strong> هر جدول متریک
        باید از یک گزارش واقعی متولد شود؛ وگرنه فقط هزینه‌ی ذخیره‌سازی،{' '}
        <Ltr>merge</Ltr> و بازسازی اضافه می‌کند.
      </p>

      <p>
        <strong>ساختن جدول هفتگی پیش‌فرض:</strong> تا وقتی جدول روزانه جواب SLO و
        هزینه را می‌دهد، جدول هفتگی فقط بار نگهداری و بازسازی را بیشتر می‌کند.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        مدل تحلیلی <Ltr>ClickHouse</Ltr> از یک جدول واقعی پهن با ابعاد تخت شروع
        می‌شود و با جدول‌های متریک جمع‌پذیر کامل می‌شود. راز سازگاری اعداد، ذخیره‌ی
        حالت‌های تجمیعی به‌جای نتیجه‌ی نهایی است: جمع و شمارش برای میانگین، صورت و
        مخرج برای نسبت. اما سرعت و سازگاری بدون مبنای معتبر گزارش معنا ندارد؛
        وضعیت‌های تراکنش، نسخه‌ها و اصلاح‌ها را در لایه‌ی ورود و بازسازی کنترل کنید
        و جدول جدید را فقط وقتی بسازید که اندازه‌گیری و SLO آن را توجیه کند. در درس
        بعد ابزارهای عملی نوشتن کوئری را می‌بینیم که همین اصول را در کوئری روزمره
        پیاده می‌کنند.
      </p>
    </>
  )
}
