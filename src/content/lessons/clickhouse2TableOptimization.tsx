import { Clickhouse2TableOptimizationExplainer } from '../../components/simulators/Clickhouse2TableOptimizationExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const secondTable = `-- گزارش‌های پرتکرار روی ستونی که در ORDER BY اصلی نیست
CREATE TABLE analytics.tx_by_national_id
(
    national_id  String,
    created_at   DateTime,
    amount       Decimal(18, 2),
    status       LowCardinality(String)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (national_id, created_at)`

const metricTable = `-- جدول متریک برای بازه‌های بزرگ
CREATE TABLE analytics.tx_daily_metric
(
    day         Date,
    branch      LowCardinality(String),
    tx_type     LowCardinality(String),
    amount_sum  Decimal(18, 2),
    tx_count    UInt64
)
ENGINE = SummingMergeTree((amount_sum, tx_count))
ORDER BY (branch, tx_type, day)`

const companionTable = `-- جدول اصلی: فقط ستون‌هایی که گزارش‌ها لازم دارند
CREATE TABLE analytics.tx
(
    tx_id       UInt64,
    created_at  DateTime,
    branch      LowCardinality(String),
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (branch, created_at, tx_type)

-- جدول همراه برای جزئیات سنگین و کم‌مصرف
CREATE TABLE analytics.tx_details
(
    tx_id       UInt64,
    created_at  DateTime,
    payload     String,
    description String
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (tx_id)
TTL created_at + INTERVAL 7 DAY`

const measureFirst = `-- قدم اول: چه چیزی واقعاً سنگین است؟
SELECT
    normalized_query_hash,
    sum(read_bytes)        AS total_bytes,
    sum(read_rows)         AS total_rows,
    avg(query_duration_ms) AS avg_ms,
    any(query)             AS sample_query
FROM system.query_log
WHERE type = 'QueryFinish'
  AND event_date >= today() - 7
GROUP BY normalized_query_hash
ORDER BY total_bytes DESC
LIMIT 10`

export function Clickhouse2TableOptimizationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در پایان این فصل، یک نکته‌ی مهم: در <Ltr>ClickHouse</Ltr> اغلب بهینه‌سازی
        کوئری با تغییر کوئری حل نمی‌شود، با تغییر جدول حل می‌شود. این جمله را جدی
        بگیرید، چون بیشتر زمان تیم‌ها صرف دستکاری متن کوئری می‌شود در حالی که ریشه‌ی
        مشکل در ساختار جدول است.
      </p>

      <p>
        نمودار تعاملی زیر سه نشانه‌ی اصلی «وقت تغییر جدول است» را در سناریوی بانک
        آرین دنبال می‌کند و در پایان به اندازه‌گیری به‌جای حدس می‌رسد.
      </p>

      <Clickhouse2TableOptimizationExplainer />

      <p>
        در گام ۱ نمودار، گزارش کد ملی روی جدول اصلی نشان داده می‌شود و گام ۲ همان
        گزارش را روی جدول دوم با یک <Ltr>ORDER BY</Ltr> مناسب حل می‌کند. گام‌های ۳
        و ۴ دو نشانه‌ی دیگر را نشان می‌دهند: جدول متریک برای بازه‌های بزرگ و جدول
        همراه برای ستون‌های سنگین؛ گام‌های بعدی به اندازه‌گیری و داستان جدول‌های
        متریک بی‌استفاده در بانک آرین می‌پردازند.
      </p>

      <h2>سه نشانه که وقت تغییر جدول است</h2>

      <p>
        <strong>اول، اگر اکثر کوئری‌های یک گزارش روی ستونی فیلتر می‌زنند که در{' '}
        <Ltr>ORDER BY</Ltr> نیست،</strong> جدول دوم با کلید مناسب بسازید و ویو یا
        مسیر داده را به سمت آن ببرید. تکرار داده در <Ltr>ClickHouse</Ltr> ارزان است
        و پذیرفتنی.
      </p>

      <CodeBlock
        code={secondTable}
        language="sql"
        filename="جدول دوم با ORDER BY مناسب گزارش پرتکرار"
      />

      <p>
        این کار را وقتی انجام دهید که گزارش واقعاً پرتکرار است و کندی آن قابل توجه
        است. برای یک گزارش یک‌بارمصرف، ساختن جدول دوم توجیه ندارد. معیار ساده
        است: اگر بار خواندن این گزارش در <Ltr>system.query_log</Ltr> دیده می‌شود و
        فیلتر آن پیشوند کلید نیست، جدول دوم گزینه‌ی درست است.
      </p>

      <p>
        <strong>دوم، اگر کوئری‌های شما اغلب مبالغ یا شمارش‌ها را برای بازه‌های بزرگ
        جمع می‌زنند و پاسخ کند است،</strong> جدول تجمیعی بسازید. این تغییر معمولاً
        یک مرتبه‌ی بزرگی در سرعت است، چون حجم خوانده‌شده چند مرتبه‌ی بزرگی کم
        می‌شود.
      </p>

      <CodeBlock
        code={metricTable}
        language="sql"
        filename="جدول متریک روزانه برای گزارش‌های بازه‌ای"
      />

      <p>
        نکته‌ی مهم این است که جدول متریک باید جمع‌پذیر باشد و از یک گزارش واقعی
        متولد شود. در درس ۶-۲ دیدیم چرا میانگین و نسبت باید به جمع و شمارش یا صورت
        و مخرج تجزیه شوند. اگر جدول متریک اشتباه طراحی شود، نه فقط سرعت را حل
        نمی‌کند، بلکه اعداد گزارش را هم ناسازگار می‌کند.
      </p>

      <p>
        <strong>سوم، اگر جدول شما پر از ستون‌های جزئیاتی است که در گزارش‌ها استفاده
        نمی‌شوند اما حجم زیادی دارند،</strong> ستون‌ها را به یک جدول همراه جدا منتقل
        کنید یا <Ltr>TTL</Ltr> جدا برایشان بگذارید تا زودتر حذف شوند.
      </p>

      <CodeBlock
        code={companionTable}
        language="sql"
        filename="تفکیک جزئیات سنگین به جدول همراه با TTL کوتاه‌تر"
      />

      <p>
        چرا این کار کمک می‌کند؟ چون جدول اصلی باریک‌تر می‌شود، فشرده‌سازی بهتری
        دارد و خواندن گزارش‌ها به ستون‌های سنگین دست نمی‌زند. جدول همراه فقط وقتی
        خوانده می‌شود که کسی واقعاً جزئیات یک تراکنش را بخواهد. <Ltr>TTL</Ltr>{' '}
        کوتاه‌تر آن هم باعث می‌شود حجم داده‌ی سنگین روی دیسک کنترل شود.
      </p>

      <Callout variant="warning" title="هر تغییر جدول را با اندازه‌گیری توجیه کنید">
        <p>
          قبل از ساختن جدول دوم یا متریک جدید، با <Ltr>system.query_log</Ltr> و{' '}
          <Ltr>EXPLAIN ESTIMATE</Ltr> نشان دهید مشکل کجا است. تغییر جدول بدون
          اندازه‌گیری فقط پیچیدگی اضافه می‌کند.
        </p>
      </Callout>

      <h2>اندازه بگیرید، حدس نزنید</h2>

      <p>
        یک هشدار: بهینه‌سازی را حدس نزنید، اندازه بگیرید. با{' '}
        <Ltr>system.query_log</Ltr> ببینید واقعاً کدام کوئری‌ها وقت و دیسک شما را
        می‌گیرند، با <Ltr>EXPLAIN ESTIMATE</Ltr> ببینید کدام شرط کار می‌کند، و بعد
        تصمیم بگیرید. در بانک آرین یک بار تیم نیمی از جدول‌های تجمیعی را بازسازی
        کرد و بعد فهمید که فقط دو تا از آن‌ها را کسی استفاده می‌کرد. کار درست این
        بود که هر جدول تجمیعی از یک گزارش واقعی متولد شود، نه از حدس.
      </p>

      <CodeBlock
        code={measureFirst}
        language="sql"
        filename="کوئری اندازه‌گیری قبل از تصمیم ساختاری"
      />

      <p>
        وقتی این کوئری را می‌بینید، دو سؤال بپرسید: آیا کوئری سنگین روی ستونی فیلتر
        می‌زند که در <Ltr>ORDER BY</Ltr> نیست؟ و آیا گزارش‌های پرتکرار بازه‌های
        بزرگ را از جدول خام جمع می‌زنند؟ پاسخ مثبت هر کدام، جدول دوم یا جدول متریک
        را توجیه می‌کند. اگر پاسخ هر دو منفی بود و فقط ستون‌های سنگین خوانده
        می‌شوند، سراغ جدول همراه یا <Ltr>SELECT</Ltr> دقیق‌تر بروید.
      </p>

      <DeepDive title="هزینه‌های پنهان جدول‌های اضافه">
        <DeepDiveSection title="هزینه‌ی درج و merge">
          <p>
            هر جدول دوم و هر <Ltr>Materialized View</Ltr> روی هر بلوک درج هزینه
            دارد. اگر ده جدول متریک داشته باشید که فقط دو تای آن‌ها استفاده می‌شود،
            هشت تای دیگر هنوز درج، فشرده‌سازی، <Ltr>merge</Ltr> و دیسک مصرف می‌کنند.
            به همین دلیل باید فهرست جدول‌های متریک را دوره‌ای بازبینی کنید و هر
            جدول بی‌استفاده را حذف کنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="حذف ایمن یک جدول متریک">
          <p>
            قبل از حذف، مطمئن شوید هیچ ویو یا داشبوردی از آن نمی‌خواند. بعد از حذف
            ویو متصل، جدول را حذف کنید. اگر بعداً دوباره لازم شد، می‌توانید از جدول
            خام و جدول‌های واقعی آن را بازسازی کنید؛ به شرطی که جدول خام هنوز نگه
            داشته شده باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="تغییر ORDER BY جدول موجود">
          <p>
            در <Ltr>ClickHouse</Ltr> نمی‌توانید <Ltr>ORDER BY</Ltr> یک جدول موجود
            را ساده عوض کنید. راه درست، ساخت جدول جدید با ترتیب جدید، پر کردن آن از
            جدول قدیم یا جدول خام، و سپس جابه‌جایی مسیر خواندن و درج است. این کار
            شبیه مهاجرت است و باید برنامه‌ریزی‌شده و با داده‌ی واقعی انجام شود.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>ساختن جدول متریک برای حدس:</strong> جدولی که کسی از آن کوئری نمی‌زند
        فقط هزینه‌ی درج و <Ltr>merge</Ltr> دارد. هر جدول متریک باید از یک گزارش
        واقعی شروع شود.
      </p>

      <p>
        <strong>تکیه بر تغییر متن کوئری:</strong> اگر فیلتر خارج از کلید مرتب‌سازی
        است، هیچ بازنویسی کوئری معجزه نمی‌کند؛ باید جدول یا <Ltr>ORDER BY</Ltr>{' '}
        عوض شود.
      </p>

      <p>
        <strong>نگه داشتن ستون‌های سنگین در جدول اصلی:</strong> جزئیاتی که در
        گزارش‌ها نیستند، جدول اصلی را پهن و کند می‌کنند؛ به جدول همراه منتقلشان
        کنید.
      </p>

      <p>
        <strong>عوض کردن ORDER BY بدون اندازه‌گیری:</strong> قبل و بعد از تغییر با{' '}
        <Ltr>EXPLAIN ESTIMATE</Ltr> و <Ltr>query_log</Ltr> مقایسه کنید تا مطمئن
        شوید تغییر واقعاً به گزارش هدف کمک کرده است.
      </p>

      <h2>جمع‌بندی فصل ششم</h2>

      <p>
        کوئری در <Ltr>ClickHouse</Ltr> درباره‌ی خواندن کمتر است، نه محاسبه‌ی
        سریع‌تر. <Ltr>SELECT *</Ltr> را کنار بگذارید، فیلترها را در{' '}
        <Ltr>WHERE</Ltr> بگذارید، <Ltr>JOIN</Ltr> را از مسیر کوئری حذف کنید و به
        جدول‌های تجمیعی تکیه کنید. <Ltr>EXPLAIN ESTIMATE</Ltr> و{' '}
        <Ltr>system.query_log</Ltr> ابزار اندازه‌گیری هستند و تصمیم نهایی معمولاً
        تغییر ساختار جدول است، نه تغییر متن کوئری.
      </p>

      <p>
        در فصل بعد سراغ عملیات، پایش و بهره‌برداری می‌رویم: دیسک، پشتیبان‌گیری،
        مقیاس‌پذیری و کلاستر. آنجا هم همین اصل برقرار است: تصمیم درست از
        اندازه‌گیری و شناخت ساختار می‌آید، نه از حدس.
      </p>
    </>
  )
}
