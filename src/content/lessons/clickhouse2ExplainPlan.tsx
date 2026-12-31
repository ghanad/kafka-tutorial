import { Clickhouse2ExplainPlanExplainer } from '../../components/simulators/Clickhouse2ExplainPlanExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const explainBasics = `-- ساختار منطقی درخت کوئری
EXPLAIN
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND tx_day >= today() - 7
GROUP BY branch

-- نسخهٔ بازنویسی‌شده و نرمال‌شدهٔ کوئری
EXPLAIN SYNTAX
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND tx_day >= today() - 7
GROUP BY branch`

const explainPlan = `EXPLAIN PLAN actions=1
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND tx_day >= today() - 7
GROUP BY branch`

const explainEstimate = `EXPLAIN ESTIMATE
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND tx_day >= today() - 7
GROUP BY branch`

const estimateBad = `EXPLAIN ESTIMATE
SELECT branch, sum(amount)
FROM analytics.tx
WHERE status = 'failed'
GROUP BY branch`

const queryLogExample = `SELECT
    query_duration_ms,
    read_rows,
    read_bytes,
    memory_usage,
    query
FROM system.query_log
WHERE type = 'QueryFinish'
  AND event_date >= today() - 7
ORDER BY read_bytes DESC
LIMIT 10`

const queryLogHeavy = `SELECT
    normalized_query_hash,
    count()                AS runs,
    sum(read_rows)         AS total_rows,
    sum(read_bytes)        AS total_bytes,
    avg(query_duration_ms) AS avg_ms
FROM system.query_log
WHERE type = 'QueryFinish'
  AND event_date >= today() - 7
