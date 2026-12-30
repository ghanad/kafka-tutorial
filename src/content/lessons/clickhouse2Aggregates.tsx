import { Clickhouse2AggregatesExplainer } from '../../components/simulators/Clickhouse2AggregatesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const dailyAggregate = `CREATE TABLE analytics.tx_daily_agg
(
    day        Date,
    branch     LowCardinality(String),
    channel    LowCardinality(String),
    tx_type    LowCardinality(String),
    tx_count   UInt64,
    amount_sum Decimal(18, 2)
)
ENGINE = SummingMergeTree
PARTITION BY toYYYYMM(day)
ORDER BY (day, branch, channel, tx_type)

CREATE MATERIALIZED VIEW analytics.mv_tx_daily
TO analytics.tx_daily_agg AS
SELECT
    toDate(tx_time) AS day,
    branch,
    channel,
    tx_type,
    count()         AS tx_count,
    sum(amount)     AS amount_sum
FROM analytics.tx
GROUP BY day, branch, channel, tx_type`

const dailyQueries = `-- پرسش ۱: گردش روز جاری هر شعبه، در حد میلی‌ثانیه
SELECT
    branch,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.tx_daily_agg
WHERE day = today()
GROUP BY branch

-- پرسش ۲: گزارش ماهانه به تفکیک کانال و نوع، از همان جدول روزانه
SELECT
    channel,
    tx_type,
    sum(tx_count)   AS tx_count,
    sum(amount_sum) AS total_amount
FROM analytics.tx_daily_agg
WHERE day >= today() - 30
GROUP BY channel, tx_type`

const weeklyAggregate = `CREATE TABLE analytics.tx_weekly_agg
(
    week       Date,
    branch     LowCardinality(String),
    tx_count   UInt64,
    amount_sum Decimal(18, 2)
)
ENGINE = SummingMergeTree
PARTITION BY toYYYYMM(week)
ORDER BY (week, branch)

CREATE MATERIALIZED VIEW analytics.mv_tx_weekly
TO analytics.tx_weekly_agg AS
SELECT
    toStartOfWeek(tx_time) AS week,
    branch,
    count()                AS tx_count,
    sum(amount)            AS amount_sum
FROM analytics.tx
GROUP BY week, branch

-- پرسش ۳: میانگین از جمع و شمارش ساخته می‌شود، نه از میانگین میانگین‌ها
SELECT
    week,
    branch,
    sum(amount_sum) / sum(tx_count) AS avg_amount
FROM analytics.tx_weekly_agg
GROUP BY week, branch`

const customerMonthly = `CREATE TABLE analytics.customer_monthly_agg
(
    month       Date,
    national_id String,
    tx_count    UInt64,
    amount_sum  Decimal(18, 2)
)
ENGINE = SummingMergeTree
PARTITION BY toYYYYMM(month)
ORDER BY (national_id, month)

CREATE MATERIALIZED VIEW analytics.mv_customer_monthly
TO analytics.customer_monthly_agg AS
SELECT
    toStartOfMonth(tx_time) AS month,
    national_id,
    count()                 AS tx_count,
    sum(amount)             AS amount_sum
