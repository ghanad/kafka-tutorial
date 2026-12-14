import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisKeysContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در <Ltr>Redis</Ltr> همه‌چیز با یک کلید شروع می‌شود: مقدار داده، زمان
        انقضا و نتیجه پیمایش، همه به نام کلید گره خورده‌اند. در این درس اول
        قرارداد نام‌گذاری را می‌بینیم، بعد دستورهای پایه‌ای که روی هر کلید کار
        می‌کنند، و در آخر اینکه چرا <Ltr>KEYS</Ltr> در production خطرناک است و
        <Ltr> SCAN</Ltr> چه چیزی را تضمین می‌کند و چه چیزی را نه.
      </p>

      <h2>نام‌گذاری کلید</h2>
      <p>
        <Ltr>Redis</Ltr> فضای نام ندارد؛ دونقطه فقط یک قرارداد انسانی است، نه
        بخشی از ساختار داده. اما همین قرارداد ساده، خواندن کلید و پیمایش
        دسته‌ای را ممکن می‌کند. الگوی رایج سه بخش دارد: موجودیت، شناسه و فیلد.
      </p>
      <CodeBlock
        language="bash"
        code={`SET user:42:name "Ali"
SET user:42:email "ali@example.com"
HSET cart:42 product:7 2

# با چند سرویس روی یک Redis، پیشوند برنامه را هم اضافه کنید
SET shop:cache:product:7:v3 "{...}"`}
      />
      <p>چند قاعده عملی که بعداً به‌درد می‌خورد:</p>
      <ul>
        <li>
          کلید را با پیشوند برنامه شروع کنید تا کلیدهای سرویس‌های مختلف روی یک
          <Ltr> Redis</Ltr> با هم قاطی نشوند.
        </li>
        <li>
          نام را خوانا اما کوتاه نگه دارید. کلیدها هم حافظه می‌گیرند و روی
          میلیون‌ها کلید، هر بایت اضافه جمع می‌شود.
        </li>
        <li>
          کلیدها هر بایتی را می‌پذیرند، اما فاصله و خط جدید را در نام نگذارید؛
          دیباگ و کپی‌کردنشان سخت می‌شود.
        </li>
        <li>
          داده‌ای که مدام عوض می‌شود (مثل زمان دقیق یا شناسه درخواست) را در
          پیشوند نگذارید؛ پیمایش دسته‌ای با الگو را غیرممکن می‌کند.
        </li>
      </ul>

      <h2>دستورهای پایه روی کلید</h2>
      <p>
        قبل از هر کاری روی یک کلید دو سؤال را جواب بدهید: آیا وجود دارد و از چه
        نوعی است؟ پاسخ این دو سؤال، خطای <Ltr>WRONGTYPE</Ltr> را قبل از وقوع
        می‌گیرد.
      </p>
      <CodeBlock
        language="bash"
        code={`EXISTS user:42:name      # 1 اگر هست، 0 اگر نیست
TYPE user:42:name        # string
TYPE cart:42             # hash

DEL user:42:email        # 1 اگر حذف شد
UNLINK big:list          # حذف بدون توقف سرور
RENAME user:42:name user:42:fullName

DBSIZE                   # تعداد کلیدهای دیتابیس جاری`}
      />
      <p>
        <Ltr>TYPE</Ltr> نوع ساختمان داده را برمی‌گرداند و <Ltr>none</Ltr> یعنی
        کلید وجود ندارد. <Ltr>DEL</Ltr> حافظه را همان لحظه آزاد می‌کند؛ برای
        کلیدهای بزرگ این کار سرور را متوقف می‌کند. <Ltr>UNLINK</Ltr> کلید را
        فوراً از فضای نام برمی‌دارد و آزادسازی حافظه را به پس‌زمینه می‌سپارد.
      </p>

      <h2>انقضا: EXPIRE، TTL و PERSIST</h2>
      <p>
        انقضا همان چیزی است که <Ltr>Redis</Ltr> را برای کش، کد تأیید و سشن
        مناسب می‌کند: داده خودش کنار می‌رود و لازم نیست کار پاک‌سازی بنویسید.
        انقضا را می‌توان هنگام نوشتن یا بعد از آن تعیین کرد.
      </p>
      <CodeBlock
        language="bash"
        code={`SET code 1234 EX 300        # انقضا هنگام نوشتن، به ثانیه
SET code 1234 PX 300000     # همان، به میلی‌ثانیه
SETEX code 300 1234         # معادل SET ... EX

EXPIRE code 300             # تعیین انقضا برای کلید موجود
TTL code                    # ثانیه باقی‌مانده
PTTL code                   # میلی‌ثانیه باقی‌مانده
PERSIST code                # حذف انقضا؛ کلید ماندگار می‌شود
GETEX code EX 600           # خواندن و تمدید در یک رفت‌وبرگشت`}
      />
      <table>
        <thead>
          <tr>
            <th>خروجی <Ltr>TTL</Ltr></th>
            <th>معنی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>عدد نامنفی</td>
            <td>ثانیه باقی‌مانده تا انقضا</td>
          </tr>
          <tr>
            <td><Ltr>-1</Ltr></td>
            <td>کلید وجود دارد اما انقضا ندارد</td>
          </tr>
          <tr>
            <td><Ltr>-2</Ltr></td>
            <td>کلید وجود ندارد</td>
          </tr>
        </tbody>
      </table>
      <p>
        <Ltr>EXPIRE</Ltr> اگر کلید وجود نداشته باشد <Ltr>0</Ltr> برمی‌گرداند و
        اگر مقدار صفر یا منفی بگیرد، کلید را حذف می‌کند.
      </p>

      <Callout variant="warning" title="SET انقضای قبلی را پاک می‌کند">
        <p>
          اگر کلیدی <Ltr>TTL</Ltr> دارد و با <Ltr>SET</Ltr> بازنویسی شود، انقضا
          حذف می‌شود؛ مگر <Ltr>KEEPTTL</Ltr> بدهید. اما دستورهایی مثل
          <Ltr> INCR</Ltr>، <Ltr>LPUSH</Ltr> و <Ltr>HSET</Ltr> انقضا را دست
          نمی‌زنند. همین تفاوت، منبع خطاهایی است که چند ساعت بعد و در قالب
          «چرا این کلید تمام نمی‌شود؟» خودشان را نشان می‌دهند.
        </p>
      </Callout>

      <DeepDive title="انقضا در واقع چطور اجرا می‌شود">
        <p>
          <Ltr>Redis</Ltr> برای هر کلید تایمر جدا نمی‌سازد. انقضا دو مسیر دارد:
          یکی وقتی کلید خوانده یا نوشته می‌شود (انقضای غیرفعال) و دیگری یک چرخه
          دوره‌ای در پس‌زمینه (انقضای فعال).
        </p>
        <ul>
          <li>
            در مسیر غیرفعال، هر دسترسی به کلید اول تاریخ انقضا را بررسی می‌کند و
            اگر گذشته باشد، کلید حذف می‌شود.
          </li>
          <li>
            در مسیر فعال، <Ltr>Redis</Ltr> حدود ده بار در ثانیه نمونه‌ای از
            کلیدهای دارای انقضا را می‌گیرد، منقضی‌ها را حذف می‌کند و اگر سهم
            منقضی‌ها زیاد باشد دور بعدی را ادامه می‌دهد.
          </li>
          <li>
            نتیجه این است که <Ltr>TTL</Ltr> یک قرارداد تقریبی است: کلید بعد از
            انقضا دیگر برگردانده نمی‌شود، اما آزادسازی حافظه‌اش می‌تواند کمی
            دیرتر اتفاق بیفتد.
          </li>
          <li>
            روی replica، انقضا مستقل اجرا نمی‌شود؛ replica منتظر دستور حذف از
            master می‌ماند و فقط کلیدهای منقضی را در پاسخ‌ها نشان نمی‌دهد.
          </li>
        </ul>
      </DeepDive>

      <h2>SCAN در برابر KEYS</h2>
      <p>
        <Ltr>KEYS</Ltr> همه کلیدهای منطبق را در یک پاسخ برمی‌گرداند. چون
        <Ltr> Redis</Ltr> دستورها را تک‌نخی اجرا می‌کند، تا پایان پیمایش هیچ
        دستور دیگری اجرا نمی‌شود؛ روی چند میلیون کلید این یعنی چند ثانیه توقف
        کامل سرور.
      </p>
      <p>
        <Ltr>SCAN</Ltr> پیمایش را به فراخوانی‌های کوچک می‌شکند. هر فراخوانی بخشی
        از فضای کلید را می‌گردد و یک cursor برمی‌گرداند؛ تا وقتی cursor به
        <Ltr> 0</Ltr> نرسیده، پیمایش تمام نشده است.
      </p>
      <CodeBlock
        language="bash"
        code={`SCAN 0 MATCH session:* COUNT 100
1) "17408"          # cursor بعدی
2) 1) "session:abc123"
   2) "session:def456"

# ادامه از همان cursor
SCAN 17408 MATCH session:* COUNT 100
1) "0"              # پیمایش تمام شد`}
      />
      <p>
        دو نکته که اغلب اشتباه فهمیده می‌شوند: <Ltr>COUNT</Ltr> یک راهنماست، نه
        اندازه دقیق صفحه؛ ممکن است صفر آیتم یا چند برابر آن برگردد.
        <Ltr> MATCH</Ltr> هم بعد از خواندن کلید فیلتر می‌کند، پس پیمایش
        <Ltr> SCAN 0 MATCH session:*</Ltr> به اندازه پیمایش کل فضای کلید هزینه
        دارد، نه به اندازه تعداد <Ltr>session</Ltr>ها.
      </p>
      <table>
        <thead>
          <tr>
            <th>دستور</th>
            <th>رفتار روی سرور</th>
            <th>کاربرد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>KEYS pattern</Ltr></td>
            <td>
              یک‌جا و <Ltr>O(N)</Ltr>؛ سرور تا پایان پیمایش مسدود می‌ماند
            </td>
            <td>دیباگ روی محیط توسعه</td>
          </tr>
          <tr>
            <td><Ltr>SCAN cursor MATCH ... COUNT ...</Ltr></td>
            <td>تکه‌تکه؛ هر فراخوانی کوتاه است</td>
            <td>production</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="warning" title="SCAN تضمین کامل نمی‌دهد">
        <p>
          هر کلیدی که از ابتدا تا پایان پیمایش وجود داشته باشد، حتماً دست‌کم یک
          بار برگردانده می‌شود. اما کلیدی که وسط پیمایش اضافه یا حذف شود ممکن
          است دیده نشود، و یک کلید ممکن است دو بار برگردد. پس
          <Ltr> SCAN</Ltr> برای فهرست‌کردن مناسب است، نه برای شمارش دقیق.
        </p>
      </Callout>

      <p>
        در <Ltr>Redis Cluster</Ltr> هر <Ltr>SCAN</Ltr> فقط نود متصلی را می‌گردد
        که دستور را دریافت کرده؛ برای دیدن کل خوشه باید روی هر master جداگانه
        اسکن کنید.
      </p>

      <Callout variant="info" title="وقتی به فهرست همیشه‌به‌روز نیاز دارید">
        <p>
          اگر منطق برنامه به «همه کلیدهای این دسته» وابسته است، به‌جای پیمایش
          گاه‌به‌گاه، خود فهرست را نگه دارید: هنگام ساختن کلید آن را به یک
          <Ltr> Set</Ltr> اضافه کنید و هنگام حذف بردارید. این کار پیمایش را
          ساده می‌کند، اما هزینه نگهداری دارد و آن <Ltr>Set</Ltr> هم می‌تواند
          خودش کلید بزرگ و پرترافیک شود.
        </p>
      </Callout>

      <h2>اشتباه‌های رایج</h2>
      <ul>
        <li>
          اجرای <Ltr>KEYS *</Ltr> روی سرور production؛ حتی یک بار هم می‌تواند
          باعث timeout کل برنامه شود.
        </li>
        <li>
          بازنویسی کلید دارای <Ltr>TTL</Ltr> با <Ltr>SET</Ltr> و از دست دادن
          انقضا بدون اینکه کسی متوجه شود.
        </li>
        <li>
          انتظار دقت میلی‌ثانیه‌ای از <Ltr>TTL</Ltr> و ساختن منطق برنامه بر
          اساس «سر ساعت منقضی می‌شود».
        </li>
        <li>
          گذاشتن شناسه یکتا یا زمان در پیشوند کلید و بعد تلاش برای پیمایش
          دسته‌ای با <Ltr>MATCH</Ltr>.
        </li>
      </ul>

      <p>
        تا اینجا کلیدها را ساختیم، منقضی کردیم و پیمایش کردیم؛ اما مقدارشان را
        هنوز جدی نگرفته‌ایم. ساده‌ترین و پرکاربردترین نوع داده،
        <Ltr> String</Ltr> است و درس بعد با آن شروع می‌شود: خواندن و نوشتن،
        شمارنده اتمی و عملیات بیتی.
      </p>
    </>
  )
}