GROUP BY normalized_query_hash
ORDER BY total_bytes DESC
LIMIT 10`

export function Clickhouse2ExplainPlanContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>EXPLAIN</Ltr> در <Ltr>ClickHouse</Ltr> با آنچه از{' '}
        <Ltr>PostgreSQL</Ltr> به یاد دارید یکی نیست، اما اطلاعاتی می‌دهد که برای
        پیدا کردن گلوگاه و توجیه تصمیم کافی است. این ابزارها به شما می‌گویند
        کوئری از کجا می‌خواند، فیلتر کجا اعمال می‌شود و چه حجمی تخمین زده می‌شود؛
        اما نتیجه‌ی عملکردی را باید با بار نماینده و <Ltr>system.query_log</Ltr>{' '}
        اندازه بگیرید. نحو و خروجی بعضی از این دستورها بین نسخه‌ها فرق دارد؛ نسخهٔ
        سرور را ثبت کنید و خروجی را در همان نسخه بررسی کنید.
      </p>

      <p>
        نمودار تعاملی زیر نمونه‌ای از خروجی <Ltr>EXPLAIN</Ltr>،{' '}
        <Ltr>ESTIMATE</Ltr> و جدول <Ltr>system.query_log</Ltr> را در یک سناریوی
        آموزشی نشان می‌دهد: پیدا کردن کوئری سنگین هفته و تشخیص اینکه فیلتر کدام
        جدول کار می‌کند. اعداد و ردیف‌های جدول نمایشی‌اند، نه بنچمارک.
      </p>

      <Clickhouse2ExplainPlanExplainer />

      <p>
        در گام‌های ۱ و ۲ نمودار، درخت منطقی و نسخهٔ بازنویسی‌شده جای فیلتر و تجمیع
        را نشان می‌دهند؛ گام ۳ پلن اجرا را می‌آورد؛ گام‌های ۴ و ۵ خروجی{' '}
        <Ltr>ESTIMATE</Ltr> را برای یک فیلتر درست و یک فیلتر خارج از کلید مقایسه
        می‌کنند؛ گام‌های ۶ و ۷ نشان می‌دهند چطور با <Ltr>system.query_log</Ltr>{' '}
        کوئری‌های سنگین و الگوهای پرتکرار هفته پیدا می‌شوند و گام ۸ ترتیب استفاده
        از این ابزارها را جمع می‌کند.
      </p>

      <h2>سه سطح EXPLAIN</h2>

      <p>
        <Ltr>EXPLAIN</Ltr> (بدون گزینه‌ی اضافی) ساختار منطقی درخت کوئری را نشان
        می‌دهد و برای بررسی این که تجمیع و فیلترها کجا نشسته‌اند به کار می‌آید.{' '}
        <Ltr>EXPLAIN SYNTAX</Ltr> نسخه‌ی بازنویسی‌شده و نرمال‌شده‌ی کوئری را نشان
        می‌دهد؛ اگر شرطی در جایی غیرمنتظره نشسته باشد، اینجا معلوم می‌شود. توجه
        کنید که نمایش <Ltr>SYNTAX</Ltr> نمونه‌ای از بازنویسی موتور است و اینکه
        شرطی به <Ltr>PREWHERE</Ltr> منتقل شود یا نه به نسخه، تنظیمات و شکل کوئری
        بستگی دارد.
      </p>

      <CodeBlock
        code={explainBasics}
        language="sql"
        filename="EXPLAIN و EXPLAIN SYNTAX"
      />

      <p>
        <Ltr>EXPLAIN PLAN</Ltr> (و در نسخه‌هایی که از آن پشتیبانی می‌کنند،{' '}
        <Ltr>EXPLAIN PLAN actions=1</Ltr>) پلن اجرا را نشان می‌دهد با نام مراحل:
        خواندن از جدول، فیلتر، تجمیع، مرتب‌سازی، و این که هر مرحله آرایه یا جدول
        موقتی می‌سازد یا نه. در نسخه‌های جدیدتر ممکن است جزئیات بیشتری از مرحلهٔ
        خواندن مثل بخش‌ها یا گرانول‌ها هم دیده شود. برای تصمیم‌گیری، به{' '}
        <Ltr>ReadFromMergeTree</Ltr> نگاه کنید که چه شرط‌هایی را پذیرفته و فیلتر
       ها قبل از کدام مرحله نشسته‌اند.
      </p>

      <CodeBlock
        code={explainPlan}
        language="sql"
        filename="پلن اجرا با جزئیات مراحل"
      />

      <p>
        در خروجی <Ltr>EXPLAIN PLAN</Ltr> به‌جای گشتن دنبال «ایندکس استفاده شد یا
        نه»، به این نگاه کنید که مرحله‌ی <Ltr>ReadFromMergeTree</Ltr> چه بخش‌ها یا
        گرانول‌هایی را خوانده و فیلترها قبل از کدام مرحله نشسته‌اند. اگر فیلتر بعد
        از تجمیع یا بعد از خواندن ستون سنگین باشد، همان‌جا معلوم می‌شود. این
        مشاهده شاهد تصمیم است؛ اثبات بهبود عملکرد فقط با اندازه‌گیری روی بار
        نماینده به دست می‌آید.
      </p>

      <h2>EXPLAIN ESTIMATE، شاهد تصمیم درباره‌ی بخش‌های خوانده‌شده</h2>

      <p>
        <Ltr>EXPLAIN ESTIMATE</Ltr> تخمین می‌زند از هر جدول چند بخش، چند ردیف و
        چند بایت خوانده خواهد شد. این عدد به مقایسه‌ی نسبی قبل و بعد از تغییر کمک
        می‌کند: اگر بخش‌های خوانده‌شده به کل بخش‌های جدول نزدیک باشد، شرط شما
        داده‌ی زیادی را حذف نکرده و احتمالاً مشکل در تطابق شرط با{' '}
        <Ltr>ORDER BY</Ltr> یا پارتیشن است، نه فقط سرعت سرور. در سناریوی آموزشی
        فرض می‌کنیم جدول ۱۲۰ بخش دارد؛ این عدد برای شما به وضعیت merge و رشد
        جدول بستگی دارد.
      </p>

      <CodeBlock
        code={explainEstimate}
        language="sql"
        filename="تخمین خواندن برای فیلتر روی کلید مرتب‌سازی"
      />

      <CodeBlock
        code={estimateBad}
        language="sql"
        filename="تخمین خواندن برای فیلتر خارج از کلید مرتب‌سازی"
      />

      <p>
        خروجی <Ltr>EXPLAIN ESTIMATE</Ltr> یک جدول با نام پایگاه داده، جدول، تعداد
        بخش‌ها، تعداد ردیف‌ها و بایت‌های تقریبی است. اگر در سناریوی فرضی جدولی با
        ۱۲۰ بخش، ستون <Ltr>parts</Ltr> عدد ۱۲۰ را نشان دهد، یعنی هیچ بخشی حذف
        نشده است؛ در مقابل عدد ۲ یا ۳ نشان می‌دهد شرط بخش‌های زیادی را کنار
        گذاشته است. این مقایسه را قبل و بعد از تغییر <Ltr>ORDER BY</Ltr> یا شرط
        انجام دهید. دقت کنید که تعداد بخش‌ها به merge پس‌زمینه بستگی دارد؛ اگر
        جدول به یک بخش ادغام شده باشد، این ستون به‌تنهایی گویا نیست و باید ردیف،
        بایت و لاگ کوئری را هم دید.
      </p>

      <Callout variant="info" title="ESTIMATE تخمین است، نه گزارش قطعی">
        <p>
          <Ltr>EXPLAIN ESTIMATE</Ltr> از آمار و ساختار بخش‌ها استفاده می‌کند و
          ممکن است با عدد واقعی <Ltr>read_rows</Ltr> و <Ltr>read_bytes</Ltr> در{' '}
          <Ltr>system.query_log</Ltr> فرق داشته باشد. برای تصمیم اولیه و مقایسه‌ی
          نسبی خوب است؛ برای عدد نهایی و تصمیم درباره‌ی منابع، لاگ کوئری را
          ببینید.
        </p>
      </Callout>

      <h2>system.query_log، شاهد حجم و الگوی بار</h2>

      <p>
        ابزار مکمل، <Ltr>system.query_log</Ltr> است. هر کوئری با زمان اجرا، مقدار
        خوانده‌شده از دیسک و حافظه، تعداد ردیف‌ها و متن کامل در آن ثبت می‌شود، به
        شرطی که ثبت لاگ کوئری در تنظیمات سرور فعال باشد و بازه‌ی نگهداری آن از
        قبل مشخص شده باشد. برای پیدا کردن کوئری‌های سنگین هفته، به جای شرح پلن
        تک‌به‌تک، به این جدول نگاه کنید: کوئری‌هایی که <Ltr>read_rows</Ltr> یا{' '}
        <Ltr>read_bytes</Ltr> بالایی دارند، صف اول بازبینی‌اند. در سناریوی آموزشی
        فرض می‌کنیم تیم یک بررسی هفتگی روی همین جدول انجام می‌دهد؛ این یک عادت
        پیشنهادی است، نه رخداد مستند واقعی.
      </p>

      <CodeBlock
        code={queryLogExample}
        language="sql"
        filename="ده کوئری سنگین هفته بر اساس بایت خوانده‌شده"
      />

      <p>
        اگر بخواهید تصویر کلی‌تری داشته باشید، کوئری را بر اساس{' '}
        <Ltr>normalized_query_hash</Ltr> گروه‌بندی کنید تا کوئری‌های تکراری با
        پارامترهای مختلف یک ردیف شوند. اینجا معلوم می‌شود کدام الگوی کوئری در طول
        هفته بار زیادی تولید کرده است، نه فقط یک اجرای منفرد. برای تصمیم درباره‌ی
        هم‌زمانی و زمان پاسخ کاربر، میانگین کافی نیست؛ توزیع زمان (مثلاً صدک بالا)
        و تعداد کوئری‌های هم‌زمان را جدا اندازه بگیرید. تازگی داده هم معیار
        دیگری است: <Ltr>query_log</Ltr> نشان می‌دهد کوئری چه خوانده، نه اینکه
        داده‌ی گزارش چقدر عقب‌تر از منبع است.
      </p>

      <CodeBlock
        code={queryLogHeavy}
        language="sql"
        filename="پرتکرارترین و سنگین‌ترین الگوهای کوئری هفته"
      />

      <DeepDive title="خواندن عمیق‌تر پلن و گزینه‌های EXPLAIN">
        <DeepDiveSection title="actions=1 چه چیزی اضافه می‌کند؟">
          <p>
            <Ltr>EXPLAIN PLAN</Ltr> خالی ساختار مراحل را نشان می‌دهد. با{' '}
            <Ltr>actions=1</Ltr>، بسته به نسخه، جزئیات بیشتری درباره‌ی هر مرحله
            مثل تبدیل‌ها، ستون‌ها یا ردیف‌های تخمینی دیده می‌شود. اگر این گزینه در
            نسخهٔ شما رفتار متفاوتی داشت، مستندات همان نسخه را مبنا بگیرید و به
            خروجی نسخه‌های دیگر تکیه نکنید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="مرحله‌ی ReadFromMergeTree">
          <p>
            در پلن <Ltr>ClickHouse</Ltr>، مرحله‌ی خواندن از <Ltr>MergeTree</Ltr> با
            مشخصاتی مثل نام جدول، بخش‌ها و کلیدهای محدودکننده‌ی خواندن (که با نام‌های
            <Ltr>MinMax</Ltr> یا <Ltr>Condition</Ltr> دیده می‌شوند) ظاهر می‌شود. اگر
            شرایط نوشته‌شده در این مرحله با شرط‌های کوئری شما هم‌خوانی نداشته باشد،
            یعنی بهینه‌سازی مورد انتظار اتفاق نیفتاده است. با این حال، این بخش
            نمایشی از برنامه است و نتیجه‌ی نهایی را باید با لاگ کوئری سنجید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="تفاوت با EXPLAIN در PostgreSQL">
          <p>
            پلن <Ltr>PostgreSQL</Ltr> هزینه‌محور است و روی انتخاب نوع اسکن و نوع{' '}
            <Ltr>JOIN</Ltr> تمرکز دارد. پلن <Ltr>ClickHouse</Ltr> بیشتر یک نقشه‌ی
            مراحل است: از کدام جدول و چه مقدار، با چه ترتیبی، و با چه تبدیل‌هایی.
            پس به‌جای گشتن دنبال «بهترین پلن»، بگردید که آیا مقدار داده‌ی خوانده‌شده
            به کمترین حالت ممکن نزدیک است یا نه.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>خواندن EXPLAIN مثل پلن PostgreSQL:</strong> دنبال برآورد هزینه و نوع
        اسکن نگردید؛ به مرحله‌ی خواندن، بخش‌ها و جای فیلترها نگاه کنید.
      </p>

      <p>
        <strong>نگاه کردن به پلن یک کوئری به‌جای لاگ:</strong> برای پیدا کردن
        گلوگاه‌های واقعی، اول <Ltr>system.query_log</Ltr> را بر اساس{' '}
        <Ltr>read_bytes</Ltr> و زمان مرتب کنید؛ بعد پلن همان کوئری مهم را بررسی
        کنید.
      </p>

      <p>
        <strong>اعتماد مطلق به EXPLAIN ESTIMATE:</strong> تخمین برای جهت‌گیری خوب
        است، اما تصمیم نهایی را با عدد واقعی لاگ کوئری و معیارهای پروژه بگیرید.
      </p>

      <p>
        <strong>فراموش کردن EXPLAIN SYNTAX:</strong> گاهی موتور کوئری را طوری
        بازنویسی می‌کند که شرط شما در جای پیش‌بینی‌نشده‌ای قرار می‌گیرد؛{' '}
        <Ltr>EXPLAIN SYNTAX</Ltr> این را سریع نشان می‌دهد.
      </p>

      <p>
        <strong>نتیجه‌گیری عملکردی بدون بار نماینده:</strong> از روی چند عدد در{' '}
        <Ltr>ESTIMATE</Ltr> یا یک اجرای خالی نمی‌توان درباره‌ی هم‌زمانی، تازگی یا
        صرفه‌جویی هزینه حکم داد؛ معیار سنجش را از قبل تعریف کنید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        <Ltr>EXPLAIN</Ltr> و <Ltr>SYNTAX</Ltr> برای فهم ساختار و بازنویسی کوئری‌اند،{' '}
        <Ltr>EXPLAIN PLAN</Ltr> مراحل اجرا را نشان می‌دهد، و{' '}
        <Ltr>EXPLAIN ESTIMATE</Ltr> با تخمین بخش‌ها و ردیف‌ها کمک می‌کند ببینید
        فیلتر واقعاً کار کرده است یا نه. کنار این‌ها <Ltr>system.query_log</Ltr>{' '}
        شاهد حجم و الگوی بار است. در درس آخر فصل می‌بینیم وقتی این ابزارها نشان
        دادند مشکل از ساختار جدول است، چه تصمیمی باید گرفت و چطور گزینه‌ها را با
        هم مقایسه کنیم.
      </p>
    </>
  )
}