FROM analytics.tx_by_national_id
GROUP BY month, national_id`

export function Clickhouse2AggregatesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        سه پرسش اول هر کدام به یک جدول تجمیعی نیاز داشتند، و مهم‌تر از ساختنشان این
        بود که هر جدول به یک پرسش مشخص متصل باشد. نمودار تعاملی زیر چهار کاندید را
        نشان می‌دهد و در گام‌های ۳ و ۴ می‌بینیم چطور جدول ماهانهٔ نظارتی پس از دو هفته
        حذف شد، چون همان جدول روزانه جوابش را می‌داد.
      </p>

      <Clickhouse2AggregatesExplainer />

      <h2>جدول اول: گردش روزانهٔ شعبه و کانال</h2>

      <p>
        دانه‌بندی این جدول «روز، کد شعبه، کانال، نوع تراکنش» است و تجمیع آن تعداد
        تراکنش و مجموع مبلغ. موتور <Ltr>SummingMergeTree</Ltr> با کلید مرتب‌سازی
        همان دانه‌بندی است و از یک <Ltr>Materialized View</Ltr> روی جدول اصلی پر
        می‌شود. پرسش اول با یک <Ltr>SELECT</Ltr> ساده از این جدول، در حد میلی‌ثانیه
        جواب می‌گیرد، چون تعداد ردیف‌های این جدول چند صد هزار است در برابر ده‌ها
        میلیون ردیف جدول اصلی.
      </p>

      <CodeBlock code={dailyAggregate} language="sql" filename="جدول تجمیعی روزانه و ویوی آن" />

      <p>
        دقت کنید که در <Ltr>SELECT</Ltr> این جدول هم <Ltr>sum(tx_count)</Ltr> و هم{' '}
        <Ltr>sum(amount_sum)</Ltr> گرفته می‌شود. چون <Ltr>SummingMergeTree</Ltr> ممکن
        است هنوز همهٔ ردیف‌های هم‌کلید را ادغام نکرده باشد، جمع‌زدن دوباره روی گروه
        نتیجه را تضمین می‌کند. این عادت در همهٔ کوئری‌های جدول‌های تجمیعی درست است.
      </p>

      <CodeBlock code={dailyQueries} language="sql" filename="پرسش اول و دوم از جدول روزانه" />

      <h2>جدول دوم که حذف شد: درس ساختن از پرسش واقعی</h2>

      <p>
        پرسش دوم به بازهٔ یک ماه گذشته و تفکیک کانال و نوع نیاز دارد. تیم ابتدا جدول
        تجمیعی دومی در سطح ماه و کانال و نوع ساخت، به گمان اینکه گزارش ماهانه به
        دانه‌بندی ماه نیاز دارد. اما در عمل معلوم شد که جدول اول با یک{' '}
        <Ltr>GROUP BY</Ltr> روی کانال و نوع و جمع روی شعبه، همین گزارش را می‌دهد.
        تیم دو هفته جدول دوم را نگه داشت و بعد حذفش کرد، چون فقط پرسش‌هایی که جدول
        اول پوشش می‌داد از آن استفاده می‌شد.
      </p>

      <Callout variant="tip" title="جدول تجمیعی را از پرسش واقعی بسازید، نه از حدس">
        <p>
          قبل از ساخت هر جدول تجمیعی بپرسید: «کدام کوئری مشخص قرار است از این جدول
          بخواند و چرا از جدول‌های موجود نمی‌خواند؟» اگر جواب روشن نبود، هنوز وقت
          ساختن جدول نیست. هر جدول اضافه هزینهٔ نوشتن، ذخیره، <Ltr>merge</Ltr> و
          نگهداری دارد.
        </p>
      </Callout>

      <h2>جدول سوم: میانگین هفتگی با جمع و شمارش</h2>

      <p>
        پرسش سوم روند میانگین مبلغ تراکنش هر شعبه در بازه‌های هفتگی است. اینجا چون
        پرسش میانگین می‌خواهد، همان قاعدهٔ حالت تجمیعی به کار می‌آید: به جای ذخیرهٔ
        میانگین، جمع مبلغ و تعداد تراکنش ذخیره می‌شود و میانگین در زمان کوئری از
        نسبت آن‌ها گرفته می‌شود. موتور <Ltr>SummingMergeTree</Ltr> با دانه‌بندی هفته
        و شعبه است.
      </p>

      <p>
        اگر کسی میانگین را در جدول ذخیره می‌کرد، جمع و میانگین گرفتن از آن در
        بازه‌های طولانی‌تر غلط می‌شد، چون میانگین میانگین‌ها با میانگین کل برابر
        نیست. مثال ساده: میانگین دو تراکنش ۱۰۰ و ۲۰۰ برابر ۱۵۰ است، اما اگر شعبه‌ای
        دیگر با هزار تراکنش میانگین ۵۰ داشته باشد، میانگین دو عدد ۱۵۰ و ۵۰ برابر
        ۱۰۰ می‌شود، در حالی که میانگین واقعی کل به ۵۰ نزدیک‌تر است چون وزن تراکنش‌ها
        یکی نیست.
      </p>

      <CodeBlock code={weeklyAggregate} language="sql" filename="جدول تجمیعی هفتگی و محاسبهٔ میانگین" />

      <h2>پرسش چهارم و پنجم: یکی بدون تجمیع، یکی با جدول کوچک</h2>

      <p>
        برای پرسش چهارم جدول تجمیعی ساخته نشد. جست‌وجوی نقطه‌ای با شناسه یا کد ملی
        از جدول ثانویه با کلید کد ملی و زمان پوشش داده می‌شود و تجمیع برای آن معنا
        ندارد. برای پرسش پنجم، گزارش رفتاری مشتری در سه ماه گذشته، یک جدول تجمیعی
        جداگانه با دانه‌بندی «کد ملی، ماه» ساخته شد که از جدول ثانویه با ویو پر
        می‌شود. چون تعداد مشتریان و ماه‌ها زیاد نیست، این جدول کوچک است و پرسش پنجم
        را سریع می‌کند.
      </p>

      <CodeBlock code={customerMonthly} language="sql" filename="جدول تجمیعی مشتری و ماه از جدول ثانویه" />

      <DeepDive title="نکته‌های پیاده‌سازی جدول‌های تجمیعی">
        <DeepDiveSection title="SummingMergeTree و کلید مرتب‌سازی">
          <p>
            <Ltr>SummingMergeTree</Ltr> هنگام ادغام ردیف‌هایی را که همهٔ ستون‌های
            <Ltr>ORDER BY</Ltr> آن‌ها برابر است جمع می‌زند و ستون‌های عددی دیگر را
            با هم جمع می‌کند. اگر ستون غیرعددی غیر از کلید در جدول داشته باشید،
            مقدار یکی از ردیف‌ها می‌ماند؛ به همین دلیل همهٔ ابعاد دانه‌بندی باید در
            <Ltr>ORDER BY</Ltr> باشند تا معنا حفظ شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="نوع ستون‌های تجمیعی">
          <p>
            شمارنده‌ها <Ltr>UInt64</Ltr> و جمع مبلغ همان <Ltr>Decimal(18, 2)</Ltr>{' '}
            است تا دقت مالی از دست نرود. ستون‌های ابعاد هم مانند جدول خام{' '}
            <Ltr>LowCardinality</Ltr> می‌مانند. جدول تجمیعی هرچه باریک‌تر باشد،
            ادغام و خواندن ارزان‌تر است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="چرا ویو از جدول حذف‌شده هم باید پاک شود؟">
          <p>
            حذف جدول با <Ltr>DROP TABLE</Ltr> انجام می‌شود، اما <Ltr>Materialized View</Ltr>{' '}
            وابسته را جدا باید حذف یا بازبینی کنید، وگرنه ویو بی‌مصرف باقی می‌ماند و
            در هر درج هزینهٔ اجرا دارد. فهرست جدول‌ها و ویوها باید در مخزن کد نگه
            داشته شود تا حذف یک جدول در محیط‌های مختلف فراموش نشود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="آیا جدول تجمیعی باید FINAL بخواند؟">
          <p>
            خیر، اگر کوئری همیشه <Ltr>sum</Ltr> یا <Ltr>sum/count</Ltr> بگیرد، ردیف‌های
            ادغام‌نشده هم درست جمع می‌شوند. <Ltr>FINAL</Ltr> روی جدول تجمیعی لازم نیست
            و فقط هزینهٔ خواندن را بالا می‌برد؛ شرط درستی این است که هرگز میانگین یا
            مقدار غیرجمع‌پذیر را ذخیره نکنید و در کوئری دوباره جمع بزنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>ذخیرهٔ میانگین به جای جمع و شمارش:</strong> میانگین در بازه‌های بعدی
        غلط می‌شود. همیشه مؤلفه‌های جمع‌پذیر را ذخیره کنید.
      </p>

      <p>
        <strong>نگه داشتن جدول تجمیعی بدون کوئری:</strong> اگر جدولی هیچ مصرف‌کننده‌ای
        ندارد، حذفش کنید. در بازبینی ماهانه این کار را انجام می‌دهیم.
      </p>

      <p>
        <strong>خواندن جدول تجمیعی بدون جمع دوباره:</strong> چون
        <Ltr>SummingMergeTree</Ltr> ممکن است هنوز ردیف‌های هم‌کلید را کامل ادغام نکرده
        باشد، کوئری باید <Ltr>GROUP BY</Ltr> و <Ltr>sum</Ltr> داشته باشد.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        جدول‌های تجمیعی این پروژه سه‌اند و هر کدام به یک پرسش متصل است: جدول روزانهٔ
        شعبه و کانال برای پرسش اول و دوم، جدول هفتگی برای میانگین با جمع و شمارش، و
        جدول مشتری و ماه برای گزارش سه‌ماهه. جدول ماهانهٔ نظارتی بعد از دو هفته حذف
        شد چون جدول روزانه پوششش می‌داد و برای جست‌وجوی نقطه‌ای هیچ جدول تجمیعی ساخته
        نشد. در درس بعد می‌بینیم هر گزارش از کدام‌یک از این جدول‌ها می‌خواند.
      </p>
    </>
  )
}
