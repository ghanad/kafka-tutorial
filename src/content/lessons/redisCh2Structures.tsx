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
        <Ltr>String</Ltr> ساده‌ترین و پرکاربردترین نوع در <Ltr>Redis</Ltr> است.
        مقدار می‌تواند متن، عدد، یا حتی بایت خام باشد و تا ۵۱۲ مگابایت طول
        داشته باشد.
      </p>

      <h2>خواندن و نوشتن پایه</h2>
      <CodeBlock
        language="bash"
        code={`SET user:42:name "Ali"
GET user:42:name
APPEND user:42:name " Rezaei"
STRLEN user:42:name

# نوشتن فقط اگر کلید وجود ندارد
SET order:lock "worker-1" NX EX 30`}
      />

      <h2>شمارنده اتمی</h2>
      <CodeBlock
        language="bash"
        code={`SET visits 0
INCR visits            # 1
INCRBY visits 10       # 11
DECR visits            # 10
INCRBYFLOAT price 2.5`}
      />
      <p>
        <Ltr>INCR</Ltr> اتمی است؛ حتی اگر هزار کلاینت هم‌زمان آن را صدا بزنند،
        هیچ افزایشی گم نمی‌شود. به همین دلیل شمارنده‌ها و نرخ‌سنج‌ها روی
        <Ltr> String</Ltr> ساخته می‌شوند.
      </p>

      <h2>چند کلید در یک رفت‌وبرگشت</h2>
      <CodeBlock
        language="bash"
        code={`MSET a 1 b 2 c 3
MGET a b c
GETSET counter 0       # مقدار قدیمی را برگردان و جدید بنویس`}
      />

      <h2>SETNX و الگوی قفل ساده</h2>
      <p>
        <Ltr>SETNX</Ltr> فقط وقتی می‌نویسد که کلید وجود نداشته باشد. ترکیب آن
        با انقضا یک قفل ساده می‌سازد که فقط یک برنده دارد.
      </p>
      <CodeBlock
        language="bash"
        code={`SET lock:report "worker-1" NX EX 60
(integer) 1   # قفل گرفته شد
SET lock:report "worker-2" NX EX 60
(nil)         # کسی دیگر قفل را دارد`}
      />

      <Callout variant="warning" title="قفل ساده کافی نیست">
        <p>
          قفل با <Ltr>SET NX EX</Ltr> باید هنگام آزادسازی بررسی کند که همچنان
          مالک قفل است. اگر نگه‌دارنده اصلی کند شود و قفل منقضی شود، آزادسازی
          کورکورانه قفل دیگری را می‌شکند. الگوی کامل در فصل تراکنش آمده است.
        </p>
      </Callout>

      <DeepDive title="عملیات بیتی روی رشته‌ها">
        <p>
          چون <Ltr>String</Ltr> در واقع بایت است، می‌توان آن را مثل یک آرایه
          بیتی در نظر گرفت. <Ltr>SETBIT</Ltr> و <Ltr>GETBIT</Ltr> یک بیت را
          تغییر می‌دهند و <Ltr>BITCOUNT</Ltr> تعداد بیت‌های روشن را می‌شمارد.
        </p>
        <CodeBlock
          language="bash"
          code={`SETBIT signin:2026-01-01 42 1
GETBIT signin:2026-01-01 42
BITCOUNT signin:2026-01-01`}
        />
      </DeepDive>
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
