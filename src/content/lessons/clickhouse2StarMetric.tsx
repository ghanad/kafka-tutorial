import { Clickhouse2StarMetricExplainer } from '../../components/simulators/Clickhouse2StarMetricExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const wideFact = `CREATE TABLE analytics.tx
(
    tx_id        UInt64,
    created_at   DateTime,
    branch       LowCardinality(String),
    branch_name  LowCardinality(String),
    channel      LowCardinality(String),
    tx_type      LowCardinality(String),
    status       LowCardinality(String),
    amount       Decimal(18, 2)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (branch, created_at, tx_type)`

const dailyMetric = `CREATE TABLE analytics.tx_daily_metric
(
    day         Date,
    branch      LowCardinality(String),
    tx_type     LowCardinality(String),
    amount_sum  Decimal(18, 2),
    tx_count    UInt64
)
ENGINE = SummingMergeTree((amount_sum, tx_count))
ORDER BY (branch, tx_type, day)

CREATE MATERIALIZED VIEW analytics.tx_daily_metric_mv
TO analytics.tx_daily_metric
AS
SELECT
    toDate(created_at) AS day,
    branch,
    tx_type,
    sum(amount) AS amount_sum,
    count()     AS tx_count
FROM analytics.tx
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
    toStartOfHour(created_at) AS hour,
    channel,
    sumState(amount) AS amount_state,
    countState()     AS count_state
FROM analytics.tx
GROUP BY hour, channel`

export function Clickhouse2StarMetricContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مدل‌سازی داده‌ی تحلیلی در <Ltr>ClickHouse</Ltr> با الگوی ستاره‌ای کلاسیک
        تفاوت دارد. در انبار داده‌ی ستاره‌ای، ابعاد جدول‌های نرمال‌شده و حقایق یک
        جدول باریک است. در <Ltr>ClickHouse</Ltr> این الگو را با احتیاط به کار
        می‌برند، چون <Ltr>JOIN</Ltr>هایی که انبار ستاره‌ای را می‌سازند، همان چیزی
        هستند که اینجا گران‌اند.
      </p>

      <p>
        نمودار تعاملی زیر مسیر تبدیل یک رویداد خام به جدول واقعی پهن و سپس جدول
        متریک را دنبال می‌کند و نشان می‌دهد چرا متریک‌ها باید جمع‌پذیر باشند.
      </p>

      <Clickhouse2StarMetricExplainer />

      <p>
        در گام ۱ نمودار، ساختار ستاره‌ای کلاسیک با ابعاد جدا دیده می‌شود و در گام ۳
        همان رویدادها در یک جدول پهن با نام شعبه‌ی تخت می‌نشینند. گام‌های ۵ و ۶
        نشان می‌دهند چرا ذخیره‌ی میانگین یا نسبت اشتباه است و باید جمع و شمارش یا
        صورت و مخرج را نگه داشت.
      </p>

      <h2>جدول واقعی پهن، به‌جای ستاره‌ی نرمال‌شده</h2>

      <p>
        الگوی جاافتاده، جدول واقعی (<Ltr>fact</Ltr>) پهن است: یک ردیف به ازای هر
        رویداد، با ستون‌های ابعاد درون آن به صورت تخت. برای تراکنش بانک آرین،
        ستون‌ها شامل شناسه‌ی تراکنش، شعبه، کانال، نوع، مبلغ، زمان و وضعیت بود؛ همه
        در یک جدول. ابعاد تکراری مثل نام شعبه با <Ltr>LowCardinality</Ltr> ذخیره
        شدند تا هم فشرده باشند و هم ارزان خوانده شوند.
      </p>

      <CodeBlock
        code={wideFact}
        language="sql"
        filename="جدول واقعی پهن تراکنش‌های بانک آرین"
      />

      <p>
        در انبار داده‌ی کلاسیک، نام شعبه فقط در جدول <Ltr>dim_branch</Ltr> بود و
        هر گزارش آن را <Ltr>JOIN</Ltr> می‌کرد. اینجا همان نام در ستون{' '}
        <Ltr>branch_name</Ltr> کنار رویداد تکرار می‌شود. چون تعداد شعبه‌ها کم است و
        نام‌ها تکرار می‌شوند، <Ltr>LowCardinality</Ltr> هر مقدار را به یک شناسه‌ی
        کوچک تبدیل می‌کند و حجم اضافه ناچیز می‌ماند. در عوض، گزارش‌ها دیگر هیچ{' '}
        <Ltr>JOIN</Ltr>ی لازم ندارند.
      </p>

      <p>
        نکته‌ی مهم این است که این تصمیم در زمان طراحی جدول گرفته می‌شود، نه در
        زمان نوشتن گزارش. اگر بعداً بفهمید نام شعبه را همیشه لازم دارید، افزودن آن
        به جدول پهن آسان است؛ اما اگر از ابتدا جدول را باریک و نرمال بسازید، هر
        گزارش باید هزینه‌ی <Ltr>JOIN</Ltr> را بپردازد.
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
        اگر جدول واقعی هفتصد میلیون ردیف داشته باشد و جدول متریک روزانه با ده شعبه
        و سه نوع تراکنش فقط حدود نود هزار ردیف باشد، گزارش ماهانه به‌جای خواندن
        صدها میلیون ردیف، چند هزار ردیف می‌خواند. این تفاوت چند مرتبه‌ی بزرگی است و
        همان چیزی است که در فصل پنجم با <Ltr>Materialized View</Ltr> دیدیم.
      </p>

      <h2>جمع‌پذیر بودن، شرط اصلی جدول متریک</h2>

      <p>
        نکته‌ی طراحی مهم: هر جدول متریک باید جمع‌پذیر باشد تا بتوانید آن را با هم
        ترکیب و جمع کنید. اگر متریک شما میانگین است، به جای میانگین، جمع و شمارش را
        ذخیره کنید و میانگین را در زمان کوئری بگیرید. اگر متریک شما نسبت است، صورت
        و مخرج را جدا نگه دارید. این قاعده که در آمار به آن «حالت تجمیعی» می‌گویند،
        پایه‌ی <Ltr>AggregatingMergeTree</Ltr> است و بعدها که جدول‌های متریک را در
        دانه‌بندی‌های مختلف بسازید، تنها راهی است که اعداد نهایی سازگار بمانند.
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
        کنید، <Ltr>sum(amount_sum) / sum(tx_count)</Ltr> همیشه درست است، هر چند
        جدول در دانه‌بندی‌های مختلف و بخش‌های ادغام‌نشده باشد.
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
        تجمیعی برای هر تابع تعریف می‌شود و در <Ltr>merge</Ltr> پس‌زمینه هم به‌درستی
        با هم ترکیب می‌شوند.
      </p>

      <CodeBlock
        code={aggregateState}
        language="sql"
        filename="AggregatingMergeTree برای حالت‌های تجمیعی"
      />

      <Callout variant="warning" title="میانه و چندک را با میانگین اشتباه نگیرید">
        <p>
          میانگین با جمع و شمارش جمع‌پذیر است، اما میانه و صدک‌ها نه. برای آن‌ها از
          حالت‌های تجمیعی مثل <Ltr>quantileState</Ltr> یا <Ltr>uniqState</Ltr>{' '}
          استفاده کنید، نه از یک عدد گردشده در جدول متریک.
        </p>
      </Callout>

      <DeepDive title="دانه‌بندی جدول‌های متریک و نگهداری آن‌ها">
        <DeepDiveSection title="چند جدول متریک برای چند سؤال">
          <p>
            یک بانک معمولاً سه تا پنج جدول متریک اصلی دارد: روزانه به تفکیک شعبه،
            ساعتی به تفکیک کانال، و توزیع مبلغ به تفکیک نوع. هر جدول از یک{' '}
            <Ltr>Materialized View</Ltr> روی همان جدول واقعی پر می‌شود. جدول‌های
            متریک را نباید بی‌دلیل زیاد کرد؛ هر ویو روی هر درج اجرا می‌شود و هزینه‌ی
            نگهداری و <Ltr>merge</Ltr> دارد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="سازگاری بین دانه‌بندی‌ها">
          <p>
            اگر جدول روزانه و جدول ماهانه هر دو از یک جدول واقعی ساخته شوند و
            متریک‌ها جمع‌پذیر باشند، جمع جدول روزانه و جمع جدول ماهانه برای یک بازه
            یکی خواهد بود. اگر جایی میانگین یا درصد خام ذخیره شده باشد، این
            سازگاری از بین می‌رود و هر گزارش بسته به اینکه از کدام جدول بخواند
            عدد متفاوتی می‌دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="TTL و بازه‌ی نگهداری">
          <p>
            جدول‌های متریک معمولاً عمر طولانی‌تری از داده‌ی خام دارند یا برعکس، بسته
            به نیاز گزارش. برای هر کدام <Ltr>TTL</Ltr> جدا تعریف کنید تا داده‌ی
            بی‌مصرف روی دیسک نماند. این تصمیم را هم بر اساس گزارش‌های واقعی بگیرید،
            نه حدس.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>کپی کردن مدل ستاره‌ای کلاسیک:</strong> نرمال‌سازی ابعاد و{' '}
        <Ltr>JOIN</Ltr> در هر گزارش، در <Ltr>ClickHouse</Ltr> هزینه‌ی زیادی دارد.
        ابعاد کم‌تغییر را در جدول واقعی تخت کنید.
      </p>

      <p>
        <strong>ذخیره‌ی میانگین در جدول متریک:</strong> میانگین جمع‌پذیر نیست و
        ترکیب آن در بازه‌ها یا دانه‌بندی‌ها جواب غلط می‌دهد؛ جمع و شمارش را ذخیره
        کنید.
      </p>

      <p>
        <strong>نسبت به‌جای صورت و مخرج:</strong> درصد را به‌صورت یک عدد ذخیره نکنید؛
        با وزن‌دهی دوباره در گزارش، عدد نهایی غلط می‌شود.
      </p>

      <p>
        <strong>ساخت جدول متریک برای سؤالی که کسی نمی‌پرسد:</strong> هر جدول متریک
        باید از یک گزارش واقعی متولد شود؛ وگرنه فقط هزینه‌ی ذخیره‌سازی و{' '}
        <Ltr>merge</Ltr> اضافه می‌کند.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        مدل تحلیلی <Ltr>ClickHouse</Ltr> از یک جدول واقعی پهن با ابعاد تخت شروع
        می‌شود و با جدول‌های متریک جمع‌پذیر کامل می‌شود. راز سازگاری اعداد، ذخیره‌ی
        حالت‌های تجمیعی به‌جای نتیجه‌ی نهایی است: جمع و شمارش برای میانگین، صورت و
        مخرج برای نسبت. در درس بعد ابزارهای عملی نوشتن کوئری را می‌بینیم که همین
        اصول را در کوئری روزمره پیاده می‌کنند.
      </p>
    </>
  )
}
