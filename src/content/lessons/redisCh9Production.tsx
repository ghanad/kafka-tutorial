import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisSecurityContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> به‌طور پیش‌فرض بدون احراز هویت و روی یک پورت باز کار
        می‌کند. اگر اشتباه پیکربندی شود، خیلی سریع به هدف حمله تبدیل می‌شود.
        امنیت اینجا یعنی چند لایه ساده اما ضروری.
      </p>

      <h2>رمز عبور ساده با requirepass</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`requirepass a-very-strong-password

# در Redis 6+ بهتر است به‌جای آن از ACL استفاده کنید
aclfile /etc/redis/users.acl`}
      />

      <h2>کاربران ACL</h2>
      <p>
        <Ltr>ACL</Ltr> از <Ltr>Redis 6</Ltr> امکان تعریف کاربر با دسترسی محدود
        می‌دهد. هر برنامه فقط همان دستورها و کلیدهایی را بگیرد که لازم دارد.
      </p>
      <CodeBlock
        language="bash"
        code={`ACL SETUSER readonly on >pass123 ~cache:* +@read
ACL SETUSER worker on >pass456 ~jobs:* +@list +@stream
ACL LIST
ACL WHOAMI`}
      />

      <h2>رمزنگاری TLS</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`tls-port 6380
tls-cert-file /etc/redis/tls/redis.crt
tls-key-file /etc/redis/tls/redis.key
tls-ca-cert-file /etc/redis/tls/ca.crt
tls-auth-clients yes`}
      />

      <h2>محدود کردن دستورها</h2>
      <p>
        دستورهای خطرناک را برای کاربران عادی ببندید: <Ltr>FLUSHALL</Ltr>،
        <Ltr> KEYS</Ltr>، <Ltr>CONFIG</Ltr>، <Ltr>SHUTDOWN</Ltr> و
        <Ltr> DEBUG</Ltr>. با ACL می‌توانید دسته‌ای (مثل <Ltr>+@dangerous</Ltr>)
        یا تکی (<Ltr>-KEYS</Ltr>) مدیریت کنید.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          باز گذاشتن <Ltr>Redis</Ltr> روی اینترنت بدون رمز. بسیاری از
          رخنه‌های واقعی از همین نقطه شروع شده‌اند؛ داده پاک شده یا ماینر نصب
          شده است.
        </p>
      </Callout>

      <Callout variant="tip" title="Ping را ببندید یا محافظت کنید">
        <p>
          حتی اگر <Ltr>requirepass</Ltr> دارید، <Ltr>bind</Ltr> را به شبکه
          داخلی محدود کنید. امنیت لایه‌ای، بهترین دفاع است.
        </p>
      </Callout>
    </>
  )
}