export function RedisStringsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        در درس قبل کلیدها را ساختیم، منقضی کردیم و پیمایش کردیم؛ اما مقدارشان را
        جدی نگرفتیم. ساده‌ترین مقدار در <Ltr>Redis</Ltr> یک رشته است:
        <Ltr> String</Ltr>. همین نوع ساده پرکاربردترین نوع <Ltr>Redis</Ltr> است،
        چون هم متن و <Ltr>JSON</Ltr> را نگه می‌دارد، هم عدد را و هم بایت خام. در
        این درس با خواندن و نوشتن شروع می‌کنیم، بعد شمارنده اتمی، نوشتن شرطی و
        دستورهای چندکلیدی را می‌بینیم و در آخر سراغ عملیات بیتی می‌رویم.
      </p>

      <h2>رشته، هر بایتی که بخواهید</h2>
      <p>
        <Ltr>Redis</Ltr> رشته را دنباله‌ای از بایت ذخیره می‌کند و به محتوایش کاری
        ندارد. یعنی می‌توانید در یک کلید متن ساده، یک سند <Ltr>JSON</Ltr>، خروجی
        <Ltr> MessagePack</Ltr> یا حتی تصویر بگذارید. سقف اندازه مقدار ۵۱۲
        مگابایت است؛ اما این سقف یک امکان است، نه توصیه. مقدارهای بزرگ هم
        latency می‌سازند و هم حافظه را به‌سرعت پر می‌کنند؛ در درس
        <Ltr> Big Keys</Ltr> به آن برمی‌گردیم.
      </p>
      <p>
        عدد هم رشته است. وقتی <Ltr>SET visits 10</Ltr> می‌زنید، مقدار در واقع دو
        کاراکتر «۱» و «۰» است؛ فقط دستورهایی مثل <Ltr>INCR</Ltr> این بایت‌ها را
        عدد تفسیر می‌کنند.
      </p>
      <Callout variant="info" title="طول بر حسب بایت است، نه کاراکتر">
        <p>
          <Ltr>STRLEN</Ltr> تعداد بایت را برمی‌گرداند. متن فارسی در
          <Ltr> UTF-8</Ltr> معمولاً دو بایت برای هر حرف دارد، پس
          <Ltr> STRLEN</Ltr> روی «سلام» عدد <Ltr>8</Ltr> می‌دهد، نه
          <Ltr> 4</Ltr>. اگر طول کاراکتری می‌خواهید، باید در سمت برنامه
          حسابش کنید.
        </p>
      </Callout>

      <h2>خواندن و نوشتن: SET و GET</h2>
      <CodeBlock
        language="bash"
        code={`SET user:42:name "Ali"        # OK
GET user:42:name              # "Ali"
GET user:42:missing           # (nil)

SET user:42:name "Ali Rezaei" # بازنویسی مقدار قبلی
APPEND user:42:name "!"       # 11  (طول جدید)
STRLEN user:42:name           # 11

GETDEL session:abc            # مقدار را بخوان و کلید را حذف کن

SET coupon:7 "DISCOUNT-2500-USD"
GETRANGE coupon:7 9 12        # "2500"
SETRANGE coupon:7 9 "3500"    # 17  (طول جدید)`}
      />
      <p>
        <Ltr>GET</Ltr> برای کلید ناموجود <Ltr>nil</Ltr> برمی‌گرداند، نه خطا؛
        پس «کلید نیست» و «مقدار خالی» را باید در برنامه از هم جدا کنید.
        <Ltr> APPEND</Ltr> مقدار را به انتها اضافه می‌کند و طول جدید را
        برمی‌گرداند. <Ltr>GETRANGE</Ltr> و <Ltr>SETRANGE</Ltr> بخشی از رشته را
        با آفست بایتی می‌خوانند یا بازنویسی می‌کنند؛ برای رکوردهای با عرض ثابت
        یا خواندن سرصفحه یک مقدار بزرگ به کار می‌آیند.
      </p>
      <p>
        <Ltr>SET</Ltr> خودش چند گزینه دارد که جای دستورهای قدیمی‌تر را گرفته‌اند:
      </p>
      <table>
        <thead>
          <tr>
            <th>گزینه</th>
            <th>کار</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>EX</Ltr> / <Ltr>PX</Ltr></td>
            <td>انقضا به ثانیه یا میلی‌ثانیه</td>
          </tr>
          <tr>
            <td><Ltr>EXAT</Ltr> / <Ltr>PXAT</Ltr></td>
            <td>انقضا در یک زمان مطلق (Unix timestamp)</td>
          </tr>
          <tr>
            <td><Ltr>NX</Ltr></td>
            <td>فقط اگر کلید وجود نداشته باشد</td>
          </tr>
          <tr>
            <td><Ltr>XX</Ltr></td>
            <td>فقط اگر کلید از قبل وجود داشته باشد</td>
          </tr>
          <tr>
            <td><Ltr>KEEPTTL</Ltr></td>
            <td>انقضای فعلی کلید را نگه دار</td>
          </tr>
          <tr>
            <td><Ltr>GET</Ltr></td>
            <td>مقدار قبلی را برگردان (از Redis 6.2)</td>
          </tr>
        </tbody>
      </table>
      <p>
        خروجی <Ltr>SET</Ltr> در حالت عادی <Ltr>OK</Ltr> است؛ اگر شرط
        <Ltr> NX</Ltr> یا <Ltr>XX</Ltr> برقرار نباشد، <Ltr>nil</Ltr> برمی‌گردد
        و چیزی نوشته نمی‌شود. <Ltr>KEEPTTL</Ltr> را نمی‌توان با
        <Ltr> EX</Ltr> یا <Ltr>PX</Ltr> ترکیب کرد؛ باید یکی را انتخاب کنید.
      </p>
      <Callout variant="warning" title="SET نوع کلید را هم عوض می‌کند">
        <p>
          <Ltr>SET</Ltr> مقدار قبلی را بدون توجه به نوعش بازنویسی می‌کند. اگر
          کلیدی <Ltr>Hash</Ltr> بوده و روی آن <Ltr>SET</Ltr> بزنید، کل هش از بین
          می‌رود و از آن به بعد کلید یک <Ltr>String</Ltr> است. این رفتار برای
          بازنویسی کامل کش مناسب است، اما برای داده ساختاریافته یعنی از دست
          دادن بی‌صدای داده. یادآوری از درس کلیدها: <Ltr>SET</Ltr> انقضای قبلی
          را هم پاک می‌کند، مگر <Ltr>KEEPTTL</Ltr> بدهید.
        </p>
      </Callout>

      <h2>شمارنده اتمی با INCR</h2>
      <CodeBlock
        language="bash"
        code={`SET visits 0
INCR visits            # 1
INCRBY visits 10       # 11
DECR visits            # 10
DECRBY visits 4        # 6

INCRBYFLOAT ratio 0.1  # "0.1"`}
      />
      <p>
        <Ltr>INCR</Ltr> مقدار را می‌خواند، یک اضافه می‌کند و می‌نویسد؛ هر سه در
        یک عملیات اتمی. چون <Ltr>Redis</Ltr> دستورها را یکی‌یکی اجرا می‌کند، حتی
        با هزار کلاینت هم‌زمان هیچ افزایشی گم نمی‌شود. اگر همین کار را در برنامه
        با <Ltr>GET</Ltr> و <Ltr>SET</Ltr> انجام دهید، دو کلاینت می‌توانند مقدار
        یکسان بخوانند و یکی روی نتیجه دیگری را بازنویسی کند.
      </p>
      <p>
        مقدار باید عدد صحیح و در بازه علامت‌دار ۶۴ بیتی باشد. اگر محتوای کلید عدد
        نباشد، <Ltr>INCR</Ltr> خطا برمی‌گرداند و مقدار را دست نمی‌زند؛ سرریز از
        این بازه هم خطاست، نه چرخش به صفر.
      </p>
      <Callout variant="tip" title="شمارنده با پنجره زمانی">
        <p>
          پایه <Ltr>rate limiting</Ltr> همین است: شمارنده را با
          <Ltr> INCR</Ltr> بالا ببرید و اگر خروجی <Ltr>1</Ltr> بود، یعنی پنجره
          تازه شروع شده و باید <Ltr>EXPIRE</Ltr> بگذارید. الگوریتم‌های دقیق‌تر
          در درس <Ltr>Rate Limiter</Ltr> می‌آید.
        </p>
      </Callout>
      <Callout variant="warning" title="INCRBYFLOAT برای پول مناسب نیست">
        <p>
          <Ltr>INCRBYFLOAT</Ltr> با عدد اعشاری ممیز شناور کار می‌کند و خطای
          گردکردن دارد؛ حتی جمع‌های ساده هم می‌توانند نتیجه دقیق ندهند. برای
          مبلغ، مقدار را به کوچک‌ترین واحد (مثلاً ریال یا سنت) تبدیل کنید و
          <Ltr> INCRBY</Ltr> بزنید.
        </p>
      </Callout>
      <p>
        برای «بخوان و صفر کن» اتمی، قدیم‌ترها از <Ltr>GETSET</Ltr> استفاده
        می‌کردند. از <Ltr>Redis 6.2</Ltr> به بعد همین کار با
        <Ltr> SET counter 0 GET</Ltr> انجام می‌شود و <Ltr>GETSET</Ltr> منسوخ
        شده است.
      </p>

      <h2>نوشتن شرطی: NX، XX و SETNX</h2>
      <p>
        <Ltr>SETNX</Ltr> فقط وقتی می‌نویسد که کلید وجود نداشته باشد و معادل
        قدیمی <Ltr>SET key value NX</Ltr> است. تفاوت مهمشان در انقضاست:
        <Ltr> SETNX</Ltr> گزینه انقضا ندارد، پس اگر بعد از آن
        <Ltr> EXPIRE</Ltr> بزنید دو دستور جدا هستند و بینشان می‌تواند خطا رخ
        دهد. برای قفل همیشه <Ltr>SET key value NX EX 30</Ltr> بزنید تا گرفتن قفل
        و انقضا یک‌جا انجام شود.
      </p>
      <CodeBlock
        language="bash"
        code={`SET lock:report "worker-1" NX EX 60   # OK
SET lock:report "worker-2" NX EX 60   # (nil)  کسی دیگر قفل را دارد

SET cache:product:7 "{...}" XX        # فقط اگر کلید از قبل هست`}
      />
      <p>
        <Ltr>XX</Ltr> عکس <Ltr>NX</Ltr> است: فقط روی کلید موجود می‌نویسد. کاربردش
        جایی است که نمی‌خواهید یک کلید منقضی‌شده را با مقدار کهنه دوباره زنده
        کنید.
      </p>
      <Callout variant="warning" title="قفل ساده کافی نیست">
        <p>
          قفل با <Ltr>SET NX EX</Ltr> باید هنگام آزادسازی بررسی کند که همچنان
          مالک قفل است. اگر نگه‌دارنده اصلی کند شود و قفل منقضی شود، آزادسازی
          کورکورانه قفل کسی دیگر را می‌شکند. الگوی کامل در درس
          <Ltr> Distributed Lock</Ltr> آمده است.
        </p>
      </Callout>

      <h2>چند کلید در یک رفت‌وبرگشت: MSET و MGET</h2>
      <CodeBlock
        language="bash"
        code={`MSET user:42:name "Ali" user:42:city "Tehran" user:42:plan "pro"
MGET user:42:name user:42:city user:42:missing
# 1) "Ali"
# 2) "Tehran"
# 3) (nil)

MSETNX a 1 b 2    # 1 اگر هیچ‌کدام وجود نداشتند، 0 اگر یکی وجود داشت`}
      />
      <p>
        <Ltr>MSET</Ltr> همه کلیدها را یک‌جا می‌نویسد و اتمی است: هیچ کلاینتی
        وضعیت نیمه‌کاره نمی‌بیند. <Ltr>MGET</Ltr> برای کلید ناموجود
        <Ltr> nil</Ltr> برمی‌گرداند و ترتیب خروجی همان ترتیب ورودی است.
        <Ltr> MSETNX</Ltr> فقط وقتی می‌نویسد که همه کلیدها تازه باشند؛ اگر یکی
        وجود داشته باشد، هیچ‌کدام نوشته نمی‌شود.
      </p>
      <p>
        ارزش اصلی این دستورها کم‌کردن رفت‌وبرگشت است. سه <Ltr>GET</Ltr> جدا یعنی
        سه بار رفت‌وبرگشت شبکه؛ یک <Ltr>MGET</Ltr> یعنی یکی. برای دسته‌های
        بزرگ‌تر از <Ltr>pipeline</Ltr> استفاده کنید که در فصل تراکنش‌ها می‌آید.
      </p>

      <DeepDive title="رشته در حافظه: encoding و هزینه">
        <p>
          <Ltr>Redis</Ltr> برای رشته سه encoding دارد و انتخابش خودکار است:
        </p>
        <ul>
          <li>
            <Ltr>int</Ltr>: اگر مقدار عدد صحیح و در بازه عددی داخلی باشد، به‌جای
            متن به‌صورت عدد ذخیره می‌شود.
          </li>
          <li>
            <Ltr>embstr</Ltr>: رشته‌های کوتاه (حدود ۴۴ بایت) در یک تکه حافظه
            کنار شیء کلید قرار می‌گیرند و یک تخصیص حافظه صرفه‌جویی می‌شود.
          </li>
          <li>
            <Ltr>raw</Ltr>: رشته‌های بزرگ‌تر جداگانه تخصیص می‌گیرند.
          </li>
        </ul>
        <p>
          <Ltr>APPEND</Ltr> و <Ltr>SETRANGE</Ltr> روی مقدار <Ltr>int</Ltr> یا
          <Ltr>embstr</Ltr> باعث تبدیل به <Ltr>raw</Ltr> می‌شوند. آستانه‌ها
          جزئیات پیاده‌سازی‌اند و بین نسخه‌ها تغییر می‌کنند؛ برای تصمیم طراحی
          همین کافی است که بدانید هر کلید سربار خودش را دارد و میلیون‌ها کلید
          کوچک گران‌تر از چند کلید بزرگ تمام می‌شوند.
        </p>
      </DeepDive>

      <DeepDive title="عملیات بیتی روی رشته‌ها">
        <p>
          چون <Ltr>String</Ltr> در واقع بایت است، می‌توان آن را آرایه‌ای از بیت
          دید و هر بیت را با آفست آدرس داد. <Ltr>SETBIT</Ltr> و
          <Ltr> GETBIT</Ltr> یک بیت را می‌نویسند یا می‌خوانند،
          <Ltr> BITCOUNT</Ltr> بیت‌های روشن را می‌شمارد و <Ltr>BITPOS</Ltr>
          آفست اولین بیت با مقدار مشخص را پیدا می‌کند.
        </p>
        <CodeBlock
          language="bash"
          code={`# آفست = شناسه کاربر؛ کاربر ۴۲ امروز وارد شده است
SETBIT signin:2026-01-01 42 1
GETBIT signin:2026-01-01 42      # 1
BITCOUNT signin:2026-01-01       # تعداد کاربران واردشده
BITCOUNT signin:2026-01-01 0 0   # فقط بایت اول`}
        />
        <p>
          آفست از صفر شروع می‌شود و باید کمتر از <Ltr>2^32</Ltr> باشد؛ همین سقف،
          حداکثر اندازه یک بیت‌مپ را ۵۱۲ مگابایت می‌کند. اگر آفست بزرگی بزنید،
          <Ltr> Redis</Ltr> رشته را تا آن نقطه گسترش می‌دهد و بیت‌های میانی صفر
          می‌شوند؛ این تخصیص حافظه می‌تواند سرور را لحظه‌ای متوقف کند.
        </p>
        <p>
          <Ltr>BITOP</Ltr> دو یا چند بیت‌مپ را با <Ltr>AND</Ltr>،
          <Ltr> OR</Ltr>، <Ltr>XOR</Ltr> یا <Ltr>NOT</Ltr> ترکیب می‌کند؛ مثلاً
          «کاربرانی که هم دیروز و هم امروز وارد شده‌اند». <Ltr>BITFIELD</Ltr> هم
          اجازه می‌دهد چند عدد با عرض دلخواه (نه فقط یک بیت) را در یک رشته
          بخوانید و بنویسید. جزئیات کامل در درس <Ltr>Bitmaps</Ltr> می‌آید.
        </p>
      </DeepDive>

      <h2>اشتباه‌های رایج</h2>
      <ul>
        <li>
          نگه‌داشتن یک <Ltr>JSON</Ltr> بزرگ در یک کلید و خواندن کل مقدار برای
          دسترسی به یک فیلد؛ اگر فیلدها را جدا می‌خوانید، <Ltr>Hash</Ltr> انتخاب
          بهتری است.
        </li>
        <li>
          زدن <Ltr>INCR</Ltr> روی کلیدی که ممکن است عدد نباشد یا مقدار اعشاری
          داشته باشد؛ نتیجه خطاست، نه گردکردن.
        </li>
        <li>
          گرفتن قفل با <Ltr>SETNX</Ltr> و بعد <Ltr>EXPIRE</Ltr> در دستور جدا؛
          بین این دو، قفل بدون انقضا می‌ماند.
        </li>
        <li>
          انتظار طول کاراکتری از <Ltr>STRLEN</Ltr> و مقایسه‌اش با طول رشته در
          زبان برنامه‌نویسی.
        </li>
        <li>
          ذخیره مبلغ با <Ltr>INCRBYFLOAT</Ltr> و دیدن اختلاف یک‌صدمی در
          گزارش‌ها.
        </li>
      </ul>

      <p>
        تا اینجا مقدارهای تک‌مقداری را دیدیم. اما خیلی از مسائل «دنباله» یا
        «مجموعه» هستند: صف کار، آخرین بازدیدها، پیام‌های یک کانال. درس بعد،
        <Ltr> List</Ltr> است؛ ساختمان داده‌ای که از دو سر درج و حذف می‌شود و
        پایه صف و پشته در <Ltr>Redis</Ltr> است.
      </p>
    </>
  )
}

