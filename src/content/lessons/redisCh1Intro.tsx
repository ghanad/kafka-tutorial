import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisWhatIsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> یک «ساختار داده درون حافظه» است که با یک پروتکل شبکه‌ای
        ساده در دسترس برنامه‌ها قرار می‌گیرد. اگر دیتابیس رابطه‌ای را انبار
        دائمی داده‌ها بدانیم، <Ltr>Redis</Ltr> بیشتر یک فضای کاری فوق‌سریع کنارِ
        برنامه است: جایی که داده‌های داغ، شمارنده‌ها، صف‌ها و وضعیت‌های لحظه‌ای
        را نگه می‌داریم.
      </p>

      <h2>Redis در یک جمله</h2>
      <p>
        <Ltr>Redis</Ltr> کلیدها را در حافظه نگه می‌دارد و برای هر کلید یک
        ساختمان داده دارد: رشته، لیست، هش، مجموعه، مجموعه مرتب و چند نوع
        پیشرفته. همه دستورها از طریق یک اتصال <Ltr>TCP</Ltr> اجرا می‌شوند و
        پاسخ در حد میکروثانیه برمی‌گردد.
      </p>

      <Callout variant="info" title="تفاوت کلیدی با یک دیتابیس معمولی">
        <p>
          در دیتابیس رابطه‌ای، پرس‌وجو را می‌نویسید و موتور دیتابیس راه اجرای آن
          را انتخاب می‌کند. در <Ltr>Redis</Ltr> خودتان ساختمان داده را انتخاب
          می‌کنید و دستور آماده را صدا می‌زنید. این یعنی کنترل بیشتر، اما
          مسئولیت بیشتر در طراحی کلیدها.
        </p>
      </Callout>

      <h2>چه مشکلی را حل می‌کند؟</h2>
      <p>
        بیشتر برنامه‌ها با دو درد آشنا دست‌وپنجه نرم می‌کنند: تأخیر و فشار روی
        دیتابیس اصلی. وقتی هزاران کاربر هم‌زمان یک صفحه پربازدید را باز می‌کنند،
        اجرای مکرر همان کوئری سنگین روی دیتابیس گران است. <Ltr>Redis</Ltr> این
        لایه میانی را فراهم می‌کند:
      </p>
      <ul>
        <li>نتیجه پرس‌وجوی سنگین را برای چند ثانیه یا چند دقیقه کش می‌کنیم.</li>
        <li>شمارنده بازدید یا موجودی را بدون رفت‌وبرگشت به دیتابیس نگه می‌داریم.</li>
        <li>وضعیت سشن کاربر را در یک کلید با انقضای مشخص ذخیره می‌کنیم.</li>
      </ul>

      <h2>Redis دیتابیس است یا کش؟</h2>
      <p>
        هر دو، به شرطی که نقشش را روشن کنید. اگر داده را فقط از روی دیتابیس
        اصلی بازسازی می‌کنید، <Ltr>Redis</Ltr> کش است و از دست رفتنش فاجعه نیست.
        اگر <Ltr>Redis</Ltr> تنها محل نگه‌داری داده است، باید پایداری، نسخه‌پشتیبان
        و دسترس‌پذیری را جدی بگیرید؛ موضوعی که در فصل‌های پایداری و خوشه به آن
        می‌پردازیم.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          «Redis سریع است، پس همه‌چیز را در آن می‌ریزیم.» بدون طراحی کلید و
          بدون سقف حافظه، خیلی زود به <Ltr>OOM</Ltr> می‌خورید یا داده‌های مهم را
          بی‌آنکه بدانید از دست می‌دهید.
        </p>
      </Callout>

      <DeepDive title="Redis دقیقاً چه چیزی را در حافظه نگه می‌دارد؟">
        <p>
          هر کلید یک شیء در حافظه است که نوع آن مشخص است. کنار داده اصلی،
          سربارهایی مثل جدول کلیدها، شمارنده‌های مرجع و اطلاعات انقضا هم وجود
          دارد. به همین دلیل مصرف واقعی حافظه همیشه از مجموع حجم مقدارها بیشتر
          است؛ در فصل مدیریت حافظه این تفاوت را دقیق می‌بینیم.
        </p>
      </DeepDive>
    </>
  )
}

