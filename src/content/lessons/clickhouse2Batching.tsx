import { Clickhouse2BatchingExplainer } from '../../components/simulators/Clickhouse2BatchingExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const badLoop = `while read -r row; do
  clickhouse-client --query "INSERT INTO analytics.tx VALUES ($row)"
done < rows.txt`

const goodStream = `clickhouse-client --query "INSERT INTO analytics.tx FORMAT TabSeparated" < tx.tsv

# یا با قالب بومی و بدون تبدیل اضافه
clickhouse-client --query "INSERT INTO analytics.tx FORMAT Native" < tx.native

# یا یک دستهٔ درشت از فایل Parquet
clickhouse-client --query "INSERT INTO analytics.tx FORMAT Parquet" < tx.parquet`

const batchFromNumbers = `INSERT INTO analytics.tx
    (id, branch, tx_type, amount, created_at, date, closed_at)
SELECT
    number,
    1,
    'card',
    toDecimal64(125000, 2),
    now(),
    today(),
    NULL
FROM numbers(100000)`

export function Clickhouse2BatchingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        راحت‌ترین راه خراب کردن یک جدول <Ltr>ClickHouse</Ltr>، درج ردیف‌به‌ردیف است.
        هر <Ltr>INSERT</Ltr> جداگانه یک <Ltr>part</Ltr> می‌سازد. اگر برنامهٔ شما هزار
        بار در ثانیه یک ردیف بفرستد، در یک ساعت چند میلیون <Ltr>part</Ltr> خواهید
        داشت. حلقهٔ <Ltr>merge</Ltr> نمی‌تواند با این سرعت بخش بسازد و ادغام کند؛ به
        یک حدی می‌رسید که سرور درج جدید را با خطای <Ltr>Too many parts</Ltr> رد
        می‌کند تا از خودش محافظت کند.
      </p>

      <p>
        نمودار تعاملی زیر مسیر خراب شدن یک جدول با درج ردیف‌به‌ردیف و بعد مسیر درست
        با بافر و دسته‌های درشت را کنار هم می‌گذارد.
      </p>

      <Clickhouse2BatchingExplainer />

      <p>
        در گام ۴ نمودار، بافر ۶۰ ثانیه‌ای نرخ ۱۰۰۰ ردیف در ثانیه را به دسته‌های
        ۶۰٬۰۰۰ ردیفی تبدیل می‌کند: ۶۰ <Ltr>part</Ltr> در ساعت به‌جای ۳.۶ میلیون. گام
        ۶ هم نشان می‌دهد چرا این خطا ترمز است، نه باگ.
      </p>

      <h2>خطای Too many parts ترمز است، نه نقص</h2>

      <p>
        این خطا وقتی رخ می‌دهد که تعداد بخش‌های فعال یک پارتیشن از آستانه‌های سرور
        بگذرد. <Ltr>ClickHouse</Ltr> ابتدا درج را کند می‌کند و بعد از عبور از حد
        دوم، درج را کامل رد می‌کند تا دیسک، حافظه و زمان کوئری از کنترل خارج نشود.
        راه‌حل رفع علت است، نه بالا بردن آستانه: آستانه‌ها ترمز را شل می‌کنند، اما
        چیزی را که باعث رشد صف بخش‌ها شده از بین نمی‌برند.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          دیدن <Ltr>Too many parts</Ltr> و بالا بردن <Ltr>parts_to_delay_insert</Ltr>{' '}
          یا <Ltr>parts_to_throw_insert</Ltr> بدون تغییر الگوی درج. با این کار فقط
          مشکل را چند دقیقه عقب می‌اندازید و سرور را به سمت مصرف دیسک و حافظهٔ بیشتر
          می‌برید.
        </p>
      </Callout>

      <h2>قاعدهٔ سرانگشتی درج دسته‌ای</h2>

      <p>
        قاعدهٔ سرانگشتی تیم بانک آرین این شد: هر درج دسته‌ای با حداقل ۱۰٬۰۰۰ ردیف و
        ترجیحاً بین ۱۰۰٬۰۰۰ تا ۱٬۰۰۰٬۰۰۰ ردیف انجام شود و تعداد درج‌های هم‌زمان روی
        یک جدول از حالت چندتای محدودی فراتر نرود. دادهٔ ورودی در سمت تولیدکننده یا
        در یک لایهٔ میانی بافر می‌شود و بعد به صورت بلاک‌های درشت تحویل داده
        می‌شود.
      </p>

      <p>
        اگر منبع داده جریانی و ریزدانه است، مثلاً رویدادهایی که تک‌تک می‌رسند، باید
        یک بافر بین آن و <Ltr>ClickHouse</Ltr> گذاشت. در فصل پنجم این را با جدول{' '}
        <Ltr>Kafka</Ltr> و <Ltr>Materialized View</Ltr> عملی می‌بینیم؛ اما ایده
        همین‌جا ساده است: جمع کردن ریزها تا رسیدن به یک بلاک معنادار.
      </p>

      <h2>دو نکتهٔ ظریف</h2>

      <p>
        <strong>درج‌های هم‌زمان:</strong> تا وقتی تعدادشان منطقی باشد مشکلی ندارند؛{' '}
        <Ltr>ClickHouse</Ltr> خودش درج‌های موازی را به بخش‌های جدا تبدیل می‌کند و{' '}
        <Ltr>merge</Ltr> بعداً آن‌ها را جمع می‌کند. مشکل جایی شروع می‌شود که ده‌ها یا
        صدها <Ltr>INSERT</Ltr> هم‌زمان روی یک جدول باز بمانند.
      </p>

      <p>
        <strong>اندازهٔ خیلی بزرگ هم بهینه نیست:</strong> درج چند ده میلیون ردیف در
        یک دستور، حافظهٔ سرور را موقتاً بالا می‌برد و اگر شکست بخورد، کل دسته از نو
        لازم است. بازهٔ ۱۰۰٬۰۰۰ تا ۱٬۰۰۰٬۰۰۰ ردیف، نقطهٔ شیرین معمول است.
      </p>

      <CodeBlock
        code={batchFromNumbers}
        language="sql"
        filename="یک دستهٔ ۱۰۰٬۰۰۰ ردیفی در یک INSERT"
      />

      <h2>اشتباه رایج: حلقهٔ INSERT به ازای هر ردیف</h2>

      <p>
        یک اشتباه رایج در اسکریپت‌ها این است که برای هر ردیف یک{' '}
        <Ltr>INSERT ... VALUES</Ltr> جدا اجرا شود. این الگو در آزمایش بی‌خطر است و در
        تولید فاجعه. همیشه داده را در فایل با قالب <Ltr>TabSeparated</Ltr> یا{' '}
        <Ltr>Parquet</Ltr> یا <Ltr>Native</Ltr> بریزید و با یک <Ltr>INSERT</Ltr> از
        فایل، یا از طریق ابزار <Ltr>clickhouse-client</Ltr> با ورودی استریم، یک‌جا
        بفرستید.
      </p>

      <CodeBlock
        code={badLoop}
        language="bash"
        filename="بد: یک INSERT برای هر ردیف"
      />

      <CodeBlock
        code={goodStream}
        language="bash"
        filename="خوب: یک فایل و یک INSERT"
      />

      <p>
        قالب <Ltr>Native</Ltr> کمترین تبدیل را دارد چون همان قالب داخلی{' '}
        <Ltr>ClickHouse</Ltr> است. <Ltr>TabSeparated</Ltr> برای فایل‌های متنی ساده
        و <Ltr>Parquet</Ltr> برای فایل‌هایی که از پشتهٔ داده آمده‌اند مناسب است؛
        مهم این است که یک دسته در یک درخواست برسد.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        هر <Ltr>INSERT</Ltr> حداقل یک <Ltr>part</Ltr> می‌سازد؛ پس درج ردیف‌به‌ردیف
        تعداد بخش‌ها را منفجر می‌کند و <Ltr>merge</Ltr> از آن عقب می‌ماند. دسته‌های
        درشت و کم‌تعداد، بافر در سمت تولیدکننده و ارسال از فایل یا استریم، الگوی
        درست است. در درس بعد سراغ خانوادهٔ <Ltr>MergeTree</Ltr> می‌رویم؛ موتورهایی
        که منطق ادغام را برای نیازهای خاص تغییر می‌دهند.
      </p>
    </>
  )
}