export function RedisListsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>List</Ltr> در <Ltr>Redis</Ltr> یک دنباله مرتب از رشته‌هاست که
        می‌توان از سر یا ته آن درج و حذف کرد. همین دو سر بودن، آن را برای صف و
        پشته مناسب می‌کند.
      </p>

      <h2>صف و پشته</h2>
      <table>
        <thead>
          <tr>
            <th>الگو</th>
            <th>درج</th>
            <th>برداشت</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>صف (FIFO)</td>
            <td><Ltr>LPUSH</Ltr> یا <Ltr>RPUSH</Ltr></td>
            <td>سر مخالف</td>
          </tr>
          <tr>
            <td>پشته (LIFO)</td>
            <td><Ltr>LPUSH</Ltr></td>
            <td><Ltr>LPOP</Ltr></td>
          </tr>
        </tbody>
      </table>
      <CodeBlock
        language="bash"
        code={`LPUSH jobs job:1
LPUSH jobs job:2
RPOP jobs            # "job:1" (صف)

LPUSH stack a b c
LPOP stack           # "c" (پشته)`}
      />

      <h2>صف مسدودشونده با BLPOP</h2>
      <p>
        اگر کارگر (worker) روی لیست خالی <Ltr>LPOP</Ltr> بزند، بلافاصله
        <Ltr> nil</Ltr> می‌گیرد و باید در حلقه polling کند. دستور
        <Ltr> BLPOP</Ltr> تا آمدن یک عضو یا پایان مهلت مسدود می‌ماند و بار
        بی‌فایده روی سرور نمی‌گذارد.
      </p>
      <CodeBlock
        language="bash"
        code={`# در یک ترمینال: تا ۰ ثانیه یعنی بی‌نهایت منتظر بمان
BLPOP jobs 0

# در ترمینال دیگر
LPUSH jobs job:3`}
      />

      <h2>بازه و اندازه</h2>
      <CodeBlock
        language="bash"
        code={`LLEN jobs
LRANGE jobs 0 -1       # همه اعضا
LTRIM jobs 0 99        # فقط ۱۰۰ عضو آخر بماند`}
      />

      <Callout variant="warning" title="صف با List تضمین‌شده نیست">
        <p>
          اگر worker وسط پردازش crash کند، عضو از لیست برداشته شده و از دست
          می‌رود. برای صف قابل‌اعتماد به <Ltr>Streams</Ltr> با
          <Ltr> consumer group</Ltr> و <Ltr>ACK</Ltr> نیاز دارید؛ اما برای صف
          ساده و کم‌اهمیت، همین <Ltr>List</Ltr> کافی است.
        </p>
      </Callout>
    </>
  )
}