export function RedisNetworkContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مهم‌ترین تصمیم امنیتی این است که <Ltr>Redis</Ltr> از کجا قابل دسترسی
        باشد. دو تنظیم <Ltr>bind</Ltr> و <Ltr>protected-mode</Ltr> این را
        کنترل می‌کنند.
      </p>

      <h2>bind و protected-mode</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`bind 127.0.0.1
protected-mode yes
port 6379

# اگر در شبکه داخلی لازم است، به IP مشخص bind کنید
# bind 10.0.0.5`}
      />
      <p>
        <Ltr>protected-mode</Ltr> وقتی فعال است و هیچ رمز و bind مشخصی تنظیم
        نشده باشد، <Ltr>Redis</Ltr> اتصال‌های خارجی را رد می‌کند. این مکانیزم
        حفاظتی، دفاع خط آخر است؛ نه دعوت به باز گذاشتن.
      </p>

      <h2>مقایسه سناریوها</h2>
      <table>
        <thead>
          <tr>
            <th>سناریو</th>
            <th>مناسب برای</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>bind 127.0.0.1</Ltr></td>
            <td>توسعه محلی، اتصال فقط همان ماشین</td>
          </tr>
          <tr>
            <td><Ltr>bind</Ltr> با IP داخلی + <Ltr>firewall</Ltr></td>
            <td>ارتباط بین سرورهای شبکه داخلی</td>
          </tr>
          <tr>
            <td>باز کردن پورت روی اینترنت</td>
            <td>تقریباً هیچ‌وقت</td>
          </tr>
        </tbody>
      </table>

      <h2>سناریوهای پیکربندی</h2>
      <p>
        بهترین کار، قرار دادن <Ltr>Redis</Ltr> در یک شبکه خصوصی یا VPC و آن‌سو
        نگذاشتن آن روی اینترنت است. اگر برنامه بیرونی باید وصل شود، از طریق
        تونل یا پراکسی با احراز هویت عبور دهید.
      </p>

      <Callout variant="warning" title="protected-mode را خاموش نکنید">
        <p>
          گاهی برای رفع سریع یک خطا، <Ltr>protected-mode</Ltr> خاموش می‌شود و
          بعد فراموش می‌گردد. قبل از هر باز کردن پورت، مقصودتان را در
          پیکربندی مکتوب کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisMonitoringCommandsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی مشکلی پیش می‌آید، باید سریع بفهمید کجا گلوگاه است. چند دستور
        داخلی <Ltr>Redis</Ltr> دقیقاً برای همین ساخته شده‌اند.
      </p>

      <h2>وضعیت کلی با INFO</h2>
      <CodeBlock
        language="bash"
        code={`INFO
INFO memory
INFO replication
INFO stats
INFO persistence
INFO commandstats`}
      />
      <p>
        بخش‌های <Ltr>INFO</Ltr> را جدا بخوانید تا خروجی کوتاه بماند. برای
        مثال <Ltr>instantaneous_ops_per_sec</Ltr>، تعداد اتصال‌ها و تعداد
        کلیدهای منقضی‌شده را می‌بینید.
      </p>

      <h2>SLOWLOG و LATENCY</h2>
      <CodeBlock
        language="bash"
        code={`CONFIG SET slowlog-log-slower-than 10000   # µs
SLOWLOG GET 10
SLOWLOG RESET

LATENCY DOCTOR
LATENCY HISTORY event-name`}
      />

      <h2>MONITOR با احتیاط</h2>
      <CodeBlock
        language="bash"
        code={`MONITOR`}
      />
      <p>
        <Ltr>MONITOR</Ltr> جریان زنده همه دستورها را چاپ می‌کند و برای
        عیب‌یابی کوتاه مفید است، اما روی سرور پرترافیک خودش بار اضافه می‌سازد
        و اطلاعات حساس را لو می‌دهد.
      </p>

      <Callout variant="warning" title="MONITOR را در production رها نکنید">
        <p>
          نشستن طولانی روی <Ltr>MONITOR</Ltr> هم throughput را کم می‌کند و هم
          حجم لاگ می‌سازد. فقط چند ثانیه و با هدف مشخص.
        </p>
      </Callout>

      <Callout variant="tip" title="شروع همیشه از INFO">
        <p>
          قبل از هر ابزار پیچیده، یک <Ltr>INFO</Ltr> جامع بگیرید. بیشتر
          مشکلات در همان اعداد اولیه (حافظه، اتصال‌ها، latency) خودشان را لو
          می‌دهند.
        </p>
      </Callout>
    </>
  )
}

