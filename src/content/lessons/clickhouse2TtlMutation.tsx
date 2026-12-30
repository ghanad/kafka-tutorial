import { Clickhouse2TtlMutationExplainer } from '../../components/simulators/Clickhouse2TtlMutationExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const ttlDefinition = `CREATE TABLE analytics.logs
(
    service     LowCardinality(String),
    level       LowCardinality(String),
    message     String,
    created_at  DateTime
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(created_at)
ORDER BY (service, created_at)
TTL created_at + INTERVAL 18 MONTH`

const ttlAlter = `ALTER TABLE analytics.logs
    MODIFY TTL created_at + INTERVAL 18 MONTH`

const columnTtl = `ALTER TABLE analytics.tx
    MODIFY COLUMN details String
    TTL created_at + INTERVAL 3 MONTH`

const mutationExamples = `-- حذف یک تراکنش خاص با mutation
ALTER TABLE analytics.tx
    DELETE WHERE tx_id = 9823411

-- تغییر وضعیت با mutation
ALTER TABLE analytics.tx
    UPDATE status = 'failed'
    WHERE tx_id = 9823411 AND status = 'pending'`

const appendInstead = `-- به‌جای UPDATE روی دادهٔ خام، نسخهٔ تازه بنویسید
INSERT INTO analytics.tx_status
    (tx_id, status, version, updated_at)
VALUES
    (9823411, 'approved', 2, now())

-- و در گزارش، آخرین نسخه را انتخاب کنید
SELECT
    tx_id,
    argMax(status, version) AS status
FROM analytics.tx_status
GROUP BY tx_id`

export function Clickhouse2TtlMutationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در فصل سوم گفتیم پارتیشن ابزار مدیریت داده است. حالا دو ابزار دیگر در همان
        خانواده را می‌بینیم: <Ltr>TTL</Ltr> برای حذف خودکار و{' '}
        <Ltr>mutation</Ltr> برای تغییر دادهٔ انباشته. تفاوت این دو از نظر هزینه
        آن‌قدر زیاد است که انتخاب بینشان باید یک تصمیم طراحی باشد، نه عادت.
      </p>

      <p>
        نمودار تعاملی زیر حذف پارتیشن‌های منقضی با <Ltr>TTL</Ltr>، <Ltr>TTL</Ltr>{' '}
        ستونی و هزینهٔ بازنویسی کل بخش‌ها در <Ltr>mutation</Ltr> را نشان می‌دهد.
      </p>

      <Clickhouse2TtlMutationExplainer />

      <p>
        در گام‌های ۱ و ۲ نمودار، پنج پارتیشن قدیمی‌تر از مرز <Ltr>TTL</Ltr> در یک پاس
        پس‌زمینه کنار می‌روند، در حالی که گام ۴ نشان می‌دهد یک{' '}
        <Ltr>ALTER TABLE ... DELETE</Ltr> برای یک ردیف، چهار بخش ۱۰۰ گیگابایتی را
        بازنویسی می‌کند.
      </p>

      <h2>TTL: حذف خودکار و ارزان</h2>

      <p>
        <Ltr>TTL</Ltr> ساده و استوار است. برای جدول می‌توانید بگویید دادهٔ قدیمی‌تر
        از مثلاً هجده ماه به‌طور خودکار حذف شود و برای ستون‌ها هم <Ltr>TTL</Ltr> جدا
        تعریف کنید تا مثلاً ستون جزئیات کامل فقط سه ماه بماند و بعد به مقدار پیش‌فرض
        برگردد. کار حذف در حلقهٔ پس‌زمینه و هم‌گام با <Ltr>merge</Ltr> انجام
        می‌شود؛ یعنی <Ltr>TTL</Ltr> وعدهٔ حذف در همان ثانیه را نمی‌دهد، اما هیچ کوئری
        یا اسکریپت پاک‌سازی هم نمی‌خواهد.
      </p>

      <p>
        اگر پارتیشن‌بندی ماهانه با سیاست ماهانه هم‌خوان باشد، حذف عملاً حذف پارتیشن
        است: لحظه‌ای و بدون اسکن ردیف‌به‌ردیف. تیم بانک <Ltr>TTL</Ltr> را برای همهٔ
        جدول‌های لاگ الزامی کرد و پایش «حجم دیسک بر حسب ماه» را به داشبورد اضافه کرد
        تا اثرش دیده شود.
      </p>

      <CodeBlock
        code={ttlDefinition}
        language="sql"
        filename="TTL روی جدول لاگ با پارتیشن ماهانه"
      />

      <CodeBlock
        code={ttlAlter}
        language="sql"
        filename="تغییر TTL بدون بازسازی جدول"
      />

      <p>
        <Ltr>TTL</Ltr> ستونی برای وقتی است که خود ردیف باید بماند اما ستون سنگینش
        ارزش نگهداری طولانی ندارد. مثلاً متن کامل جزئیات تراکنش بعد از سه ماه به
        رشتهٔ خالی برمی‌گردد، ولی شناسه، مبلغ و تاریخ برای گزارش‌های سالانه باقی
        می‌مانند.
      </p>

      <CodeBlock
        code={columnTtl}
        language="sql"
        filename="TTL ستونی برای جزئیات حجیم"
      />

      <Callout variant="info" title="TTL و پارتیشن هم‌راستا">
        <p>
          اگر <Ltr>TTL</Ltr> بر اساس ستون زمانی باشد و پارتیشن‌بندی هم ماهانه باشد،
          بخش‌های منقضی یک‌جا کنار می‌روند. اگر مرز <Ltr>TTL</Ltr> وسط پارتیشن بیفتد،{' '}
          <Ltr>ClickHouse</Ltr> باید بخش‌ها را بازنویسی کند و کار بیشتری می‌برد.
        </p>
      </Callout>

      <h2>Mutation: تغییر دادهٔ موجود با بازنویسی بخش‌ها</h2>

      <p>
        در نقطهٔ مقابل، <Ltr>mutation</Ltr> است: تغییر دادهٔ موجود با دستوراتی مانند{' '}
        <Ltr>ALTER TABLE ... DELETE</Ltr> یا <Ltr>ALTER TABLE ... UPDATE ... WHERE</Ltr>
        . مکانیزم <Ltr>mutation</Ltr> این است که <Ltr>ClickHouse</Ltr> یک کار
        پس‌زمینهٔ صف‌بندی‌شده می‌سازد که بخش‌های مربوط را بازنویسی می‌کند. یعنی حتی
        برای تغییر یک ردیف، کل بخش‌هایی که آن ردیف در آن‌هاست دوباره نوشته می‌شوند.
        برای جدول چندصد گیگابایتی با بخش‌های بزرگ، این یعنی ساعت‌ها کار دیسک و مصرف
        منابع.
      </p>

      <p>
        <Ltr>mutation</Ltr> ابزار نادر است، نه ابزار روزمره. تیم بانک قاعده گذاشت:
        هر <Ltr>mutation</Ltr> باید ثبت و توجیه شود و اگر فاصلهٔ بین{' '}
        <Ltr>mutation</Ltr>ها کم شد، علامت هشدار طراحی است، نه عادت عملیاتی.
      </p>

      <CodeBlock
        code={mutationExamples}
        language="sql"
        filename="دو mutation که کل بخش‌های درگیر را بازنویسی می‌کنند"
      />

      <p>
        چون <Ltr>mutation</Ltr> در پس‌زمینه اجرا می‌شود، دستور <Ltr>ALTER</Ltr> ممکن
        است سریع برگردد در حالی که کار بازنویسی تازه شروع شده است. برای دیدن وضعیت
        واقعی باید به <Ltr>system.mutations</Ltr> نگاه کرد؛ در درس بعد این جدول را
        دقیق‌تر می‌بینیم.
      </p>

      <h2>الگوی درست: نسخهٔ جدید بنویس</h2>

      <p>
        برای همان دلیل، الگوی درست تغییر داده در <Ltr>ClickHouse</Ltr> «نسخهٔ جدید
        بنویس» است. اگر وضعیت تراکنش عوض می‌شود، رویداد جدیدی با نسخهٔ بالاتر درج
        کنید و <Ltr>ReplacingMergeTree</Ltr> کار تمیزکاری را در <Ltr>merge</Ltr>{' '}
        انجام دهد. اگر گزارش باید وضعیت لحظه‌ای را نشان دهد، این منطق را در لایهٔ
        کوئری یا در یک جدول تجمیعی به‌روز نگه دارید، نه با <Ltr>UPDATE</Ltr> زدن روی
        دادهٔ خام.
      </p>

      <CodeBlock
        code={appendInstead}
        language="sql"
        filename="درج نسخهٔ جدید به‌جای UPDATE"
      />

      <Callout variant="warning" title="قاعدهٔ تصمیم">
        <p>
          حذف دادهٔ قدیمی را به <Ltr>TTL</Ltr> بسپارید. تغییر داده را با درج نسخهٔ
          جدید انجام دهید. <Ltr>mutation</Ltr> را فقط برای اصلاح واقعاً استثنایی
          نگه دارید و قبل از اجرا بدانید چه بخش‌هایی بازنویسی می‌شوند.
        </p>
      </Callout>

      <h2>اشتباه‌های رایج</h2>

      <p>
        <strong>استفاده از mutation برای به‌روزرسانی روزمره:</strong> اگر برنامه
        برای تغییر وضعیت هر تراکنش <Ltr>UPDATE</Ltr> می‌زند، الگوی داده را اشتباه
        انتخاب کرده است. <Ltr>ReplacingMergeTree</Ltr> یا جدول وضعیت جداگانه راه
        ارزان‌تری است.
      </p>

      <p>
        <strong>انتظار حذف فوری از TTL:</strong> <Ltr>TTL</Ltr> در حلقهٔ پس‌زمینه
        اجرا می‌شود و به <Ltr>merge</Ltr> و بار سرور وابسته است. اگر الزام قانونی
        حذف در ساعت دقیق دارید، باید با <Ltr>DROP PARTITION</Ltr> یا سیاست پارتیشن
        هم‌راستا و پایش، آن را تضمین کنید.
      </p>

      <h2>جمع‌بندی</h2>

      <p>
        <Ltr>TTL</Ltr> حذف خودکار دادهٔ قدیمی و ستون‌های سنگین را در کنار{' '}
        <Ltr>merge</Ltr> و با کمترین هزینه انجام می‌دهد و با پارتیشن ماهانه حتی
        ارزان‌تر می‌شود. <Ltr>mutation</Ltr> کل بخش‌ها را برای تغییر یک ردیف
        بازنویسی می‌کند و باید استثنا بماند. نوشتن نسخهٔ جدید و سپردن تمیزکاری به
        <Ltr>merge</Ltr>، الگوی اصلی <Ltr>ClickHouse</Ltr> است.
      </p>
    </>
  )
}
