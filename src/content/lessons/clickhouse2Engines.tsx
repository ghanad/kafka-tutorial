import { Clickhouse2EnginesExplainer } from '../../components/simulators/Clickhouse2EnginesExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const replacingExample = `CREATE TABLE analytics.tx_status
(
    tx_id       UInt64,
    status      LowCardinality(String),
    version     UInt32,
    updated_at  DateTime
)
ENGINE = ReplacingMergeTree(version)
ORDER BY tx_id

INSERT INTO analytics.tx_status VALUES
    (100, 'pending',  1, now() - INTERVAL 5 MINUTE),
    (100, 'approved', 2, now())`

const replacingQuery = `-- قبل از merge، هر دو نسخه در جدول‌اند
SELECT tx_id, status, version
FROM analytics.tx_status
WHERE tx_id = 100
ORDER BY version`

const summingExample = `CREATE TABLE analytics.tx_minute_sum
(
    minute    DateTime,
    tx_type   LowCardinality(String),
    tx_count  UInt32,
    amount    Decimal(18, 2)
)
ENGINE = SummingMergeTree((tx_count, amount))
ORDER BY (minute, tx_type)

-- گزارش باید همیشه SUM بزند
SELECT
    minute,
    tx_type,
    sum(tx_count) AS tx_count,
    sum(amount)   AS amount
FROM analytics.tx_minute_sum
GROUP BY minute, tx_type`

const aggregatingExample = `CREATE TABLE analytics.tx_minute
(
    minute      DateTime,
    tx_type     LowCardinality(String),
    amount_sum  AggregateFunction(sum, Decimal(18, 2)),
    tx_count    AggregateFunction(sum, UInt64)
)
ENGINE = AggregatingMergeTree
ORDER BY (minute, tx_type)

CREATE MATERIALIZED VIEW analytics.tx_minute_mv
TO analytics.tx_minute AS
SELECT
    toStartOfMinute(created_at) AS minute,
    tx_type,
    sumState(amount)            AS amount_sum,
    sumState(toUInt64(1))       AS tx_count
FROM analytics.tx
GROUP BY minute, tx_type

SELECT
    minute,
    tx_type,
    sumMerge(amount_sum) AS total_amount,
    sumMerge(tx_count)   AS tx_count
FROM analytics.tx_minute
GROUP BY minute, tx_type`

const collapsingExample = `CREATE TABLE analytics.sessions
(
    session_id  UInt64,
    event       LowCardinality(String),
    sign        Int8
)
ENGINE = CollapsingMergeTree(sign)
ORDER BY session_id

