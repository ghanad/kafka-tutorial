import { Clickhouse2ExplainPlanExplainer } from '../../components/simulators/Clickhouse2ExplainPlanExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const explainBasics = `-- ساختار منطقی درخت کوئری
EXPLAIN
SELECT branch, sum(amount)
FROM analytics.tx
WHERE created_at >= today() - 7
GROUP BY branch

-- نسخهٔ بازنویسی‌شده و نرمال‌شدهٔ کوئری
EXPLAIN SYNTAX
SELECT branch, sum(amount)
FROM analytics.tx
WHERE created_at >= today() - 7
GROUP BY branch`

const explainPlan = `EXPLAIN PLAN actions=1
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND created_at >= today() - 7
GROUP BY branch`

const explainEstimate = `EXPLAIN ESTIMATE
SELECT branch, sum(amount)
FROM analytics.tx
WHERE branch = 'central'
  AND created_at >= today() - 7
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
        پیدا کردن گلوگاه کافی است. سه سطح را بشناسید و بعد سراغ عددی بروید که
        واقعاً تصمیم می‌سازد: <Ltr>EXPLAIN ESTIMATE</Ltr>.
      </p>

      <p>
        نمودار تعاملی زیر خروجی <Ltr>EXPLAIN</Ltr>، <Ltr>ESTIMATE</Ltr> و جدول{' '}
        <Ltr>system.query_log</Ltr> را در یک سناریوی واقعی نشان می‌دهد: پیدا کردن
        کوئری سنگین هفته و تشخیص اینکه فیلتر کدام جدول کار می‌کند.
      </p>

      <Clickhouse2ExplainPlanExplainer />

      <p>
        در گام ۲ نمودار، درخت منطقی جای فیلتر و تجمیع را نشان می‌دهد؛ گام‌های ۴ و ۵
        خروجی <Ltr>ESTIMATE</Ltr> را برای یک فیلتر درست و یک فیلتر خارج از کلید
        مقایسه می‌کنند و گام ۷ نشان می‌دهد چطور با یک کوئری روی{' '}
        <Ltr>system.query_log</Ltr> کوئری‌های سنگین هفته پیدا می‌شوند.
      </p>

      <h2>سه سطح EXPLAIN</h2>

      <p>
        <Ltr>EXPLAIN</Ltr> (بدون گزینه‌ی اضافی) ساختار منطقی درخت کوئری را نشان
        می‌دهد و برای بررسی این که تجمیع و فیلترها کجا نشسته‌اند به کار می‌آید.{' '}
        <Ltr>EXPLAIN SYNTAX</Ltr> نسخه‌ی بازنویسی‌شده و نرمال‌شده‌ی کوئری را نشان
        می‌دهد؛ اگر شرطی در جایی غیرمنتظره نشسته باشد، اینجا معلوم می‌شود.
      </p>

      <CodeBlock
        code={explainBasics}
        language="sql"
        filename="EXPLAIN و EXPLAIN SYNTAX"
      />

      <p>
        <Ltr>EXPLAIN PLAN</Ltr> (و در نسخه‌های جدید،{' '}
        <Ltr>EXPLAIN PLAN actions=1</Ltr>) پلن اجرا را نشان می‌دهد با نام مراحل:
        خواندن از جدول، فیلتر، تجمیع، مرتب‌سازی، و این که هر مرحله آرایه یا جدول
        موقتی می‌سازد یا نه. نکته‌ی مهم در پلن <Ltr>ClickHouse</Ltr> این است که
        تعداد و اندازه‌ی بخش‌های خوانده‌شده در مرحله‌ی خواندن دیده می‌شود.
      </p>

      <CodeBlock
        code={explainPlan}
        language="sql"
        filename="پلن اجرا با جزئیات مراحل"
      />

      <p>
        در خروجی <Ltr>EXPLAIN PLAN</Ltr> به‌جای گشتن دنبال «ایندکس استفاده شد یا
        نه»، به این نگاه کنید که مرحله‌ی <Ltr>ReadFromMergeTree</Ltr> چند بخش و چند
        گرنول خوانده است و فیلترها قبل از کدام مرحله نشسته‌اند. اگر فیلتر بعد از
        تجمیع یا بعد از خواندن ستون سنگین باشد، همان‌جا معلوم می‌شود.
      </p>

      <h2>EXPLAIN ESTIMATE، عددی که تصمیم می‌سازد</h2>

      <p>
        اما مهم‌ترین ابزار عملی، <Ltr>EXPLAIN ESTIMATE</Ltr> است که حدس می‌زند چند
        ردیف و چند بخش و چند بایت از هر جدول خوانده خواهد شد. این عدد، همان چیزی
        است که به آن نیاز دارید: اگر بخش‌های خوانده‌شده به کل بخش‌های جدول نزدیک
        باشد، شرط شما هیچ داده‌ای را حذف نکرده و مشکل در <Ltr>ORDER BY</Ltr> است،
        نه در سرعت سرور.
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
        خروجی <Ltr>EXPLAIN ESTIMATE</Ltr> یک جدول ساده با نام پایگاه داده، جدول،
        تعداد بخش‌ها، تعداد ردیف‌ها و بایت‌های تقریبی است. اگر برای جدولی با ۱۲۰
        بخش، ستون <Ltr>parts</Ltr> عدد ۱۲۰ را نشان دهد، یعنی هیچ بخشی حذف نشده است.
        در مقابل، دیدن عدد ۲ یا ۳ در برابر ۱۲۰ یعنی فیلتر درست کار می‌کند. این
        مقایسه را همیشه قبل و بعد از تغییر <Ltr>ORDER BY</Ltr> انجام دهید.
      </p>

      <Callout variant="info" title="ESTIMATE تخمین است، نه گزارش قطعی">
        <p>
          <Ltr>EXPLAIN ESTIMATE</Ltr> از آمار و ساختار بخش‌ها استفاده می‌کند و ممکن
          است با عدد واقعی <Ltr>read_rows</Ltr> در <Ltr>system.query_log</Ltr> کمی
          فرق داشته باشد. برای تصمیم اولیه و مقایسه‌ی نسبی عالی است؛ برای عدد
          نهایی، لاگ کوئری را ببینید.
        </p>
      </Callout>

      <h2>system.query_log، حافظه‌ی واقعی سیستم</h2>

      <p>
        ابزار مکمل، <Ltr>system.query_log</Ltr> است. هر کوئری با زمان اجرا، مقدار
        خوانده‌شده از دیسک و حافظه، تعداد ردیف‌ها و متن کامل در آن ثبت می‌شود. برای
        پیدا کردن کوئری‌های سنگین هفتگی، به جای شرح پلن تک‌به‌تک، به این جدول نگاه
        کنید: کوئری‌هایی که <Ltr>read_rows</Ltr> یا <Ltr>read_bytes</Ltr> بالایی
        دارند، صف اول بازبینی‌اند. تیم بانک آرین هر دوشنبه همین کوئری را می‌زد و
        کوئری کند هفته را پیدا می‌کرد.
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
        هفته بار زیادی تولید کرده است، نه فقط یک اجرای منفرد.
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
            <Ltr>actions=1</Ltr>، برای هر مرحله مشخصات دقیق‌تری مثل تعداد ردیف و
            ستون‌های خوانده‌شده دیده می‌شود. این گزینه برای فهمیدن اینکه کدام مرحله
            عامل اصلی مصرف حافظه یا دیسک است مفید است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="مرحله‌ی ReadFromMergeTree">
          <p>
            در پلن <Ltr>ClickHouse</Ltr>، مرحله‌ی خواندن از <Ltr>MergeTree</Ltr> با
            مشخصاتی مثل نام جدول، تعداد بخش‌ها و کلیدهای محدودکننده‌ی خواندن
            (که با نام <Ltr>MinMax</Ltr> یا <Ltr>Condition</Ltr> دیده می‌شوند) ظاهر
            می‌شود. اگر شرایط نوشته‌شده در این مرحله با شرط‌های کوئری شما هم‌خوانی
            نداشته باشد، یعنی بهینه‌سازی مورد انتظار اتفاق نیفتاده است.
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
        اسکن نگردید؛ به مرحله‌ی خواندن، تعداد بخش‌ها و جای فیلترها نگاه کنید.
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

      <h2>جمع‌بندی</h2>

      <p>
        <Ltr>EXPLAIN</Ltr> و <Ltr>SYNTAX</Ltr> برای فهم ساختار و بازنویسی کوئری‌اند،{' '}
        <Ltr>EXPLAIN PLAN</Ltr> مراحل اجرا را نشان می‌دهد، و{' '}
        <Ltr>EXPLAIN ESTIMATE</Ltr> با تخمین بخش‌ها و ردیف‌ها معلوم می‌کند فیلتر
        واقعاً کار کرده است یا نه. کنار این‌ها <Ltr>system.query_log</Ltr> حافظه‌ی
        واقعی کوئری‌های سنگین است. در درس آخر فصل می‌بینیم وقتی این ابزارها نشان
        دادند مشکل از ساختار جدول است، چه تصمیمی باید گرفت.
      </p>
    </>
  )
}