export function RedisPrometheusContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مانیتورینگ دستی برای لحظه حادثه خوب است، اما برای پیشگیری به رصد
        پیوسته نیاز دارید. ترکیب <Ltr>redis_exporter</Ltr>،
        <Ltr> Prometheus</Ltr> و <Ltr>Grafana</Ltr> استاندارد رایج است.
      </p>

      <h2>راه‌اندازی exporter</h2>
      <CodeBlock
        language="bash"
        code={`docker run -d --name redis_exporter \\
  -p 9121:9121 \\
  -e REDIS_ADDR=redis://10.0.0.1:6379 \\
  oliver006/redis_exporter

curl http://localhost:9121/metrics | head`}
      />

      <h2>متریک‌های کلیدی</h2>
      <table>
        <thead>
          <tr>
            <th>متریک</th>
            <th>چه چیزی را نشان می‌دهد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>redis_memory_used_bytes</Ltr></td>
            <td>مصرف حافظه نسبت به سقف</td>
          </tr>
          <tr>
            <td><Ltr>redis_connected_clients</Ltr></td>
            <td>تعداد اتصال فعال</td>
          </tr>
          <tr>
            <td><Ltr>redis_keyspace_hits / misses</Ltr></td>
            <td>نرخ اصابت کش</td>
          </tr>
          <tr>
            <td><Ltr>redis_evicted_keys_total</Ltr></td>
            <td>کلیدهای حذف‌شده به‌خاطر حافظه</td>
          </tr>
          <tr>
            <td><Ltr>redis_commands_processed_total</Ltr></td>
            <td>نرخ دستورها در ثانیه</td>
          </tr>
          <tr>
            <td><Ltr>redis_replication_master_link_status</Ltr></td>
            <td>سلامت اتصال replica</td>
          </tr>
        </tbody>
      </table>

      <h2>مثال قاعده هشدار</h2>
      <CodeBlock
        language="yaml"
        code={`- alert: RedisHighMemory
  expr: redis_memory_used_bytes / redis_memory_max_bytes > 0.85
  for: 5m
  labels:
    severity: warning
  annotations:
    summary: "مصرف حافظه Redis بالای ۸۵٪ است"`}
      />

      <Callout variant="tip" title="نرخ اصابت کش را بپایید">
        <p>
          افت ناگهانی <Ltr>hits/misses</Ltr> معمولاً نشانه مشکل کش است: حذف
          زیاد، کلیدهای ناموجود یا بار غیرمنتظره. این متریک را در داشبورد
          بگذارید.
        </p>
      </Callout>

      <Callout variant="warning" title="هشدار eviction">
        <p>
          اگر <Ltr>evicted_keys</Ltr> بالا می‌رود، یعنی به سقف حافظه رسیده‌اید
          و داده در حال حذف است. این هشدار برای کش‌ها ممکن است طبیعی باشد،
          اما برای داده مهم خبر بدی است.
        </p>
      </Callout>
    </>
  )
}

export function RedisBenchmarkContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>redis-benchmark</Ltr> ابزار سنجش کارایی است که همراه نصب می‌آید.
        هدفش شبیه‌سازی بار و یافتن سقف throughput و latency در شرایط مشخص است.
      </p>

      <h2>اجرای پایه</h2>
      <CodeBlock
        language="bash"
        code={`redis-benchmark -h 127.0.0.1 -p 6379 -q

# ۱۰۰ اتصال موازی، ۱۰۰۰۰۰ درخواست، کلیدهای ۳ بایتی
redis-benchmark -c 100 -n 100000 -d 3 -t set,get,incr -q`}
      />

      <h2>تفسیر خروجی</h2>
      <CodeBlock
        language="text"
        code={`SET: 142857.14 requests per second, p50=0.183 msec
GET: 151515.16 requests per second, p50=0.175 msec
INCR: 149253.73 requests per second, p50=0.183 msec`}
      />
      <p>
        به هر دو عدد نگاه کنید: throughput (درخواست در ثانیه) و latency
        (میلی‌ثانیه). گاهی با زیاد کردن اتصال‌ها، throughput کمی بالا می‌رود
        اما <Ltr>p99</Ltr> به‌شدت بد می‌شود.
      </p>

      <h2>پارامترهای مهم</h2>
      <table>
        <thead>
          <tr>
            <th>پارامتر</th>
            <th>معنا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>-c</Ltr></td>
            <td>تعداد اتصال‌های موازی</td>
          </tr>
          <tr>
            <td><Ltr>-n</Ltr></td>
            <td>تعداد کل درخواست‌ها</td>
          </tr>
          <tr>
            <td><Ltr>-d</Ltr></td>
            <td>اندازه مقدار به بایت</td>
          </tr>
          <tr>
            <td><Ltr>-P</Ltr></td>
            <td>تعداد دستور در هر pipeline</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="warning" title="نتایج را باور نکنید، مگر شرایط واقعی">
        <p>
          بنچمارک روی ماشین خالی، عدد آرمانی می‌دهد. روی دیتاست پرشده، با
          پایداری فعال و ترافیک واقعی، تصویر دیگری می‌بینید. همیشه در شرایط
          نزدیک به production سنجش کنید.
        </p>
      </Callout>

      <Callout variant="danger" title="روی production بی‌محتوا اجرا نکنید">
        <p>
          <Ltr>redis-benchmark</Ltr> روی سرور زنده می‌تواند کلید داده‌های
          واقعی را بازنویسی کند و بار سنگینی تحمیل کند. فقط در محیط آزمایشی یا
          با دیتابیس جداگانه اجرا کنید.
        </p>
      </Callout>

      <DeepDive title="پروفایل کردن یک دستور کند">
        <p>
          برای اینکه بفهمید کدام دستور کند است، از
          <Ltr> INFO commandstats</Ltr> استفاده کنید و میانگین زمان هر دستور
          را ببینید. این کار جایش را به <Ltr>SLOWLOG</Ltr> می‌دهد که نمونه‌های
          کند را ثبت می‌کند.
        </p>
      </DeepDive>
    </>
  )
}

