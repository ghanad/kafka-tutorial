import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const connectCommands = `clickhouse-client

# اگر کاربر پیش‌فرض رمز دارد:
clickhouse-client --password`

const everydayQueries = `SHOW DATABASES;
SHOW TABLES;
DESCRIBE TABLE system.parts;
SELECT * FROM system.databases LIMIT 5;
SELECT * FROM system.tables LIMIT 5;
SELECT * FROM system.parts LIMIT 5;`

const formatQueries = `SELECT 1 FORMAT JSONEachRow;
SELECT 1 FORMAT CSV;`

const fileQuery = `clickhouse-client --queries-file report.sql`

export function Clickhouse2ClientContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>clickhouse-client</Ltr> یک برنامه‌ی خط فرمان است که با پروتکل بومی
        به سرور وصل می‌شود. اجرای آن با نام کلاینت و بدون آرگومان به سرور محلی
        وصل می‌شود. اگر کاربر پیش‌فرض رمز دارد، با سوییچ مربوطه رمز می‌دهید. در{' '}
        <Ltr>Docker</Ltr>، با <Ltr>exec</Ltr> وارد کانتینر می‌شوید و همین دستور
        را اجرا می‌کنید.
      </p>

      <CodeBlock code={connectCommands} language="bash" filename="terminal" />

      <h2>semicolon و رفتار کلاینت</h2>

      <p>
        شاید مهم‌ترین چیزی که تازه‌کارها یاد می‌گیرند این است که{' '}
        <Ltr>ClickHouse</Ltr> شبیه <Ltr>psql</Ltr> نیست. یک تفاوت ظاهری مهم،
        پایان دستور است. دستورهای <Ltr>SQL</Ltr> باید با <Ltr>semicolon</Ltr>{' '}
        تمام شوند و کلاینت تا <Ltr>semicolon</Ltr> را نبیند، دستور را اجرا
        نمی‌کند. این باعث می‌شود وقتی یک کوئری طولانی نیمه‌کاره نوشته شود، خروجی
        منتظر بماند و کاربر فکر کند گیر کرده است. راه‌حل، نوشتن چندخطی در یک
        اسکریپت یا فایل است.
      </p>

      <h2>دستورهای روزمره و قالب خروجی</h2>

      <p>
        دستورات پایه‌ای که هر روز استفاده می‌کنید این‌ها هستند.{' '}
        <Ltr>SHOW DATABASES</Ltr> برای دیدن دیتابیس‌ها، <Ltr>SHOW TABLES</Ltr>{' '}
        برای دیدن جدول‌ها، <Ltr>DESCRIBE TABLE</Ltr> برای دیدن ساختار و نوع
        ستون‌ها، و <Ltr>SELECT</Ltr> برای خواندن داده. برای دیدن جدول‌های سیستمی
        که بعداً در مانیتورینگ به آن‌ها برمی‌گردیم، از{' '}
        <Ltr>system.databases</Ltr> و <Ltr>system.tables</Ltr> و{' '}
        <Ltr>system.parts</Ltr> استفاده می‌کنیم. همین{' '}
        <Ltr>system.parts</Ltr> در فصل چهارم وقتی درباره‌ی <Ltr>merge</Ltr> حرف
        می‌زنیم دوباره می‌آید و بسیار مفید است.
      </p>

      <CodeBlock code={everydayQueries} language="sql" filename="clickhouse-client" />

      <p>
        نکته‌ی مهم درباره‌ی خروجی: <Ltr>ClickHouse</Ltr> خروجی را در قالب پیش‌فرض{' '}
        <Ltr>TabSeparated</Ltr> نشان می‌دهد اما از قالب‌های دیگر هم پشتیبانی
        می‌کند. با نوشتن <Ltr>FORMAT</Ltr> در انتهای کوئری می‌توانید قالب را
        مشخص کنید. برای دیدن سریع داده، <Ltr>JSONEachRow</Ltr> خواناست؛ برای
        انتقال به فایل، <Ltr>CSV</Ltr> یا <Ltr>Parquet</Ltr> مفید است. در محیط
        اسکریپت‌های خودکار، همیشه قالب را مشخص کنید تا برنامه‌ی مقصد وابسته به
        قالب پیش‌فرض نباشد.
      </p>

      <CodeBlock code={formatQueries} language="sql" filename="clickhouse-client" />

      <h2>عادت‌های خوب</h2>

      <p>
        چند عادت خوب که تیم از همان روز اول گذاشت. همیشه با محدود کردن تعداد
        ردیف کار کنید، چون کوئری بدون <Ltr>LIMIT</Ltr> روی جدولی که تازه ساخته
        شده بی‌خطر است اما روی جدول بزرگ می‌تواند کل حافظه را بخورد. همیشه
        دیتابیس مقصد را مشخص کنید تا در دیتابیس پیش‌فرض گم نشوید. و برای بررسی
        سرعت یک کوئری، زمان اجرا را در خروجی ببینید؛ کلاینت به‌صورت پیش‌فرض زمان
        اجرا و تعداد ردیف خوانده‌شده را نشان می‌دهد و همین دو عدد در بهینه‌سازی
        خیلی به کار می‌آید.
      </p>

      <Callout variant="tip" title="کوئری‌های طولانی را در فایل بنویسید">
        <p>
          دستورها را در یک فایل اسکریپت بگذارید و با{' '}
          <Ltr>--queries-file</Ltr> اجرا کنید تا نه منتظر <Ltr>semicolon</Ltr>{' '}
          بمانید و نه خواندن کوئری چندخطی سخت شود.
        </p>
      </Callout>

      <CodeBlock code={fileQuery} language="bash" filename="terminal" />

      <p>
        حالا که سرور بالاست و کلاینت کار می‌کند، نوبت به مهم‌ترین بخش می‌رسد:
        مدل داده. در فصل سوم می‌بینیم چه نوع داده‌هایی داریم، چرا{' '}
        <Ltr>Nullable</Ltr> گران است، مفهوم <Ltr>primary key</Ltr> در{' '}
        <Ltr>ClickHouse</Ltr> با آنچه تا حالا می‌شناختید چه تفاوتی دارد، و ترتیب
        مرتب‌سازی چطور روی سرعت کوئری اثر می‌گذارد.
      </p>
    </>
  )
}
