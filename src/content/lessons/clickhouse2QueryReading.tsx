import { Clickhouse2QueryReadingExplainer } from '../../components/simulators/Clickhouse2QueryReadingExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const slowQuery = `-- کند: شرط روی ستونی که در ORDER BY نیست
SELECT branch, sum(amount)
FROM analytics.tx
WHERE status = 'failed'
GROUP BY branch`

const selectStar = `-- ممنوع در کد تولیدی: همهٔ ستون‌ها از دیسک خوانده می‌شوند
SELECT * FROM analytics.tx WHERE branch = 'central'

-- درست: فقط همان ستون‌هایی که گزارش لازم دارد
SELECT tx_id, created_at, amount
FROM analytics.tx
WHERE branch = 'central'`

const joinBefore = `-- هر بار گزارش، جدول مرجع شعبه‌ها هم JOIN می‌شود
SELECT t.branch, b.branch_name, sum(t.amount)
FROM analytics.tx AS t
JOIN analytics.branches AS b ON b.branch = t.branch
WHERE t.created_at >= today() - 7
GROUP BY t.branch, b.branch_name`

const joinAfter = `-- نرمال‌سازی‌زدایی: نام شعبه کنار رویداد ذخیره شده است
SELECT branch, branch_name, sum(amount)
FROM analytics.tx
WHERE created_at >= today() - 7
GROUP BY branch, branch_name`

const whereHaving = `-- بد: فیلتر بعد از تجمیع
SELECT branch, sum(amount) AS total
FROM analytics.tx
WHERE created_at >= today() - 7
GROUP BY branch
HAVING branch = 'central'

-- خوب: فیلتر قبل از تجمیع و روی بخش‌های ممکن
SELECT branch, sum(amount) AS total
FROM analytics.tx
WHERE created_at >= today() - 7
  AND branch = 'central'