export function RedisTroubleshootingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بیشتر incidents <Ltr>Redis</Ltr> در چند دسته محدود جا می‌شوند. اگر
        الگوی نشانه‌ها را بشناسید، مسیر تشخیص خیلی کوتاه می‌شود.
      </p>

      <h2>نشانه، علت و درمان</h2>
      <table>
        <thead>
          <tr>
            <th>نشانه</th>
            <th>علت‌های محتمل</th>
            <th>درمان</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>latency بالا</td>
            <td>big key، fork، swap، پرس‌وجوی سنگین</td>
            <td><Ltr>SLOWLOG</Ltr>، <Ltr>LATENCY</Ltr>، شکستن کلید بزرگ</td>
          </tr>
          <tr>
            <td>OOM یا خطای نوشتن</td>
            <td>رسیدن به <Ltr>maxmemory</Ltr></td>
            <td>سیاست eviction، اضافه کردن حافظه، یافتن کلید بزرگ</td>
          </tr>
          <tr>
            <td>replication lag</td>
            <td>شبکه، دیسک کند، پایداری سنگین</td>
            <td>بررسی <Ltr>master_link_status</Ltr> و <Ltr>offset</Ltr></td>
          </tr>
          <tr>
            <td>fork delay</td>
            <td>snapshot روی دیتاست بزرگ</td>
            <td>کاهش فرکانس، افزایش حافظه در دسترس</td>
          </tr>
        </tbody>
      </table>

      <h2>مسیر گام‌به‌گام</h2>
      <ol>
        <li><Ltr>INFO</Ltr> و <Ltr>INFO memory</Ltr> را بگیرید و سقف را ببینید.</li>
        <li>با <Ltr>redis-cli --bigkeys</Ltr> دنبال کلید بزرگ بگردید.</li>
        <li><Ltr>SLOWLOG GET</Ltr> را ببینید تا دستور کند را پیدا کنید.</li>
        <li>در replica، اختلاف offset را با <Ltr>INFO replication</Ltr> بسنجید.</li>
        <li>اگر RSS بالاست، <Ltr>MEMORY DOCTOR</Ltr> و <Ltr>fork</Ltr> را بررسی کنید.</li>
      </ol>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          افزایش بی‌هدف حافظه بدون پیدا کردن ریشه. اگر کلید بزرگ یا الگوی
          دسترسی اشتباه است، افزودن حافظه فقط فرصت بیشتری به مشکل می‌دهد.
        </p>
      </Callout>
    </>
  )
}

