import { Clickhouse2PartsExplainer } from '../../components/simulators/Clickhouse2PartsExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createTable = `CREATE TABLE analytics.tx
(
    id          UInt64,
    branch      UInt16,
    tx_type     LowCardinality(String),
    amount      Decimal(18, 2),
    created_at  DateTime,
    date        Date,
    closed_at   Nullable(DateTime)
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(date)
ORDER BY (branch, date, tx_type)`

const describeTable = `DESCRIBE TABLE analytics.tx`

const partsQuery = `SELECT
    name,
    rows,
    granules,
    formatReadableSize(bytes_on_disk) AS size
FROM system.parts
WHERE table = 'tx' AND active
ORDER BY name`

const batchInsert = `INSERT INTO analytics.tx
    (id, branch, tx_type, amount, created_at, date, closed_at)
SELECT
    number,
    1,
    'card',
    toDecimal64(125000, 2),
    now(),
    today(),
    NULL
FROM numbers(1000)`

export function Clickhouse2FirstTableContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        حالا همهٔ تصمیم‌ها را روی هم بگذاریم. جدول تراکنش‌ها در بانک آرین این‌طور
        تعریف شد: موتور <Ltr>MergeTree</Ltr>، کلید مرتب‌سازی شامل شعبه و تاریخ و
        نوع تراکنش، پارتیشن ماهانه بر اساس تاریخ، و ستون‌هایی با نوع‌های دقیق. مبلغ{' '}
        <Ltr>Decimal</Ltr> شد، ستون‌های تکراری <Ltr>LowCardinality</Ltr> شدند و از{' '}
        <Ltr>Nullable</Ltr> جز یک مورد استفاده نشد.
      </p>

      <h2>تعریف جدول تراکنش‌ها</h2>

      <CodeBlock
        code={createTable}
        language="sql"
        filename="analytics.tx — جدول تراکنش‌های بانک آرین"
      />

      <p>
        بعد از ساخت جدول، تیم بانک دو بررسی انجام داد: یکی بررسی ساختار ستون‌ها
        با <Ltr>DESCRIBE TABLE</Ltr> و دیگری نگاه کردن به{' '}
        <Ltr>system.parts</Ltr> بعد از درج دسته‌ای. نمودار تعاملی زیر همین دو
        بررسی و پشت صحنهٔ ساخت <Ltr>part</Ltr>ها و <Ltr>merge</Ltr> را نشان
        می‌دهد.
      </p>

      <Clickhouse2PartsExplainer />

      <p>
        در گام‌های ۲ تا ۴ نمودار، هر درج یک <Ltr>part</Ltr> می‌سازد و بعد{' '}
        <Ltr>merge</Ltr> پس‌زمینه آن‌ها را ادغام می‌کند؛ گام ۵ نشان می‌دهد چرا درج
        ردیف‌به‌ردیف به هشدار <Ltr>Too many parts</Ltr> می‌رسد.
      </p>

      <h2>بررسی ساختار با DESCRIBE TABLE</h2>

      <p>
        اول، <Ltr>DESCRIBE TABLE</Ltr> را اجرا کردند و نوع هر ستون را بررسی
        کردند. این کار به نظر ابتدایی می‌آید اما صرفه‌جویی در وقت واقعی است؛ اگر
        مبلغ <Ltr>Decimal(18, 2)</Ltr> نباشد، بعداً در گزارش‌ها معلوم می‌شود.
        کلاینت هم همین ساختار را در <Ltr>system.columns</Ltr> نگه می‌دارد که برای
        مستندسازی خودکار طرح داده مفید است.
      </p>

      <CodeBlock code={describeTable} language="sql" filename="clickhouse-client" />

      <h2>نگاه به system.parts</h2>

      <p>
        دوم، به <Ltr>system.parts</Ltr> نگاه کردند. این جدول سیستمی برای هر{' '}
        <Ltr>part</Ltr> اطلاعاتی مثل نام، تعداد ردیف، تعداد گرنول، اندازهٔ فشرده و
        بازنشده، و بازهٔ مقادیر کلید مرتب‌سازی را نشان می‌دهد. دیدن این جدول برای
        فهم <Ltr>ClickHouse</Ltr> بسیار ارزشمند است، چون متوجه می‌شوید جدولتان
        روی دیسک یک شیء واحد نیست؛ مجموعه‌ای از <Ltr>part</Ltr>هاست که هر کدام
        بازه‌ای از کلید را پوشش می‌دهد. بعد از هر درج، یک <Ltr>part</Ltr> جدید
        اضافه می‌شود و حلقهٔ <Ltr>merge</Ltr> در پس‌زمینه آن‌ها را ادغام می‌کند.
      </p>

      <CodeBlock code={partsQuery} language="sql" filename="clickhouse-client" />

      <h2>درج دسته‌ای، نه ردیف‌به‌ردیف</h2>

      <p>
        برای درج داده، تیم بانک از <Ltr>INSERT</Ltr> استفاده کرد و داده را به صورت
        دسته‌ای و در چند دستور وارد کرد، نه ردیف‌به‌ردیف. درج یک ردیف در هر دستور
        باعث می‌شود <Ltr>ClickHouse</Ltr> برای هر ردیف یک <Ltr>part</Ltr> بسازد،
        <Ltr>merge</Ltr>ها از کار عقب بمانند و هشدار <Ltr>Too many parts</Ltr>{' '}
        بگیرید. حداقل هزار ردیف در هر درج یک قاعدهٔ سرانگشتی خوب است.
      </p>

      <CodeBlock code={batchInsert} language="sql" filename="درج دسته‌ای ۱۰۰۰ ردیفی" />

      <h2>جمع‌بندی فصل</h2>

      <p>
        در <Ltr>ClickHouse</Ltr> طرح داده سه تصمیم کلیدی دارد: نوع ستون‌ها،{' '}
        <Ltr>ORDER BY</Ltr> و <Ltr>PARTITION BY</Ltr>. این سه، سرنوشت سرعت و
        هزینهٔ کوئری‌های شما را برای ماه‌ها تعیین می‌کنند. تغییر آن‌ها بعد از پر
        شدن جدول ممکن است، اما همیشه با هزینه است. در فصل چهارم سراغ قلب موتور
        ذخیره‌سازی می‌رویم: <Ltr>MergeTree</Ltr>، نحوهٔ درج، جداسازی{' '}
        <Ltr>part</Ltr>ها، و آنچه در حلقهٔ <Ltr>merge</Ltr> اتفاق می‌افتد.
      </p>

      <Callout variant="tip" title="سه سؤال قبل از ساخت هر جدول">
        <p>
          نوع دقیق هر ستون چیست؟ کوئری‌ها بیشتر روی کدام پیشوند فیلتر می‌زنند؟ داده
          را با چه واحد زمانی و با چه سیاست نگهداری حذف می‌کنیم؟
        </p>
      </Callout>
    </>
  )
}
