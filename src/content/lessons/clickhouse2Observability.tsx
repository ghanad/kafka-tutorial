import { Clickhouse2ObservabilityExplainer } from '../../components/simulators/Clickhouse2ObservabilityExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const partsCountQuery = `SELECT
    table,
    count() AS active_parts
FROM system.parts
WHERE database = 'analytics' AND active
GROUP BY table
ORDER BY active_parts DESC`

const mergesQuery = `SELECT
    table,
    result_part_name,
    elapsed,
    progress,
    rows_read,
    rows_written
FROM system.merges
ORDER BY elapsed DESC`

const mutationsQuery = `SELECT
    mutation_id,
    table,
    command,
    create_time,
    parts_to_do,
    is_done,
    latest_fail_reason
FROM system.mutations
WHERE is_done = 0
ORDER BY create_time`

const diskByMonthQuery = `SELECT
    table,
    partition,
    formatReadableSize(sum(bytes_on_disk)) AS disk
FROM system.parts
WHERE database = 'analytics' AND active
GROUP BY table, partition
ORDER BY table, partition`

export function Clickhouse2ObservabilityContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        همهٔ آنچه در این فصل گفتیم قابل مشاهده است و <Ltr>DevOps</Ltr> باید عادت کند
        این مشاهده را بخشی از کار روزمره کند. سه جدول سیستمی برای همین ساخته شده‌اند:{' '}
        <Ltr>system.parts</Ltr>، <Ltr>system.merges</Ltr> و{' '}
        <Ltr>system.mutations</Ltr>. با همین سه جدول می‌توان فهمید جدول سالم است یا
        دارد زیر بار درج‌های ریز خفه می‌شود.
      </p>

      <p>
        نمودار تعاملی زیر هر سه جدول را با نمونهٔ واقعی نشان می‌دهد و بعد سه کوئری
        پایش ثابت بانک آرین و منحنی شبانهٔ تعداد بخش‌ها را می‌سازد.
      </p>

      <Clickhouse2ObservabilityExplainer />

      <p>
        در گام ۲ نمودار، عدد ۴۸ برای جدول لاگ‌ها در برابر ۲ برای جدول تراکنش‌ها زنگ
        خطر است؛ گام ۶ هم نشان می‌دهد همین عدد بعد از درج شبانه بالا می‌رود و تا
        صبح پایین می‌آید. تفاوت این دو حالت همان چیزی است که پایش باید تشخیص دهد.
      </p>

      <h2>system.parts: اولین جای بررسی سلامت جدول</h2>

      <p>
        <Ltr>system.parts</Ltr> برای هر بخش هر جدول یک ردیف دارد: نام جدول، نام
        بخش، تعداد ردیف‌ها، حجم روی دیسک، حجم بازشده در حافظه، و وضعیت بخش که فعال
        است یا نشان‌دارشده برای حذف. این جدول اولین جایی است که باید بروید وقتی
        می‌خواهید بدانید جدول سالم است یا بخش‌های خرد انباشته شده‌اند. کوئری ساده‌ای
        که تعداد بخش‌های فعال هر جدول را بشمارد، اگر عددی در ده‌ها یا بالاتر دید،
        زنگ خطر است.
      </p>

      <CodeBlock
        code={partsCountQuery}
        language="sql"
        filename="تعداد بخش‌های فعال هر جدول"
      />

      <h2>system.merges: چه چیزی در حال ادغام است؟</h2>

      <p>
        <Ltr>system.merges</Ltr> کارهای ادغام در حال اجرا را نشان می‌دهد: کدام
        بخش‌ها با هم ادغام می‌شوند، چه مدتی است در جریان است و چه نسبتی از کار
        انجام شده. در ساعات اوج درج، این جدول پر است و طبیعی است. اگر همیشه پر باشد
        و بخش‌ها همیشه خرد بمانند، درج‌ها خیلی ریزند.
      </p>

      <CodeBlock
        code={mergesQuery}
        language="sql"
        filename="ادغام‌های در حال اجرا"
      />

      <h2>system.mutations: کارهای بازنویسی</h2>

      <p>
        <Ltr>system.mutations</Ltr> کارهای بازنویسی را با وضعیت پیشرفتشان فهرست
        می‌کند. وقتی کسی از تیم <Ltr>mutation</Ltr> سنگینی اجرا کرده و فراموش کرده،
        همین جدول است که شما را نجات می‌دهد. ستون‌های <Ltr>parts_to_do</Ltr>،{' '}
        <Ltr>is_done</Ltr> و <Ltr>latest_fail_reason</Ltr> تصویر کاملی از کارهای
        در جریان و ناموفق می‌دهند.
      </p>

      <CodeBlock
        code={mutationsQuery}
        language="sql"
        filename="mutationهای تمام‌نشده"
      />

      <h2>سه کوئری پایش ثابت بانک آرین</h2>

      <p>
        برای بانک آرین سه کوئری پایش ثابت تعریف شد: تعداد بخش‌های فعال هر جدول،
        تعداد ادغام در حال اجرا در کل سرور، و حجم دیسک جدول‌ها بر حسب ماه. هر سه
        روی داشبورد گذاشته شد. بعد از چند هفته، الگوها خودشان را نشان دادند: بعد از
        درج شبانهٔ لاگ‌ها تعداد بخش بالا می‌رفت و تا صبح با ادغام‌ها فروکش می‌کرد.
        همین منحنی، بهترین توضیح آموزشی برای مدیران بود که بفهمند «پس‌زمینه» یعنی
        چه.
      </p>

      <CodeBlock
        code={diskByMonthQuery}
        language="sql"
        filename="حجم دیسک فعال به تفکیک پارتیشن ماهانه"
      />

      <Callout variant="tip" title="چند عادت پایشی">
        <p>
          عدد بخش‌های فعال هر جدول را روی داشبورد بگذارید، در اوج بار یک بار{' '}
          <Ltr>system.merges</Ltr> را ببینید، و هفته‌ای یک بار{' '}
          <Ltr>system.mutations</Ltr> را برای کارهای تمام‌نشده یا ناموفق بررسی کنید.
          عدد بخش‌ها را در بازه‌های زمانی مقایسه کنید، نه فقط در یک لحظه.
        </p>
      </Callout>

      <h2>اشتباه‌های رایج در پایش</h2>

      <p>
        <strong>ترس از هر ادغام در حال اجرا:</strong> دیدن چند <Ltr>merge</Ltr> در{' '}
        <Ltr>system.merges</Ltr> در ساعات شلوغ نشانهٔ سلامت است. مشکل وقتی است که
        بخش‌های فعال زیاد بمانند یا تعداد mergeها همیشه سقف‌خورده باشد.
      </p>

      <p>
        <strong>فراموش کردن بخش‌های غیرفعال:</strong> در <Ltr>system.parts</Ltr> اگر{' '}
        <Ltr>active = 0</Ltr> را در شمارش بیاورید، عدد بزرگ‌تر از واقعیت می‌شود.
        همیشه <Ltr>active</Ltr> را فیلتر کنید تا بخش‌های نشان‌دار برای حذف را با بخش‌های
        فعال اشتباه نگیرید.
      </p>

      <p>
        <strong>نگاه نکردن به mutationهای فراموش‌شده:</strong> کارهای بازنویسی
        سنگین می‌توانند ساعت‌ها صف و دیسک را مشغول کنند. پایش{' '}
        <Ltr>system.mutations</Ltr> بخشی از همان عادت روزمره است.
      </p>

      <h2>جمع‌بندی فصل</h2>

      <p>
        <Ltr>MergeTree</Ltr> داده را به <Ltr>part</Ltr>های مستقل می‌نویسد، مرتب و
        ایندکس‌شده بر اساس کلید <Ltr>ORDER BY</Ltr>، و حلقهٔ پس‌زمینه بخش‌ها را
        ادغام می‌کند تا تعدادشان کم و اندازه‌شان بزرگ بماند. کار درست، درج درشت و
        کم‌تعداد است. خانوادهٔ موتورهای مشتق‌شده منطق تمیزکاری را به ادغام می‌سپارند.{' '}
        <Ltr>TTL</Ltr> حذف خودکار داده را ارزان می‌کند و <Ltr>mutation</Ltr> باید
        استثنا بماند. و همهٔ این‌ها را می‌توان با <Ltr>system.parts</Ltr>،{' '}
        <Ltr>system.merges</Ltr> و <Ltr>system.mutations</Ltr> دید.
      </p>

      <p>
        فصل چهارم اینجا تمام می‌شود. در فصل پنجم سراغ درج و جریان داده می‌رویم:{' '}
        <Ltr>Kafka</Ltr>، <Ltr>CDC</Ltr> و <Ltr>Materialized View</Ltr>؛ همان‌جا
        می‌بینیم بافر و جدول‌های جریانی چطور دسته‌های درشت و تمیز را به{' '}
        <Ltr>MergeTree</Ltr> می‌رسانند.
      </p>
    </>
  )
}