export function RedisHashesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Hash</Ltr> یک نگاشت از فیلد به مقدار است که زیر یک کلید قرار
        می‌گیرد. برای ذخیره آبجکت‌هایی مثل پروفایل کاربر یا سشن، مناسب‌ترین
        انتخاب است.
      </p>

      <h2>نوشتن و خواندن فیلدها</h2>
      <CodeBlock
        language="bash"
        code={`HSET user:42 name "Ali" age 30 city "Tehran"
HGET user:42 name
HGETALL user:42
HINCRBY user:42 age 1
HDEL user:42 city`}
      />

      <h2>چرا Hash و نه چند کلید جدا؟</h2>
      <ul>
        <li>
          همه فیلدهای یک آبجکت کنار هم می‌مانند و با یک کلید مدیریت می‌شوند.
        </li>
        <li>
          برای <Ltr>Hash</Ltr>های کوچک، Redis از encoding فشرده استفاده می‌کند و
          حافظه کمتری می‌خورد.
        </li>
        <li>
          می‌توان یک فیلد را به‌تنهایی خواند یا تغییر داد، بدون بازنویسی کل
          آبجکت.
        </li>
      </ul>

      <h2>خواندن بخشی از فیلدها</h2>
      <CodeBlock
        language="bash"
        code={`HGET user:42 name age
HMGET user:42 name age
HLEN user:42
HKEYS user:42
HSCAN user:42 0`}
      />

      <Callout variant="info" title="مدل ذهنی درست">
        <p>
          <Ltr>Hash</Ltr> را مثل یک ردیف جدول با ستون‌های ثابت در نظر بگیرید.
          کلیدها را طوری بسازید که هر <Ltr>Hash</Ltr> به یک موجودیت واحد اشاره
          کند: <Ltr>user:42</Ltr>، <Ltr>session:abc</Ltr>، <Ltr>order:9001</Ltr>.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          رشد بی‌نهایت یک <Ltr>Hash</Ltr> واحد برای همه کاربران. این کار هم
          big key می‌سازد و هم عملیات را به گلوگاه تبدیل می‌کند؛ هر موجودیت
          باید کلید مستقل خودش را داشته باشد.
        </p>
      </Callout>
    </>
  )
}

