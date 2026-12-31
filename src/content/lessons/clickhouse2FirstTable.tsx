import { Clickhouse2PartsExplainer } from '../../components/simulators/Clickhouse2PartsExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const createTable = `CREATE DATABASE IF NOT EXISTS analytics;

CREATE TABLE analytics.tx
(
    tx_id        UInt64,
    revision     UInt64,
    tx_time      DateTime('Asia/Tehran'),
    tx_date      Date,
    branch       LowCardinality(String),
    channel      LowCardinality(String),
    tx_type      LowCardinality(String),
    amount       Decimal(18, 2),
    customer_id  UInt64,
    status       LowCardinality(String),
    ingested_at  DateTime('Asia/Tehran')
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(ingested_at)
ORDER BY (branch, tx_date, tx_type)`

const describeTable = `DESCRIBE TABLE analytics.tx;`

const partsQuery = `SELECT
    partition,
    name,
    rows,
    marks,
    formatReadableSize(bytes_on_disk) AS size
FROM system.parts
WHERE database = 'analytics' AND table = 'tx' AND active
ORDER BY name;`

const batchInsert = `INSERT INTO analytics.tx
    (tx_id, revision, tx_time, tx_date, branch, channel,
     tx_type, amount, customer_id, status, ingested_at)
SELECT
    number,
    1,
    now(),
    today(),
    'central',
    'branch',
    'card',
    toDecimal64(125000, 2),
    number + 1,
    'success',
    now()
FROM numbers(1000);`

export function Clickhouse2FirstTableContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        حالا تصمیم‌های این فصل را روی هم می‌گذاریم. جدول زیر یک{' '}
        <strong>نسخهٔ آموزشی ساده‌شده</strong> است تا اصول طراحی را یک‌جا ببینیم؛ در
        معماری نهایی پروژه، رویدادهای نسخه‌دار تاریخچه و جدول‌های سرویس‌شده که
        کنترل‌شده از تاریخچه بازسازی می‌شوند از هم جدا هستند و قواعد آخرین وضعیت و
        حذف در فصل‌های بعد می‌آید. با این حال همین اصول روی جدول تاریخچه هم برقرار
        است: مبلغ <Ltr>Decimal(18, 2)</Ltr>، زمان با منطقهٔ زمانی صریح{' '}
        <Ltr>Asia/Tehran</Ltr>، ستون‌های کم‌تعداد <Ltr>LowCardinality</Ltr>، شناسهٔ
        داخلی <Ltr>customer_id</Ltr> به‌جای کد ملی، پارتیشن ماهانه روی زمان ورود
        تغییرناپذیر، و مرتب‌سازی شعبه‌محور برای گزارش‌های اصلی.
      </p>

      <h2>تعریف جدول آموزشی تراکنش‌ها</h2>

      <p>
        دو دستور زیر به‌ترتیب اجرا می‌شوند: اول دیتابیس ساخته می‌شود و بعد جدول در
        آن. اگر دیتابیس از قبل باشد، <Ltr>IF NOT EXISTS</Ltr> خطا نمی‌دهد. ستون{' '}
        <Ltr>status</Ltr> وضعیت‌های پنج‌گانهٔ سناریو (در انتظار، موفق، ناموفق،
        برگشت‌خورده، حذف‌شده) را نگه می‌دارد و <Ltr>revision</Ltr> نسخهٔ رویداد را
        نشان می‌دهد؛ منطق انتخاب آخرین نسخهٔ معتبر در فصل‌های بعد توضیح داده می‌شود.
        در این جدول از <Ltr>Nullable</Ltr> استفاده نشد چون همهٔ ستون‌ها برای هر ردیف
        مقدار مشخص دارند؛ اگر ستونی واقعاً سه‌حالتی شود، تصمیم درس <Ltr>Nullable</Ltr>{' '}
        را اعمال می‌کنیم. <Ltr>tx_date</Ltr> روز کسب‌وکار در تقویم تهران است و در
        قرارداد ورود از <Ltr>tx_time</Ltr> مشتق می‌شود؛ اگر بعداً اصلاح شود، منطق
        گزارش باید هر دو محدودهٔ قدیم و جدید را در نظر بگیرد.
      </p>

      <CodeBlock
        code={createTable}
        language="sql"
        filename="analytics.tx — جدول آموزشی ساده‌شده"
      />

      <p>
        بعد از ساخت جدول، تیم بانک دو بررسی انجام داد: بررسی ساختار ستون‌ها با{' '}
        <Ltr>DESCRIBE TABLE</Ltr> و نگاه کردن به <Ltr>system.parts</Ltr> بعد از درج
        دسته‌ای. نمودار تعاملی زیر همین دو بررسی و پشت صحنهٔ ساخت{' '}
        <Ltr>part</Ltr>ها و <Ltr>merge</Ltr> را نشان می‌دهد.
      </p>

      <Clickhouse2PartsExplainer />

      <p>
        در گام‌های ۲ تا ۴ نمودار، هر درج یک <Ltr>part</Ltr> می‌سازد و بعد{' '}
        <Ltr>merge</Ltr> پس‌زمینه آن‌ها را ادغام می‌کند؛ گام‌های ۵ و ۶ نشان می‌دهند
        چرا درج ردیف‌به‌ردیف به هشدار <Ltr>Too many parts</Ltr> می‌رسد و گام‌های آخر
        خروجی <Ltr>system.parts</Ltr> و <Ltr>DESCRIBE TABLE</Ltr> را مرور می‌کنند.
      </p>

      <h2>بررسی ساختار با DESCRIBE TABLE</h2>

      <p>
        اول، <Ltr>DESCRIBE TABLE</Ltr> را اجرا کردند و نوع هر ستون را بررسی کردند.
        این کار به نظر ابتدایی می‌آید اما صرفه‌جویی در وقت واقعی است؛ اگر مبلغ
        <Ltr>Decimal(18, 2)</Ltr> نباشد یا ستون زمان منطقهٔ زمانی صریح نداشته باشد،
        بعداً در گزارش‌ها معلوم می‌شود. ساختار جدول در جدول سیستمی{' '}
        <Ltr>system.columns</Ltr> هم دیده می‌شود که برای مستندسازی خودکار طرح داده
        مفید است.
      </p>

      <CodeBlock code={describeTable} language="sql" filename="clickhouse-client" />

      <h2>نگاه به system.parts</h2>

      <p>
        دوم، به <Ltr>system.parts</Ltr> نگاه کردند. این جدول سیستمی برای هر{' '}
        <Ltr>part</Ltr> اطلاعاتی مثل نام، پارتیشن، تعداد ردیف، تعداد نشانگرها
        (<Ltr>marks</Ltr> که تعداد گرنول‌ها را نشان می‌دهد)، اندازهٔ فشرده و
        بازنشده و بازهٔ مقادیر کلید مرتب‌سازی را نشان می‌دهد. دیدن این جدول برای
        فهم <Ltr>ClickHouse</Ltr> ارزشمند است، چون متوجه می‌شوید جدولتان روی دیسک
        یک شیء واحد نیست؛ مجموعه‌ای از <Ltr>part</Ltr>هاست که هر کدام بخشی از
        داده را پوشش می‌دهد. بعد از هر درج، یک <Ltr>part</Ltr> جدید اضافه می‌شود و
        حلقهٔ <Ltr>merge</Ltr> در پس‌زمینه آن‌ها را ادغام می‌کند.
      </p>

      <CodeBlock code={partsQuery} language="sql" filename="clickhouse-client" />

      <h2>درج دسته‌ای، نه ردیف‌به‌ردیف</h2>

      <p>
        برای درج داده، تیم بانک از <Ltr>INSERT</Ltr> استفاده کرد و داده را به صورت
        دسته‌ای و در چند دستور وارد کرد، نه ردیف‌به‌ردیف. درج یک ردیف در هر دستور
        باعث می‌شود <Ltr>ClickHouse</Ltr> برای هر ردیف یک <Ltr>part</Ltr> بسازد،
        <Ltr>merge</Ltr>ها از کار عقب بمانند و هشدار <Ltr>Too many parts</Ltr>{' '}
        بگیرید. دسته‌های چند هزار ردیفی در این سناریو یک قاعدهٔ سرانگشتی خوب است،
        ولی اندازهٔ دقیق را بر اساس عرض ردیف، تعداد <Ltr>part</Ltr>های فعال و
        ظرفیت <Ltr>merge</Ltr> اندازه‌گیری کنید، نه یک عدد ثابت.
      </p>

      <CodeBlock code={batchInsert} language="sql" filename="درج دسته‌ای ۱۰۰۰ ردیفی" />

      <DeepDive title="نکته‌های بررسی جدول تازه">
        <DeepDiveSection title="چرا فیلتر database را در system.parts گذاشتیم؟">
          <p>
            نام جدول به‌تنهایی در چند دیتابیس می‌تواند تکراری باشد؛ اضافه کردن{' '}
            <Ltr>database = &apos;analytics&apos;</Ltr> و{' '}
            <Ltr>active</Ltr> خروجی را به بخش‌های فعال همین جدول محدود می‌کند.
            <Ltr>part</Ltr>های غیرفعال بعد از <Ltr>merge</Ltr> ممکن است تا پایان
            خواننده‌های قبلی روی دیسک بمانند و نباید در محاسبهٔ حجم فعال شمرده شوند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="marks و گرنول">
          <p>
            <Ltr>marks</Ltr> تعداد نشانگرهای ایندکس اولیه را نشان می‌دهد که با تعداد
            گرنول‌ها در آن <Ltr>part</Ltr> متناظر است؛ گرنول واقعی معمولاً ۸۱۹۲ ردیف
            است، پس یک <Ltr>part</Ltr> هزار ردیفی یک گرنول دارد و <Ltr>marks</Ltr>{' '}
            آن یک است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <Callout variant="tip" title="سه سؤال قبل از ساخت هر جدول">
        <p>
          نوع دقیق هر ستون و منطقهٔ زمانی چیست؟ کوئری‌ها بیشتر روی کدام پیشوند فیلتر
          می‌زنند؟ داده را با چه واحد زمانی، با کدام زمان تغییرناپذیر و با چه سیاست
          نگهداری حذف می‌کنیم؟
        </p>
      </Callout>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>ساخت جدول بدون دیتابیس یا با ترتیب نادرست:</strong> دستور
        <Ltr>CREATE DATABASE</Ltr> باید قبل از <Ltr>CREATE TABLE</Ltr> اجرا شود و
        هر دستور جداکنندهٔ روشن داشته باشد.
      </p>

      <p>
        <strong>پارتیشن روی تاریخ قابل اصلاح:</strong> اگر <Ltr>tx_date</Ltr> بعداً
        تغییر کند، پارتیشن بر اساس آن اصلاح بین دو پارتیشن و حذف زودهنگام ردیف
        دیررس می‌سازد؛ زمان ورود تغییرناپذیر انتخاب امن‌تری است.
      </p>

      <p>
        <strong>درج ردیف‌به‌ردیف و انبوه parts:</strong> درج تک‌ردیفی، تعداد{' '}
        <Ltr>part</Ltr>ها را بالا می‌برد و به <Ltr>Too many parts</Ltr> می‌رسد؛
        دسته‌بندی و پایش <Ltr>system.parts</Ltr> را جدی بگیرید.
      </p>

      <p>
        <strong>کپی کردن کد ملی در جدول تحلیلی:</strong> برای گزارش مشتری از{' '}
        <Ltr>customer_id</Ltr> پایدار استفاده کنید و نگاشت حساس را در سرویس هویت
        محدود نگه دارید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        در <Ltr>ClickHouse</Ltr> طرح داده سه تصمیم کلیدی دارد: نوع ستون‌ها،{' '}
        <Ltr>ORDER BY</Ltr> و <Ltr>PARTITION BY</Ltr>. این سه، سرعت و هزینهٔ
        کوئری‌ها و نگهداری را برای ماه‌ها تعیین می‌کنند، ولی حکم همیشگی نیستند:
        تغییر <Ltr>ORDER BY</Ltr> یا <Ltr>PARTITION BY</Ltr> بعد از پر شدن جدول
        نیازمند بازنویسی و برنامهٔ مهاجرت است. در فصل چهارم سراغ قلب موتور
        ذخیره‌سازی می‌رویم: <Ltr>MergeTree</Ltr>، نحوهٔ درج، جداسازی{' '}
        <Ltr>part</Ltr>ها، و آنچه در حلقهٔ <Ltr>merge</Ltr> اتفاق می‌افتد.
      </p>

      <h2>مسئلهٔ تصمیم‌گیری فصل</h2>

      <p>
        تیم گزارش می‌گوید گزارش سراسری تاریخ‌محور کند شده و پیشنهاد می‌کند دو کار
        انجام شود: <Ltr>ORDER BY</Ltr> جدول موجود از{' '}
        <Ltr>(branch, tx_date, tx_type)</Ltr> به <Ltr>(tx_date, branch)</Ltr> عوض
        شود و پارتیشن روزانه روی <Ltr>tx_date</Ltr> گذاشته شود تا گزارش‌ها سریع‌تر
        شوند و حذف دادهٔ قدیمی راحت‌تر باشد. شما به‌عنوان مدیر فنی چه تصمیمی
        می‌گیرید و برای تصمیم به چه اطلاعاتی نیاز دارید؟
      </p>

      <DeepDive title="پاسخ نمونهٔ استدلالی">
        <p>
          پاسخ کوتاه: هر دو پیشنهاد را فعلاً متوقف می‌کنم و اول اندازه‌گیری و روشن
          کردن نیازها را می‌خواهم. حداقل اطلاعات لازم این‌هاست: سهم گزارش‌های
          شعبه‌محور و تاریخ‌محور از بار، هدف زمانی هر کدام، حجم فعلی و رشد داده،
          نرخ اصلاح <Ltr>tx_date</Ltr>، مدت نگهداری موردنیاز و نسخهٔ مستقر
          <Ltr>ClickHouse</Ltr>.
        </p>
        <p>
          برای <Ltr>ORDER BY</Ltr>: اگر گزارش‌های شعبه‌محور همچنان پرتکرارند و گزارش
          تاریخ‌محور شبانه در پنجرهٔ مجاز تمام می‌شود، گزینهٔ «فعلاً تغییر ندهیم»
          کم‌هزینه‌ترین است. اگر اندازه‌گیری نشان داد گزارش تاریخ‌محور از هدف زمانی
          خارج شده، به‌جای بازنویسی کل جدول اصلی، جدول دوم تاریخ‌محور را از تاریخچه
          یا جدول موجود می‌سازیم و مسیر همان گزارش را به آن می‌دهیم؛ یا اگر نسخهٔ
          مستقر <Ltr>Projection</Ltr> را پایدار بداند و محدودیت‌هایش با نیاز ما
          سازگار باشد، آن را بررسی می‌کنیم. هزینهٔ هر دو (فضای اضافه، نوشتن و
          بازسازی) و گزینهٔ تغییر کلید (بازنویسی، دو نسخه روی دیسک و پنجرهٔ
          مهاجرت) را در تصمیم می‌آوریم.
        </p>
        <p>
          برای پارتیشن: پارتیشن روزانه به‌خودی‌خود گزارش را سریع نمی‌کند و تعداد
          پارتیشن‌ها را زیاد می‌کند؛ فقط وقتی گزارش روی کلید پارتیشن فیلتر کند
          <Ltr>pruning</Ltr> می‌دهد. پارتیشن روی <Ltr>tx_date</Ltr> هم با اصلاح تاریخ کسب‌وکار
          خطر جابه‌جایی بین پارتیشن و حذف زودهنگام را دارد. فعلاً پارتیشن ماهانه
          روی <Ltr>ingested_at</Ltr> را نگه می‌دارم و اگر حذف/نگهداری بر اساس
          <Ltr>tx_date</Ltr> لازم شد، ابتدا با واحد درشت‌تر (مثلاً ماهانه روی جدول
          سرویس‌شدهٔ بازسازی‌شده) و پس از سنجش هزینه تصمیم می‌گیرم.
        </p>
      </DeepDive>
    </>
  )
}