export function RedisArchitectureContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> در سال ۲۰۰۹ توسط <Ltr>Salvatore Sanfilippo</Ltr> برای
        حل یک مشکل واقعی نوشته شد: یک برنامه وب پرترافیک به فضایی سریع برای
        نگه‌داری داده‌های موقت نیاز داشت. از آن روز، معماری هسته‌ای آن ساده و
        پایدار مانده است.
      </p>

      <h2>سه دلیل اصلی سرعت Redis</h2>
      <table>
        <thead>
          <tr>
            <th>عامل</th>
            <th>چه چیزی را سریع می‌کند</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>داده در حافظه</td>
            <td>دسترسی به <Ltr>RAM</Ltr> به‌جای دیسک؛ حذف تأخیر I/O</td>
          </tr>
          <tr>
            <td>ساختمان داده بهینه</td>
            <td>هر عملیات با پیچیدگی کم و بدون اسکن غیرضروری</td>
          </tr>
          <tr>
            <td>پروتکل ساده</td>
            <td>رفت‌وبرگشت شبکه‌ای کم و پاسخ‌های فشرده</td>
          </tr>
        </tbody>
      </table>

      <h2>معماری تک‌نخی یعنی چه؟</h2>
      <p>
        دستورهای <Ltr>Redis</Ltr> روی یک رشته اجرای اصلی پردازش می‌شوند. این
        یعنی هیچ دو دستوری هم‌زمان روی داده مشترک اجرا نمی‌شوند و هر دستور به‌طور
        طبیعی اتمی است. همان ویژگی که برنامه‌نویسی را ساده می‌کند، خطر اصلی هم
        هست: یک دستور کند مثل <Ltr>KEYS *</Ltr> روی میلیون‌ها کلید، همه درخواست‌های
        دیگر را پشت خود نگه می‌دارد.
      </p>

      <Callout variant="warning" title="تک‌نخی به معنای تک‌هسته‌ای نیست">
        <p>
          <Ltr>Redis</Ltr> برای شبکه و نوشتن فایل‌های پس‌زمینه از رشته‌های
          کمکی استفاده می‌کند، اما اجرای دستورها تک‌نخی است. پس سرعت کل سرور به
          کندترین دستور در صف گره خورده است.
        </p>
      </Callout>

      <h2>چرا این معماری هنوز جواب می‌دهد؟</h2>
      <p>
        چون گلوگاه بیشتر برنامه‌ها شبکه و دیسک است، نه پردازنده. با اجرای
        دستورهای کوتاه و <Ltr>I/O</Ltr> غیرمسدودکننده، یک هسته می‌تواند ده‌ها
        هزار عملیات در ثانیه را سرو کند. برای بارهای سنگین‌تر، راه‌حل بزرگ‌تر
        کردن یک سرور نیست؛ تقسیم داده بین چند نود یا خواندن از replica است.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          اجرای دستورهای <Ltr>O(N)</Ltr> روی کلیدهای بزرگ، مثل
          <Ltr> SMEMBERS</Ltr> روی مجموعه‌ای با میلیون عضو، در یک درخواست. این
          کار کل سرور را قفل می‌کند؛ به‌جای آن از دستورهای بازه‌ای مثل
          <Ltr> SSCAN</Ltr> استفاده کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisUseCasesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بیشتر کاربردهای <Ltr>Redis</Ltr> در نهایت به یکی از چند ساختمان داده
        برمی‌گردند. اگر این نگاشت را بشناسید، طراحی سریع‌تر و درست‌تری خواهید
        داشت.
      </p>

      <h2>نگاشت کاربرد به ساختمان داده</h2>
      <table>
        <thead>
          <tr>
            <th>کاربرد</th>
            <th>ساختمان داده</th>
            <th>دستور کلیدی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>کش نتیجه پرس‌وجو</td>
            <td>String</td>
            <td><Ltr>SET key value EX 60</Ltr></td>
          </tr>
          <tr>
            <td>سشن کاربر</td>
            <td>Hash</td>
            <td><Ltr>HSET session:123 user 42</Ltr></td>
          </tr>
          <tr>
            <td>صف کار ساده</td>
            <td>List</td>
            <td><Ltr>LPUSH jobs id</Ltr></td>
          </tr>
          <tr>
            <td>شمارنده بازدید</td>
            <td>String</td>
            <td><Ltr>INCR page:home:views</Ltr></td>
          </tr>
          <tr>
            <td>Rate limiting</td>
            <td>String یا Sorted Set</td>
            <td><Ltr>INCR + EXPIRE</Ltr></td>
          </tr>
          <tr>
            <td>Leaderboard</td>
            <td>Sorted Set</td>
            <td><Ltr>ZINCRBY board 10 user:42</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>کش</h2>
      <p>
        پرتکرارترین کاربرد. نتیجه یک محاسبه یا پرس‌وجو را با یک کلید ذخیره
        می‌کنیم و برای مدت کوتاه از <Ltr>Redis</Ltr> می‌خوانیم. مهم‌ترین تصمیم
        این است که <Ltr>TTL</Ltr> چقدر باشد و هنگام به‌روزرسانی داده اصلی، کش را
        چطور بی‌اعتبار کنیم.
      </p>

      <h2>سشن و وضعیت کاربر</h2>
      <p>
        وقتی برنامه روی چند سرور اجرا می‌شود، سشن نباید فقط در حافظه یک سرور
        باشد. با ذخیره سشن در <Ltr>Redis</Ltr> و یک <Ltr>TTL</Ltr> کوتاه، هر
        سرور می‌تواند وضعیت کاربر را بخواند و سشن خودبه‌خود منقضی می‌شود.
      </p>

      <h2>صف و شمارنده</h2>
      <p>
        برای صف ساده، <Ltr>List</Ltr> و دستور مسدودشونده <Ltr>BLPOP</Ltr> کافی
        است. برای شمارنده، <Ltr>INCR</Ltr> اتمی است و حتی با هزاران درخواست
        هم‌زمان عدد را گم نمی‌کند.
      </p>

      <h2>Rate limiting و Leaderboard</h2>
      <p>
        محدود کردن نرخ درخواست با شمارنده و انقضا یا با پنجره لغزان روی
        <Ltr> Sorted Set</Ltr> انجام می‌شود. جدول امتیاز هم دقیقاً همان کاری است
        که <Ltr>Sorted Set</Ltr> برایش ساخته شده: عضویت یکتا به‌همراه امتیاز
        مرتب.
      </p>

      <Callout variant="tip" title="قاعده انتخاب">
        <p>
          اول الگوی دسترسی را بنویسید: «چه چیزی را می‌خوانم، چه چیزی را
          می‌نویسم، آیا ترتیب مهم است، آیا اعضا باید یکتا باشند؟» پاسخ این
          پرسش‌ها ساختمان داده را تقریباً انتخاب می‌کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisVsMemcachedContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Memcached</Ltr> هم مثل <Ltr>Redis</Ltr> یک کش درون حافظه است و
        سال‌ها قبل از آن محبوب بود. تفاوت اصلی در تنوع ساختمان داده و قابلیت‌های
        جانبی است.
      </p>

      <h2>Redis در برابر Memcached</h2>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>Redis</th>
            <th>Memcached</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>نوع داده</td>
            <td>String، List، Hash، Set، Sorted Set و بیشتر</td>
            <td>فقط کلید-مقدار باینری</td>
          </tr>
          <tr>
            <td>پایداری</td>
            <td>RDB و AOF</td>
            <td>ندارد</td>
          </tr>
          <tr>
            <td>Replication</td>
            <td>بله، همراه Sentinel و Cluster</td>
            <td>محدود</td>
          </tr>
          <tr>
            <td>اسکریپت سمت سرور</td>
            <td>Lua و Functions</td>
            <td>ندارد</td>
          </tr>
          <tr>
            <td>مدل حافظه</td>
            <td>تک‌نخی با تخصیص‌دهنده اختصاصی</td>
            <td>چندرشته‌ای با slab allocator</td>
          </tr>
        </tbody>
      </table>

      <h2>Redis در برابر دیتابیس سنتی</h2>
      <p>
        دیتابیس رابطه‌ای برای پایداری، تراکنش‌های پیچیده و پرس‌وجوهای انعطاف‌پذیر
        ساخته شده است. <Ltr>Redis</Ltr> برای دسترسی فوق‌سریع به داده‌ای که
        ساختارش را از قبل می‌دانید. جایگزین کردن دیتابیس اصلی با
        <Ltr> Redis</Ltr> معمولاً به قیمت از دست دادن پرس‌وجوی پیچیده و تحمل خطای
        کمتر تمام می‌شود.
      </p>

      <Callout variant="info" title="کدام را انتخاب کنیم؟">
        <p>
          اگر فقط کلید-مقدار ساده با کش توزیع‌شده و چندرشته‌ای می‌خواهید،
          <Ltr> Memcached</Ltr> هنوز گزینه سبکی است. اگر به ساختمان داده،
          شمارنده، صف، pub/sub یا پایداری نیاز دارید، <Ltr>Redis</Ltr> انتخاب
          طبیعی است.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          استفاده از <Ltr>Redis</Ltr> به‌عنوان «دیتابیس اصلی» بدون برنامه
          پشتیبان و بدون درک از دست رفتن داده. اگر داده حیاتی است، پایداری و
          replica را جدی بگیرید یا منبع حقیقت را در دیتابیس رابطه‌ای نگه دارید.
        </p>
      </Callout>
    </>
  )
}