export function RedisSetsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Set</Ltr> مجموعه‌ای بدون ترتیب و بدون تکرار است. سریع‌ترین راه
        پاسخ به این پرسش که «آیا این عضو وجود دارد؟» و محاسبه هم‌پوشانی بین
        مجموعه‌ها.
      </p>

      <h2>عضویت و اعضای پایه</h2>
      <CodeBlock
        language="bash"
        code={`SADD tags:post:7 "redis" "cache" "devops"
SISMEMBER tags:post:7 "redis"     # 1
SCARD tags:post:7                  # 3
SMEMBERS tags:post:7
SREM tags:post:7 "devops"`}
      />

      <h2>اشتراک، اجتماع و تفاضل</h2>
      <CodeBlock
        language="bash"
        code={`SADD user:1:follows a b c
SADD user:2:follows b c d

SINTER user:1:follows user:2:follows   # b c
SUNION user:1:follows user:2:follows   # a b c d
SDIFF  user:1:follows user:2:follows   # a`}
      />
      <p>
        این سه دستور پایه پیاده‌سازی «دنبال‌کننده مشترک»، «پیشنهاد دوستان» و
        «تگ‌های مشترک» هستند.
      </p>

      <Callout variant="warning" title="روی مجموعه‌های بزرگ احتیاط کنید">
        <p>
          <Ltr>SINTER</Ltr> و <Ltr>SUNION</Ltr> کل مجموعه را در حافظه می‌سازند.
          برای مجموعه‌های بزرگ یا از نسخه‌ی <Ltr>STORE</Ltr> در پس‌زمینه
          استفاده کنید یا از قبل اندازه‌ها را محدود نگه دارید.
        </p>
      </Callout>

      <h2>مجموعه برای وضعیت‌های بولی</h2>
      <p>
        می‌توان عضویت را برای ردیابی وضعیت به کار برد: کاربرهای آنلاین، آی‌پی
        بن‌شده یا محصولات دیده‌شده. <Ltr>SISMEMBER</Ltr> تقریباً هزینه ثابت
        دارد.
      </p>
    </>
  )
}