export function RedisKubernetesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> در <Ltr>Kubernetes</Ltr> باید پایدار، قابل کشف و
        مقاوم در برابر جابه‌جایی پادها باشد. به همین دلیل <Ltr>StatefulSet</Ltr>
        انتخاب پیش‌فرض است.
      </p>

      <h2>نکات کلیدی</h2>
      <ul>
        <li>از <Ltr>StatefulSet</Ltr> با نام پایدار و <Ltr>PersistentVolumeClaim</Ltr> استفاده کنید.</li>
        <li>یک سرویس <Ltr>headless</Ltr> برای کشف نودهای خوشه و replicaها بسازید.</li>
        <li>پادمان مرتبط را برای نگه‌داری داده و تنظیم حالت نود لازم کنید.</li>
      </ul>

      <h2>نمونه سرویس headless</h2>
      <CodeBlock
        language="yaml"
        code={`apiVersion: v1
kind: Service
metadata:
  name: redis-headless
spec:
  clusterIP: None
  ports:
    - port: 6379
  selector:
    app: redis`}
      />

      <h2>Operator یا Helm؟</h2>
      <p>
        مدیریت دستی <Ltr>StatefulSet</Ltr> برای یک خوشه Redis کار سختی است.
        <Ltr>Redis Operator</Ltr> یا چارت‌های <Ltr>Helm</Ltr> بالغ، منطق
        تشکیل خوشه، failover و resharding را خودکار می‌کنند.
      </p>

      <Callout variant="warning" title="حافظه را از پاد بگیرید">
        <p>
          حتماً <Ltr>resources.requests/limits</Ltr> را تنظیم کنید و مطمئن شوید
          سقف حافظه Redis کمی کمتر از limit کانتینر است؛ وگرنه <Ltr>OOMKiller</Ltr>
          پاد را می‌کشد.
        </p>
      </Callout>

      <Callout variant="danger" title="podAntiAffinity را فراموش نکنید">
        <p>
          بدون پادمانی، ممکن است master و replica روی یک نود بیفتند و با
          خرابی آن نود، هر دو از دست بروند. با
          <Ltr> podAntiAffinity</Ltr> آن‌ها را روی نودهای مختلف پخش کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisBackupUpgradeContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ارتقای نسخه و مهاجرت بین خوشه‌ها را می‌توان بدون قطعی انجام داد، به
        شرطی که از قبل replica و پشتیبان داشته باشید.
      </p>

      <h2>مسیر مهاجرت پیشنهادی</h2>
      <ol>
        <li>یک نسخه پشتیبان تازه بگیرید و بازیابی‌اش را آزموده باشید.</li>
        <li>خوشه جدید با نسخه هدف را بالا بیاورید.</li>
        <li>خوشه جدید را به‌عنوان replica کلیدها از خوشه قدیمی تغذیه کنید.</li>
        <li>ترافیک خواندن را اول و بعد نوشتن را منتقل کنید.</li>
        <li>بعد از پایدار شدن، خوشه قدیمی را بازنشسته کنید.</li>
      </ol>

      <h2>تغییر آدرس با قطعی کم</h2>
      <p>
        اگر از <Ltr>Sentinel</Ltr> یا <Ltr>Operator</Ltr> استفاده می‌کنید،
        کلاینت‌ها با سرویس منطقی کار می‌کنند و تغییر پشت صحنه برایشان بی‌صدا
        است. اگر نه، یک لایه پراکسی یا سرویس مجازی جلوی Redis بگذارید.
      </p>
      <CodeBlock
        language="bash"
        code={`# روی خوشه جدید، خوشه قدیمی را به‌عنوان master معرفی کنید
REPLICAOF old-redis.internal 6379
INFO replication
# بعد از هم‌ترازی، promote کنید
REPLICAOF NO ONE`}
      />

      <Callout variant="info" title="ارتقای درجا">
        <p>
          بعضی ارتقاهای کوچک را می‌توان روی یک replica انجام داد و سپس با
          failover آن را master کرد؛ این روش downtime را به چند ثانیه کاهش
          می‌دهد.
        </p>
      </Callout>

      <Callout variant="danger" title="یک‌باره ارتقا ندهید">
        <p>
          رفتن از نسخه خیلی قدیمی به جدید در یک پرش، ریسک بالایی دارد. مسیر
          را مرحله‌ای طی کنید و بعد از هر مرحله با یک بازه رصد، از پایداری
          مطمئن شوید.
        </p>
      </Callout>

      <DeepDive title="سازگاری فایل‌های پایداری بین نسخه‌ها">
        <p>
          فرمت <Ltr>RDB</Ltr> و <Ltr>AOF</Ltr> بین نگارش‌ها معمولاً سازگار است
          اما رو به جلو نه. یعنی یک نسخه قدیمی نمی‌تواند فایل نسخه جدید را بخواند.
          در مهاجرت، همیشه از نسخه مبدأ به مقصد جلو بروید، نه برعکس.
        </p>
      </DeepDive>
    </>
  )
}