GROUP BY branch`

export function Clickhouse2QueryReadingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در پایگاه داده‌ی ردیفی، وقتی کوئری کند است به ایندکس و پلن نگاه می‌کنیم و
        معمولاً دنبال ایندکس گم‌شده می‌گردیم. در <Ltr>ClickHouse</Ltr> این عادت باید
        عوض شود. کوئری کند تقریباً همیشه یعنی «داده‌ی بیشتری از لازم خوانده شد»، و
        علت آن یکی از سه چیز است: شرط روی ستونی که در <Ltr>ORDER BY</Ltr> نیست،
        انتخاب ستون‌های زیاد، یا تجمیع روی داده‌ی خام به جای داده‌ی از پیش
        تجمیع‌شده.
      </p>

      <p>
        نمودار تعاملی زیر یک کوئری گزارش را در چند حالت دنبال می‌کند و نشان می‌دهد
        هر تصمیم چقدر از خواندن دیسک را کم یا زیاد می‌کند.
      </p>

      <Clickhouse2QueryReadingExplainer />

      <p>
        در گام ۲ نمودار، <Ltr>SELECT *</Ltr> هر هشت ستون جدول را از دیسک می‌خواند،
        در حالی که گزارش فقط به سه ستون نیاز دارد؛ گام‌های ۳ و ۴ تفاوت فیلتر روی
        کلید مرتب‌سازی و ستون غیرکلید را نشان می‌دهند و گام‌های ۵ و ۶ به{' '}
        <Ltr>WHERE</Ltr> در برابر <Ltr>HAVING</Ltr> و هزینه‌ی <Ltr>JOIN</Ltr>{' '}
        می‌پردازند.
      </p>

      <h2>ترتیب اجرای کوئری و اهمیت ستون‌محوری</h2>

      <p>
        ترتیب اجرای کوئری در <Ltr>ClickHouse</Ltr> هم متفاوت است. موتور اول فیلترها
        را روی بخش‌های ممکن اعمال می‌کند و بعد ستون‌های مورد نیاز را از دیسک
        می‌خواند؛ به همین دلیل ستون‌محوری اینجا مزیت بزرگ است. اگر کوئری شما فقط به
        مبلغ و تاریخ نیاز دارد، ستون‌های دیگر حتی از دیسک خوانده نمی‌شوند. اما اگر
        کسی <Ltr>SELECT *</Ltr> بنویسد و در لایه‌ی برنامه ستون‌ها را انتخاب کند،
        همین مزیت هدر می‌رود. تیم بانک آرین قانون گذاشت: <Ltr>SELECT *</Ltr> در کد
        تولیدی ممنوع.
      </p>

      <CodeBlock
        code={selectStar}
        language="sql"
        filename="SELECT * در برابر انتخاب صریح ستون‌ها"
      />

      <p>
        این قانون استثنا ندارد و در بازبینی کد هم بررسی می‌شود. در عمل، وقتی
        برنامه‌نویس یک <Ltr>SELECT *</Ltr> می‌نویسد و بعد در کد فقط دو فیلد را
        برمی‌دارد، پایگاه داده هیچ راهی ندارد که بداند بقیه‌ی فیلدها لازم نیستند؛
        نتیجه این است که ستون‌های سنگین مثل جزئیات تراکنش و متن توضیحات هم از دیسک
        خوانده و از شبکه رد می‌شوند.
      </p>

      <p>
        در سمت مقابل، اگر شرط کوئری روی ستونی باشد که در <Ltr>ORDER BY</Ltr> جدول
        نیست، وضعیت بدتر است: موتور نمی‌تواند بخشی از <Ltr>part</Ltr>ها را حذف کند
        و کل جدول را برای آن ستون می‌خواند.
      </p>

      <CodeBlock
        code={slowQuery}
        language="sql"
        filename="فیلتر روی ستون خارج از کلید مرتب‌سازی"
      />

      <DeepDive title="چرا فیلتر قبل از خواندن ستون سنگین ارزان‌تر است؟">
        <DeepDiveSection title="ترتیب درون یک گرنول">
          <p>
            در ذخیره‌سازی ستونی، مقادیر هر ستون در فایل جدا و به ترتیب ردیف‌ها
            ذخیره می‌شوند. موتور برای اعمال شرط فقط همان ستون شرط را می‌خواند؛
            بعد شماره‌ی ردیف‌های مطابق را پیدا می‌کند و برای بقیه‌ی ستون‌ها فقط
            همان جایگاه‌ها را از دیسک می‌خواند. پس اگر شرط شما ۰٫۱٪ ردیف‌ها را
            انتخاب کند، ستون‌های سنگین عملاً برای ۰٫۱٪ ردیف‌ها خوانده می‌شوند، نه
            همه‌ی جدول.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="وقتی فیلتر روی ستون غیرکلید است">
          <p>
            اگر شرط روی ستون <Ltr>status</Ltr> باشد که در <Ltr>ORDER BY</Ltr> نیست،
            موتور باید ستون <Ltr>status</Ltr> را برای همه‌ی گرنول‌ها بخواند تا
            بفهمد کدام ردیف‌ها مطابق‌اند. حتی اگر بعداً فقط چند ردیف از ستون
            سنگین خوانده شود، خودِ خواندن کامل یک ستون روی میلیاردها ردیف می‌تواند
            گران تمام شود. راه‌حل معمولاً جدول دوم با <Ltr>ORDER BY</Ltr> مناسب
            است، نه افزودن ایندکس ثانویه.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>رفتار JOIN</h2>

      <p>
        نکته‌ی دوم، رفتار <Ltr>JOIN</Ltr> است. پیاده‌سازی <Ltr>JOIN</Ltr> در{' '}
        <Ltr>ClickHouse</Ltr> نسخه‌ی اولیه‌اش حافظه‌محور بود و جدول سمت راست را در
        حافظه بار می‌کرد. نسخه‌های تازه‌تر الگوریتم‌های متنوعی دارند، اما فلسفه‌ی
        کلی این است که <Ltr>JOIN</Ltr> را روی جدول‌های بزرگ کم کنید. اگر داشبورد
        شما برای هر گزارش به جدول مرجع شعبه‌ها وصل می‌شود، بهتر است نام شعبه را همان
        ابتدا کنار داده ذخیره کنید. این نوعی نرمال‌سازی‌زدایی است که در دنیای
        تحلیلی گناه نیست، بلکه قاعده است.
      </p>

      <CodeBlock
        code={joinBefore}
        language="sql"
        filename="JOIN تکراری در هر گزارش"
      />

      <CodeBlock
        code={joinAfter}
        language="sql"
        filename="نام شعبه درون جدول واقعی"
      />

      <p>
        وقتی نام شعبه درون جدول واقعی است، هر ردیف کمی بزرگ‌تر می‌شود، اما با{' '}
        <Ltr>LowCardinality</Ltr> و فشرده‌سازی ستونی این هزینه ناچیز است. در عوض،
        هر گزارش چند صد میلیون ردیفی دیگر لازم نیست یک بار جدول مرجع را حافظه‌نشین
        کند و برای هر ردیف به آن نگاه کند. اگر غنی‌سازی سنگین‌تر است و به‌روزرسانی
        مکرر دارد، می‌توان به‌جای <Ltr>JOIN</Ltr> در کوئری از <Ltr>Dictionary</Ltr>{' '}
        سبک هم استفاده کرد؛ اما برای ابعاد کوچک و کم‌تغییر مثل شعبه و کانال، ذخیره‌ی
        تخت بهترین انتخاب است.
      </p>

      <Callout variant="tip" title="قاعده‌ی JOIN در ClickHouse">
        <p>
          قبل از نوشتن <Ltr>JOIN</Ltr> بپرسید: آیا این جدول ابعادی آن‌قدر کوچک و
          کم‌تغییر است که بتوان نامش را کنار رویداد ذخیره کرد؟ در بیشتر
          داشبوردهای بانکی پاسخ بله است.
        </p>
      </Callout>

      <h2>WHERE قبل از HAVING</h2>

      <p>
        نکته‌ی سوم، تفاوت بین <Ltr>HAVING</Ltr> و <Ltr>WHERE</Ltr> است. هر چیزی که
        می‌تواند در <Ltr>WHERE</Ltr> فیلتر شود باید همان‌جا فیلتر شود، چون{' '}
        <Ltr>WHERE</Ltr> قبل از تجمیع و به شکل ارزان‌تری روی بخش‌ها اعمال می‌شود.
        فیلتر کردن بعد از تجمیع یعنی کار روی داده‌ی بیشتر انجام شده و بعد دور
        ریخته می‌شود.
      </p>

      <CodeBlock
        code={whereHaving}
        language="sql"
        filename="فیلتر قبل از تجمیع به جای فیلتر بعد از آن"
      />

      <p>
        <Ltr>HAVING</Ltr> فقط برای شرط‌هایی است که نمی‌توان قبل از تجمیع دانست،
        مثل <Ltr>HAVING sum(amount) &gt; 1000000</Ltr>. اگر شرط روی ستون خامی مثل
        شعبه یا نوع تراکنش است، جای آن <Ltr>WHERE</Ltr> است، حتی اگر از نظر معنایی
        هر دو جواب یکسان بدهند.
      </p>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>دنبال ایندکس گمشده گشتن:</strong> در <Ltr>ClickHouse</Ltr> خبری از{' '}
        <Ltr>CREATE INDEX</Ltr> روی هر ستون نیست. اگر شرط پرتکرار روی ستونی خارج از
        کلید است، راه‌حل تغییر <Ltr>ORDER BY</Ltr> یا ساخت جدول دوم است.
      </p>

      <p>
        <strong>انتخاب ستون در سمت برنامه:</strong> <Ltr>SELECT *</Ltr> مزیت
        ستون‌محوری را از بین می‌برد؛ ستون‌ها را همان‌جا در کوئری صریح بنویسید.
      </p>

      <p>
        <strong>JOIN با جدول‌های بزرگ:</strong> وصل کردن دو جدول بزرگ در کوئری‌های
        تحلیلی هم حافظه می‌خواهد و هم زمان؛ داده‌ی ابعادی را در زمان درج کنار رویداد
        بگذارید.
      </p>

      <p>
        <strong>فیلتر بعد از تجمیع:</strong> اگر شرط به ستون خام مربوط است، به‌جای{' '}
        <Ltr>HAVING</Ltr> از <Ltr>WHERE</Ltr> استفاده کنید تا کار روی داده‌ی کمتر
        انجام شود.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        خواندن کوئری در <Ltr>ClickHouse</Ltr> یعنی پرسیدن «چقدر داده از دیسک خوانده
        شد؟». سه علت اصلی کندی همین‌جاست: فیلتر خارج از کلید مرتب‌سازی، انتخاب
        ستون‌های اضافه و تجمیع روی داده‌ی خام. در درس بعد می‌بینیم مدل داده‌ی تحلیلی
        در <Ltr>ClickHouse</Ltr> چطور با جدول واقعی پهن و جدول‌های متریک این原則
        را به ساختار تبدیل می‌کند.
      </p>
    </>
  )
}
