import { Clickhouse2NullableExplainer } from '../../components/simulators/Clickhouse2NullableExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const nullableDesign = `closed_at  Nullable(DateTime)`

const splitDesign = `closed_at  DateTime   -- 1970-01-01 یعنی هنوز بسته نشده
is_closed  UInt8      -- 0 یا 1`

export function Clickhouse2NullableContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در <Ltr>PostgreSQL</Ltr> عادت داریم هر ستونی را که ممکن است خالی باشد{' '}
        <Ltr>Nullable</Ltr> کنیم. در <Ltr>ClickHouse</Ltr> <Ltr>Nullable</Ltr> کار
        می‌کند اما گران است، و تیم بانک این را روی جدول لاگ فهمید. ستون{' '}
        <Ltr>Nullable</Ltr> در <Ltr>ClickHouse</Ltr> جدا از داده، یک بیت‌نقشهٔ
        جداگانه برای هر ردیف نگه می‌دارد که بگوید مقدار <Ltr>null</Ltr> است یا نه.
      </p>

      <h2>چرا Nullable گران است؟</h2>

      <p>
        نمودار تعاملی زیر همان ستون را با بیت‌نقشه‌اش نشان می‌دهد و بعد سه راه
        جایگزین را گام‌به‌گام مقایسه می‌کند: مقدار پیش‌فرض معنادار، ستون بولی
        جداگانه و محدود کردن <Ltr>Nullable</Ltr> به ستون‌های کم‌خطر.
      </p>

      <Clickhouse2NullableExplainer />

      <p>
        در گام ۲ نمودار، بیت‌نقشهٔ جدا از داده دیده می‌شود و در گام ۳ هزینهٔ خواندن
        دو برابر و فشرده‌سازی بدتر؛ گام‌های ۴ و ۵ هم دو جایگزین اصلی را نشان
        می‌دهند.
      </p>

      <h2>سه راه برای فرار از Nullable</h2>

      <p>
        <strong>راه اول: مقدار پیش‌فرض معنادار.</strong> اگر ستون «کد خطای تراکنش»
        است و بیشتر تراکنش‌ها موفق‌اند، به جای <Ltr>NULL</Ltr> از صفر یا رشتهٔ خالی
        استفاده کنید و در گزارش‌ها صفر را «بدون خطا» تفسیر کنید. اگر ستون «شعبه»
        است و همیشه مقدار دارد، <Ltr>Nullable</Ltr> لازم ندارد.
      </p>

      <p>
        <strong>راه دوم: نوع‌های خاص یا ستون بولی.</strong> برای اعداد،{' '}
        <Ltr>Nullable</Ltr> وجود دارد اما جایگزین کم‌هزینه‌تر این است که ستون را
        عادی بگیرید و «مقدار نامعتبر» را با یک عدد نشانگر مانند ۰ یا یک مقدار مرزی
        نشان دهید. برای ستون‌هایی که واقعاً باید سه حالت داشته باشند، مثل «تا این
        لحظه بسته نشده»، یک ستون بولی جداگانه بگذارید که وضعیت را نگه دارد.
      </p>

      <p>
        تیم بانک یک ستون «زمان بسته شدن پرونده» را که در ۹۹ درصد ردیف‌ها خالی بود،
        به دو ستون تبدیل کرد: یک ستون <Ltr>DateTime</Ltr> با مقدار صفر به‌عنوان
        نشانه و یک ستون بولی «بسته شده». خواندن این دو ستون از خواندن یک ستون{' '}
        <Ltr>Nullable</Ltr> سریع‌تر بود.
      </p>

      <CodeBlock
        code={nullableDesign}
        language="sql"
        filename="قبل: یک ستون Nullable"
      />

      <CodeBlock
        code={splitDesign}
        language="sql"
        filename="بعد: DateTime نشانه + پرچم بولی"
      />

      <p>
        <strong>راه سوم: Nullable فقط برای ستون‌های کم‌حجم و کم‌تکرار.</strong> ستون{' '}
        <Ltr>Nullable</Ltr> روی جدولی که میلیاردها ردیف دارد و در هر کوئری خوانده
        می‌شود، هزینهٔ واقعی دارد. اگر ستونی به‌ندرت خوانده می‌شود و ردیف‌های کمی
        دارد، <Ltr>Nullable</Ltr> اشکالی ندارد.
      </p>

      <h2>نکتهٔ مهاجرت</h2>

      <p>
        اگر جدول بزرگی دارید و می‌خواهید ستون <Ltr>Nullable</Ltr> را عوض کنید،{' '}
        <Ltr>ClickHouse</Ltr> امکان تغییر نوع ستون را با <Ltr>ALTER</Ltr> دارد، اما
        این تغییر ممکن است داده را بازنویسی کند و روی جدول بزرگ سنگین است. پس بهتر
        است این تصمیم را در طراحی اولیه بگیرید نه بعد از انبار داده.
      </p>

      <Callout variant="warning" title="هر بیت‌نقشه یک هزینه است">
        <p>
          قبل از نوشتن <Ltr>Nullable</Ltr> از خودتان بپرسید: آیا <Ltr>NULL</Ltr> یک
          معنای واقعی متفاوت دارد، یا فقط «خالی» را با یک مقدار پیش‌فرض می‌شد نشان
          داد؟
        </p>
      </Callout>
    </>
  )
}