-- شروع و پایان نشست
INSERT INTO analytics.sessions VALUES
    (7001, 'start', 1),
    (7001, 'end',  -1)`

export function Clickhouse2EnginesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>MergeTree</Ltr> حالت پایه است، اما چند نوع مشتق‌شده برای نیازهای واقعی
        وجود دارد که هر کدام منطق ادغام متفاوتی دارند. دانستن این خانواده، مرز بین
        طراحی تمیز و دور زدن مشکل را تعیین می‌کند. نکتهٔ مشترک همه‌شان این است که
        تصمیم‌شان را در زمان <Ltr>merge</Ltr> می‌گیرند، نه در لحظهٔ درج.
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

      <h2>ReplacingMergeTree: آخرین نسخه در زمان merge</h2>

      <p>
        اگر دادهٔ شما نسخهٔ اصلاح‌شده دارد، مثلاً وضعیت یک تراکنش اول در حالت{' '}
        <Ltr>pending</Ltr> ثبت می‌شود و بعد به <Ltr>approved</Ltr> تغییر می‌کند، این
        موتور در زمان <Ltr>merge</Ltr> ردیف‌هایی با کلید یکسان را جمع می‌کند و بر
        اساس ستون نسخه، فقط تازه‌ترین را نگه می‌دارد. اگر ستون نسخه ندهید، آخرین
        ردیف درج‌شده ملاک است؛ پس بهتر است ستون نسخه را صریح بدهید.
      </p>

      <p>
        یک نکتهٔ حیاتی: این ادغام «در نهایت» اتفاق می‌افتد، نه به محض درج. تا{' '}
        <Ltr>merge</Ltr> انجام نشود، ردیف‌های تکراری در جدول وجود دارند. پس کوئری‌ها
        یا باید با شرط آخرین نسخه بنویسند، یا از <Ltr>FINAL</Ltr> استفاده کنند که
        تضمین‌شده است اما هزینهٔ خواندن را بالا می‌برد. الگوی درست برای بانک آرین
        این بود: نتیجهٔ نهایی تحلیل‌شده را در جدول پایه نگه دارند و نسخه‌های تکراری
        را از مسیر گزارش دور نگه دارند، نه اینکه به <Ltr>FINAL</Ltr> تکیه کنند.
      </p>

      <CodeBlock
        code={replacingExample}
        language="sql"
        filename="ReplacingMergeTree با ستون نسخه"
      />

      <CodeBlock
        code={replacingQuery}
        language="sql"
        filename="تا وقتی merge نرسیده، هر دو نسخه دیده می‌شوند"
      />

      <h2>SummingMergeTree: جمع ردیف‌های هم‌کلید</h2>

      <p>
        برای جدول‌های شمارشی که هر درج یک رویداد یا مقدار عددی دارد و گزارش به جمع
        کل نیاز دارد، <Ltr>SummingMergeTree</Ltr> ردیف‌هایی با کلید یکسان را در{' '}
        <Ltr>merge</Ltr> با هم جمع می‌زند. جدول «تعداد تراکنش به تفکیک دقیقه و نوع»
        با این موتور به مرور زمان جمع می‌شود و حجمش کوچک می‌ماند.
      </p>

      <p>
        شرط لازم این است که کوئری‌ها با <Ltr>SUM</Ltr> بنویسند، چون بخش‌های
        ادغام‌نشده هنوز ردیف‌های جزئی دارند. اگر فراموش کنید <Ltr>SUM</Ltr> بزنید،
        جواب شما به این بستگی پیدا می‌کند که آیا <Ltr>merge</Ltr> تا این لحظه اجرا
        شده یا نه؛ یعنی جوابی که امروز درست است، فردا شاید نباشد.
      </p>

      <CodeBlock
        code={summingExample}
        language="sql"
        filename="SummingMergeTree برای شمارش دقیقه‌ای"
      />

      <h2>AggregatingMergeTree: تجمیع مرحله‌ای</h2>

      <p>
        این موتور حالت تعمیم‌یافتهٔ قبلی است که به جای جمع ساده، حالت‌های ترکیبی
        مانند مجموع، شمارش، کمینه و بیشینه را به صورت ستون‌های تجمیعی نگه می‌دارد و
        در <Ltr>merge</Ltr> آن‌ها را با هم ترکیب می‌کند. این پایهٔ الگوی «تجمیع
        مرحله‌ای» است: یک <Ltr>Materialized View</Ltr> دادهٔ خام را به جدول{' '}
        <Ltr>AggregatingMergeTree</Ltr> می‌ریزد و گزارش نهایی با یک{' '}
        <Ltr>SELECT</Ltr> ساده از جدول کوچک جواب می‌دهد.
      </p>

      <p>
        اینجا دو نوع تابع داریم: <Ltr>sumState</Ltr> و <Ltr>sumMerge</Ltr>. هنگام
        نوشتن، <Ltr>State-</Ltr> حالت تجمیعی را می‌سازد و هنگام خواندن،{' '}
        <Ltr>Merge-</Ltr> حالت‌ها را با هم ترکیب می‌کند. میان این دو،{' '}
        <Ltr>merge</Ltr> پس‌زمینه حالت‌های هم‌کلید را جمع می‌کند. این الگو برای
        داشبوردهای بانک آرین صرفهٔ حافظه و سرعت واقعی آورد.
      </p>

      <CodeBlock
        code={aggregatingExample}
        language="sql"
        filename="Materialized View + AggregatingMergeTree"
      />

      <h2>CollapsingMergeTree و VersionedCollapsingMergeTree</h2>

      <p>
        برای رویدادهایی که ورود و خروج دارند، مثل شروع و پایان یک نشست کاربری، این
        موتورها با یک ستون علامت مثبت و منفی ردیف‌ها را در ادغام یکدیگر را خنثی
        می‌کنند. فهمیدن اینکه اینجا ردیف «وضعیت» نیست بلکه «رویداد» است، کلید درک
        این موتور است: <Ltr>+1</Ltr> یعنی رویداد آغاز و <Ltr>-1</Ltr> یعنی رویداد
        پایان. تا وقتی <Ltr>merge</Ltr> نرسیده، برای دیدن وضعیت باید{' '}
        <Ltr>sum(sign)</Ltr> را در کوئری حساب کنید.
      </p>

      <p>
        <Ltr>VersionedCollapsingMergeTree</Ltr> یک ستون نسخه هم به همین ساختار
        اضافه می‌کند تا اگر رویدادها بی‌ترتیب رسیدند، جفت‌های هم‌نسخه درست شناسایی
        شوند و نسخهٔ جدیدتر باقی بماند. اگر با درج‌های موازی یا شبکه ممکن است ترتیب
        رویدادها به هم بخورد، این نسخه امن‌تر است.
      </p>

      <CodeBlock
        code={collapsingExample}
        language="sql"
        filename="CollapsingMergeTree برای رویدادهای شروع و پایان"
      />

      <h2>قاعدهٔ کلی</h2>

      <p>
        قاعدهٔ کلی که از تجربهٔ تیم ماند: این خانواده ابزار جمع‌وجور کردن داده در
        زمان ادغام‌اند، نه ابزار شبیه‌سازی به‌روزرسانی تراکنشی. اگر الگوی داده‌تان
        را با یکی از این‌ها طوری طراحی کنید که درج همیشه <Ltr>append</Ltr> باشد و
        منطق ادغام با منطق گزارش هم‌خوان باشد، همه‌چیز ارزان می‌شود. اگر ناچارید مدام
        به کوئری‌ها بگویید که نسخهٔ درست کدام است، طراحی را بازبینی کنید.
      </p>

      <Callout variant="warning" title="انتخاب بین موتورها">
        <p>
          نسخهٔ تازه می‌خواهید؟ <Ltr>ReplacingMergeTree</Ltr>. فقط جمع می‌خواهید؟{' '}
          <Ltr>SummingMergeTree</Ltr>. حالت‌های تجمیعی مثل میانگین و کمینه و بیشینه
          را می‌خواهید ترکیب کنید؟ <Ltr>AggregatingMergeTree</Ltr>. رویدادهای
          +/− دارید؟ <Ltr>CollapsingMergeTree</Ltr> و اگر ترتیب درج مهم نیست، نسخهٔ{' '}
          <Ltr>Versioned</Ltr>.
        </p>
      </Callout>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>تکیه بر حذف فوری تکراری‌ها:</strong> <Ltr>ReplacingMergeTree</Ltr> و{' '}
        <Ltr>SummingMergeTree</Ltr> هیچ تضمینی برای زمان <Ltr>merge</Ltr> ندارند. اگر
        کوئری شما بدون <Ltr>SUM</Ltr> یا بدون انتخاب آخرین نسخه نوشته شده، در آزمایش
        درست است و در تولید ممکن است غلط شود.
      </p>

      <p>
        <strong>استفاده از FINAL به‌عنوان ابزار بهینه‌سازی:</strong> <Ltr>FINAL</Ltr>{' '}
        را می‌توان در بعضی موارد به کار برد، اما اگر برای بیشتر گزارش‌ها لازم شد،
        یعنی منطق گزارش را به مکانیزم ادغام گره زده‌اید. جدول تجمیعی یا جدول پایه
        تمیزتر است.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        خانوادهٔ <Ltr>MergeTree</Ltr> شامل موتورهایی است که هر کدام در زمان{' '}
        <Ltr>merge</Ltr> یک نوع جمع‌وجور کردن انجام می‌دهند: نگه داشتن آخرین نسخه،
        جمع عددی، ترکیب حالت‌های تجمیعی و خنثی کردن رویدادهای +/−. همهٔ آن‌ها با
        درج <Ltr>append</Ltr> و گزارش سازگار کار می‌کنند و جای <Ltr>UPDATE</Ltr>{' '}
        تراکنشی را نمی‌گیرند. در درس بعد سراغ ابزارهای حذف و تغییر داده می‌رویم:{' '}
        <Ltr>TTL</Ltr> و <Ltr>mutation</Ltr>.
      </p>
    </>
  )
}