export function RedisSortedSetsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Sorted Set</Ltr> مجموعه‌ای یکتاست که هر عضو یک امتیاز دارد و
        اعضا همیشه بر اساس امتیاز مرتب می‌مانند. این ساختار ستون فقرات
        leaderboard و جست‌وجوی بازه‌ای است.
      </p>

      <h2>افزودن امتیاز و خواندن رتبه</h2>
      <CodeBlock
        language="bash"
        code={`ZADD leaderboard 120 "ali"
ZADD leaderboard 90 "sara" 150 "reza"
ZINCRBY leaderboard 30 "sara"      # 120
ZSCORE leaderboard "ali"           # "120"

# رتبه از بالاترین امتیاز (۰-محور)
ZREVRANK leaderboard "ali"         # 0
ZREVRANGE leaderboard 0 2 WITHSCORES`}
      />

      <h2>مرتب‌سازی صعودی و نزولی</h2>
      <table>
        <thead>
          <tr>
            <th>هدف</th>
            <th>دستور</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>بالاترین امتیازها</td>
            <td><Ltr>ZREVRANGE key 0 9 WITHSCORES</Ltr></td>
          </tr>
          <tr>
            <td>رتبه یک عضو</td>
            <td><Ltr>ZREVRANK key member</Ltr></td>
          </tr>
          <tr>
            <td>بازه امتیاز</td>
            <td><Ltr>ZRANGEBYSCORE key 100 200</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>پنجره زمانی روی امتیاز</h2>
      <p>
        اگر امتیاز را زمان (timestamp) بگیرید، <Ltr>Sorted Set</Ltr> به یک
        ایندکس زمانی تبدیل می‌شود؛ مثلاً «درخواست‌های ۶۰ ثانیه اخیر» یا
        «رویدادهای یک بازه». حذف بازه‌های قدیمی هم با <Ltr>ZREMRANGEBYSCORE</Ltr>
        انجام می‌شود.
      </p>
      <CodeBlock
        language="bash"
        code={`ZADD requests:user:42 1735689600 "req-1"
ZCOUNT requests:user:42 1735689540 +inf
ZREMRANGEBYSCORE requests:user:42 -inf 1735689540`}
      />

      <Callout variant="tip" title="امتیاز می‌تواند اعشاری باشد">
        <p>
          امتیاز همه‌جا یک عدد اعشاری ۶۴ بیتی است. برای جدا کردن تساوی‌ها
          می‌توانید کسر کوچکی اضافه کنید یا از ترکیب امتیاز و timestamp
          استفاده کنید.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          فراموش کردن اینکه اعضا یکتا هستند. اگر دو رکورد با عضو یکسان اضافه
          کنید، دومی امتیاز اولی را بازنویسی می‌کند. برای رویدادهای تکراری،
          شناسه یکتا در نام عضو بگذارید.
        </p>
      </Callout>
    </>
  )
}