export function RedisInstallContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای تمرین، سریع‌ترین راه اجرای <Ltr>Redis</Ltr> با <Ltr>Docker</Ltr>
        است. برای محیط واقعی، نصب بسته سیستمی یا استقرار روی
        <Ltr> Kubernetes</Ltr> رایج‌تر است.
      </p>

      <h2>اجرا با Docker</h2>
      <CodeBlock
        language="bash"
        code={`docker run -d --name redis \\
  -p 6379:6379 \\
  redis:7-alpine

docker exec -it redis redis-cli
127.0.0.1:6379> PING
PONG`}
      />

      <h2>نصب باینری روی لینوکس</h2>
      <CodeBlock
        language="bash"
        code={`sudo apt-get update
sudo apt-get install -y redis-server

# اجرای سرویس و بررسی وضعیت
sudo systemctl enable --now redis-server
redis-cli ping`}
      />

      <h2>اولین دستورها در redis-cli</h2>
      <CodeBlock
        language="bash"
        code={`redis-cli
127.0.0.1:6379> SET greeting "hello"
OK
127.0.0.1:6379> GET greeting
"hello"
127.0.0.1:6379> INCR counter
(integer) 1
127.0.0.1:6379> TTL greeting
(integer) -1`}
      />

      <p>
        مقدار <Ltr>-1</Ltr> در پاسخ <Ltr>TTL</Ltr> یعنی کلید انقضا ندارد و
        <Ltr> -2</Ltr> یعنی کلید وجود ندارد. این دو عدد را در فصل ساختمان‌داده
        دقیق‌تر بررسی می‌کنیم.
      </p>

      <h2>استقرار روی Kubernetes</h2>
      <p>
        برای محیط production معمولاً از <Ltr>StatefulSet</Ltr> با
        <Ltr> PersistentVolume</Ltr>، سرویس headless و یک <Ltr>Operator</Ltr>
        مثل <Ltr>Redis Operator</Ltr> استفاده می‌شود. جزئیات آن را در فصل
        production می‌بینیم؛ برای تمرین محلی همان کانتینر کافی است.
      </p>

      <Callout variant="warning" title="دسترسی شبکه را باز نگذارید">
        <p>
          کانتینر بالا با <Ltr>-p 6379:6379</Ltr> روی همه رابط‌ها گوش می‌دهد.
          این فقط برای تمرین محلی مناسب است. در سرور واقعی باید
          <Ltr> bind</Ltr> و <Ltr>protected-mode</Ltr> را تنظیم کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisConfigContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        رفتار <Ltr>Redis</Ltr> را فایل <Ltr>redis.conf</Ltr> تعیین می‌کند.
        بعضی تنظیمات فقط هنگام راه‌اندازی خوانده می‌شوند و بعضی را می‌توان در
        زمان اجرا با <Ltr>CONFIG SET</Ltr> تغییر داد.
      </p>

      <h2>نمونه‌ای از تنظیمات مهم</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`bind 127.0.0.1
protected-mode yes
port 6379

# سقف حافظه و سیاست حذف
maxmemory 512mb
maxmemory-policy allkeys-lru

# پایداری
appendonly yes
appendfsync everysec

# امنیت
requirepass a-strong-password`}
      />

      <h2>خواندن تنظیمات در زمان اجرا</h2>
      <CodeBlock
        language="bash"
        code={`redis-cli CONFIG GET maxmemory
1) "maxmemory"
2) "536870912"

redis-cli CONFIG GET maxmemory-policy
1) "maxmemory-policy"
2) "allkeys-lru"`}
      />

      <p>
        <Ltr>CONFIG GET</Ltr> با یک الگو هم کار می‌کند؛ مثلاً
        <Ltr> CONFIG GET maxmemory*</Ltr> همه تنظیمات مرتبط را برمی‌گرداند.
      </p>

      <h2>تغییر تنظیمات بدون ری‌استارت</h2>
      <CodeBlock
        language="bash"
        code={`redis-cli CONFIG SET maxmemory-policy allkeys-lfu
OK

# ماندگار کردن تغییرات در فایل
redis-cli CONFIG REWRITE
OK`}
      />

      <Callout variant="warning" title="همه تنظیمات قابل تغییر نیستند">
        <p>
          پارامترهایی مثل <Ltr>port</Ltr> یا <Ltr>dir</Ltr> فقط هنگام
          راه‌اندازی خوانده می‌شوند. برای این‌ها باید فایل را ویرایش و سرویس را
          ری‌استارت کنید.
        </p>
      </Callout>

      <Callout variant="tip" title="CONFIG REWRITE را فراموش نکنید">
        <p>
          <Ltr>CONFIG SET</Ltr> فقط حافظه را تغییر می‌دهد. اگر
          <Ltr> CONFIG REWRITE</Ltr> نزنید، با ری‌استارت بعدی تنظیمات به مقدار
          قبلی برمی‌گردد.
        </p>
      </Callout>
    </>
  )
}
