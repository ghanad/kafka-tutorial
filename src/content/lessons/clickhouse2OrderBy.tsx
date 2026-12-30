import { Clickhouse2OrderByExplainer } from '../../components/simulators/Clickhouse2OrderByExplainer'
import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const orderBySample = `ORDER BY (branch, date, type)`

const secondTable = `-- جدول اصلی: گزارش‌های شعبه‌محور
ORDER BY (branch, date, type)

-- جدول دوم: گزارش‌های سراسری تاریخ‌محور
ORDER BY (date, branch)`

export function Clickhouse2OrderByContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اینجا مهم‌ترین تفاوت ذهنی <Ltr>ClickHouse</Ltr> با پایگاه داده‌های ردیفی
        است. در <Ltr>PostgreSQL</Ltr>، کلید اصلی یک قید یکتایی است و برای پیدا کردن
        یک ردیف به کار می‌رود. در <Ltr>ClickHouse</Ltr>، <Ltr>ORDER BY</Ltr> تعیین
        می‌کند داده روی دیسک چطور مرتب شود. این کلید یکتا نیست و اصلاً لازم نیست
        یکتا باشد؛ می‌تواند تکراری باشد و معمولاً هم هست.
      </p>

      <h2>ایندکس خلوت گرنول‌ها</h2>

      <p>
        نمودار تعاملی زیر یک جدول ۱۲ ردیفی را با گرنول‌های کوچک نشان می‌دهد و سه
        کوئری را روی آن اجرا می‌کند تا ببینید کدام گرنول‌ها خوانده و کدام‌ها حذف
        می‌شوند.
      </p>

      <Clickhouse2OrderByExplainer />

      <p>
        در گام ۲ نمودار، ایندکس خلوت با کمترین و بیشترین مقدار هر گرنول دیده می‌شود؛
        گام‌های ۳ تا ۵ نشان می‌دهند چرا فیلتر روی <Ltr>branch</Ltr> گرنول حذف
        می‌کند ولی فیلتر فقط روی <Ltr>date</Ltr> تمام گرنول‌ها را می‌خواند.
      </p>

      <p>
        چرا مهم است؟ چون <Ltr>ClickHouse</Ltr> برای یافتن داده دنبال ردیف نمی‌گردد،
        دنبال بلوک می‌گردد. داده به بخش‌هایی (<Ltr>part</Ltr>) تقسیم شده و هر{' '}
        <Ltr>part</Ltr> به بلوک‌های کوچک‌تری به نام <Ltr>granule</Ltr> (معمولاً
        ۸۱۹۲ ردیف) تقسیم می‌شود. برای هر بلوک، <Ltr>ClickHouse</Ltr> کمترین و
        بیشترین مقدار ستون‌های کلید را نگه می‌دارد. این ایندکس بسیار کوچک و خلوت
        (sparse) است؛ در جدولی با میلیون‌ها ردیف، تعداد ورودی‌های ایندکس فقط چند
        هزار است و همه در حافظه جا می‌شود.
      </p>

      <h2>قانون طراحی کلید مرتب‌سازی</h2>

      <p>
        وقتی کوئری روی شرط <Ltr>ORDER BY</Ltr> فیلتر می‌گذارد، موتور گرنول‌های
        ممکن را حذف می‌کند و فقط بلوک‌های مرتبط را از دیسک می‌خواند. اگر شرط شما
        روی ستونی باشد که در <Ltr>ORDER BY</Ltr> نیست، هیچ گرنولی حذف نمی‌شود و
        تمام جدول خوانده می‌شود. این تفاوت بین یک کوئری نیم‌ثانیه‌ای و یک کوئری
        سی‌ثانیه‌ای است، بدون اینکه هیچ چیز دیگری عوض شده باشد.
      </p>

      <p>
        ستون‌هایی را اول بگذارید که بیشتر در فیلترهای کوئری می‌آیند، بعد از آن‌ها
        ستون‌هایی که برای گروه‌بندی استفاده می‌شوند. ترتیب مهم است چون ایندکس فقط
        به ترتیب پیشوند کار می‌کند. اگر{' '}
        <Ltr>ORDER BY (branch, date, type)</Ltr> باشد، کوئری که فقط روی{' '}
        <Ltr>date</Ltr> فیلتر می‌زند از ایندکس بهره نمی‌برد؛ اما کوئری روی{' '}
        <Ltr>branch</Ltr> یا <Ltr>branch</Ltr> و <Ltr>date</Ltr> کاملاً بهره
        می‌برد.
      </p>

      <CodeBlock code={orderBySample} language="sql" filename="کلید مرتب‌سازی جدول تراکنش‌ها" />

      <p>
        برای بانک آرین، تیم به این رسید که <Ltr>ORDER BY (branch, date, type)</Ltr>{' '}
        باشد، چون بیشتر گزارش‌ها به تفکیک شعبه و بازهٔ زمانی هستند. بعداً که
        گزارش‌های سراسری اضافه شد، یک جدول دیگر با{' '}
        <Ltr>ORDER BY (date, branch)</Ltr> ساختند. تکرار داده در دو جدول با
        ترتیب‌های مختلف، در <Ltr>ClickHouse</Ltr> روشی معمول و ارزان است.
      </p>

      <CodeBlock code={secondTable} language="sql" filename="دو ترتیب برای دو نوع گزارش" />

      <h2>ORDER BY در برابر PRIMARY KEY</h2>

      <p>
        یک تصور غلط رایج: <Ltr>ORDER BY</Ltr> را با <Ltr>PRIMARY KEY</Ltr> جدا
        ننویسید. در <Ltr>ClickHouse</Ltr> اگر <Ltr>PRIMARY KEY</Ltr> ندهید، همان{' '}
        <Ltr>ORDER BY</Ltr> به عنوان کلید اصلی استفاده می‌شود. اگر{' '}
        <Ltr>PRIMARY KEY</Ltr> بدهید، باید پیشوندی از <Ltr>ORDER BY</Ltr> باشد و
        کاری که می‌کند این است که بخش کوچک‌تری از ستون‌های مرتب‌سازی را در ایندکس
        نگه می‌دارد. برای بیشتر موارد، <Ltr>ORDER BY</Ltr> کافی است.
      </p>

      <Callout variant="tip" title="سؤال اول طراحی">
        <p>
          قبل از نوشتن <Ltr>ORDER BY</Ltr>، لیست فیلترهای واقعی کوئری‌ها را بنویسید
          و پرتکرارترین پیشوند را اول بگذارید.
        </p>
      </Callout>
    </>
  )
}