export function RedisChoosingStructureContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        انتخاب ساختمان داده وقتی ساده می‌شود که از الگوی دسترسی شروع کنید، نه
        از نام ساختمان داده. این درس یک جدول تصمیم کوتاه است که می‌توانید
        کنار دستتان نگه دارید.
      </p>

      <h2>از پرسش به ساختار</h2>
      <table>
        <thead>
          <tr>
            <th>پرسش طراحی</th>
            <th>انتخاب پیشنهادی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>یک مقدار ساده می‌خواهم کلید-مقدار باشد</td>
            <td><Ltr>String</Ltr></td>
          </tr>
          <tr>
            <td>چند فیلد از یک موجودیت را جداگانه می‌خوانم و می‌نویسم</td>
            <td><Ltr>Hash</Ltr></td>
          </tr>
          <tr>
            <td>ترتیب درج مهم است و از دو سر درج/حذف می‌کنم</td>
            <td><Ltr>List</Ltr></td>
          </tr>
          <tr>
            <td>فقط عضویت یکتا مهم است</td>
            <td><Ltr>Set</Ltr></td>
          </tr>
          <tr>
            <td>عضو یکتا با امتیاز و مرتب‌سازی</td>
            <td><Ltr>Sorted Set</Ltr></td>
          </tr>
          <tr>
            <td>جریان رویداد با تأیید مصرف</td>
            <td><Ltr>Stream</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>سه پرسش کمکی</h2>
      <ul>
        <li>
          <strong>آیا اعضا باید یکتا باشند؟</strong> اگر نه، <Ltr>List</Ltr>
          مناسب است.
        </li>
        <li>
          <strong>آیا ترتیب یا رتبه‌بندی مهم است؟</strong> اگر ترتیب درج مهم
          است <Ltr>List</Ltr>، اگر مرتب‌سازی بر اساس مقدار مهم است
          <Ltr> Sorted Set</Ltr>.
        </li>
        <li>
          <strong>آیا هر عضو چند فیلد دارد؟</strong> اگر بله، <Ltr>Hash</Ltr>
          یا <Ltr>JSON</Ltr> را جدی بگیرید.
        </li>
      </ul>

      <Callout variant="tip" title="یک نکته جمع‌وجور">
        <p>
          اگر برای انتخاب شک دارید، ابتدا با همان الگوی دسترسی روی کاغذ
          بنویسید: چه چیزی را چند بار می‌خوانید و چه چیزی را چند بار
          می‌نویسید. پرتکرارترین مسیر، ساختمان داده را تعیین می‌کند.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          ذخیره داده با <Ltr>String</Ltr> و سپس مرتب‌سازی سمت اپلیکیشن. اگر
          مرتب‌سازی بخشی از الگوی دسترسی است، <Ltr>Sorted Set</Ltr> همان کار را
          اتمی و سمت سرور انجام می‌دهد.
        </p>
      </Callout>
    </>
  )
}
