import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisPersistenceWhyContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> داده را در حافظه نگه می‌دارد؛ حافظه هم با ری‌استارت
        پاک می‌شود. پایداری یعنی مکانیزمی که این داده را روی دیسک بنویسد تا
        بعد از crash یا ری‌استارت قابل بازیابی باشد.
      </p>

      <h2>بدون پایداری چه اتفاقی می‌افتد؟</h2>
      <ul>
        <li>با ری‌استارت سرویس، همه کلیدها از دست می‌روند.</li>
        <li>با crash فرایند، داده بین آخرین نوشتن روی دیسک و لحظه crash از دست می‌رود.</li>
        <li>با خرابی دیسک یا نود، بدون replica هیچ نسخه‌ای نمی‌ماند.</li>
      </ul>

      <h2>کش یا منبع حقیقت؟</h2>
      <table>
        <thead>
          <tr>
            <th>نقش Redis</th>
            <th>تحمل از دست دادن داده</th>
            <th>پیشنهاد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>کش</td>
            <td>بالا؛ داده از دیتابیس بازسازی می‌شود</td>
            <td>پایداری ساده یا حتی خاموش</td>
          </tr>
          <tr>
            <td>منبع حقیقت</td>
            <td>پایین؛ نباید داده گم شود</td>
            <td>AOF + replica + پشتیبان</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="info" title="پایداری تضمین صفر نبودن از دست دادن نیست">
        <p>
          حتی با <Ltr>AOF</Ltr> در حالت <Ltr>everysec</Ltr>، ممکن است تا حدود
          یک ثانیه نوشتن از دست برود. انتخاب استراتژی یعنی انتخاب اینکه چه
          مقدار از دست دادن برای شما قابل قبول است.
        </p>
      </Callout>

      <Callout variant="warning" title="پایداری هزینه دارد">
        <p>
          هر نوشتن روی دیسک، پردازنده و دیسک می‌خواهد. حالت‌های محافظه‌کارانه‌تر
          (مثل <Ltr>appendfsync always</Ltr>) کندترند. همیشه بین سرعت و دوام
          تعادل بگیرید.
        </p>
      </Callout>
    </>
  )
}

export function RedisRdbContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>RDB</Ltr> یک عکس فوری (snapshot) از کل دیتاست در یک نقطه زمانی
        است. فایل آن فشرده و کوچک است و برای پشتیبان‌گیری دوره‌ای و راه‌اندازی
        سریع replica عالی است.
      </p>

      <h2>تنظیم ذخیره خودکار</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`save 900 1      # اگر تا ۹۰۰ ثانیه حداقل ۱ تغییر بود
save 300 10     # یا تا ۳۰۰ ثانیه ۱۰ تغییر
save 60 10000   # یا تا ۶۰ ثانیه ۱۰۰۰۰ تغییر
dir /var/lib/redis
dbfilename dump.rdb`}
      />

      <h2>ذخیره دستی</h2>
      <CodeBlock
        language="bash"
        code={`SAVE          # مسدودکننده: تا اتمام کار منتظر می‌ماند
BGSAVE        # در پس‌زمینه
Background saving started

LASTSAVE      # زمان آخرین ذخیره موفق`}
      />

      <h2>هزینه fork</h2>
      <p>
        <Ltr>BGSAVE</Ltr> با <Ltr>fork</Ltr> یک فرایند فرزند می‌سازد و نوشتن
        روی دیسک را به آن می‌سپارد. به لطف copy-on-write، حافظه فوراً کپی
        نمی‌شود، اما اگر در مدت ذخیره نوشتن زیاد باشد، حافظه به سرعت رشد می‌کند.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          تکیه فقط به <Ltr>RDB</Ltr> برای داده مهم. اگر بین دو snapshot
          crash شود، همه تغییرات آن بازه از دست می‌رود.
        </p>
      </Callout>

      <Callout variant="warning" title="fork روی مجموعه بزرگ کند است">
        <p>
          روی دیتاست چند گیگابایتی، <Ltr>fork</Ltr> می‌تواند صدها میلی‌ثانیه
          طول بکشد و latency را بالا ببرد. اندازه دیتاست و فرکانس snapshot را
          متناسب انتخاب کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisAofContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>AOF</Ltr> به‌جای snapshot، هر دستور نوشتنی را در یک فایل لاگ
        اضافه می‌کند. با replay همان لاگ، وضعیت دقیقاً بازسازی می‌شود و میزان
        از دست رفتن داده به حالت <Ltr>fsync</Ltr> بستگی دارد.
      </p>

      <h2>فعال‌سازی</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`appendonly yes
appendfilename "appendonly.aof"
appenddirname "appendonlydir"
appendfsync everysec`}
      />

      <h2>سه حالت fsync</h2>
      <table>
        <thead>
          <tr>
            <th>حالت</th>
            <th>رفتار</th>
            <th>از دست رفتن داده</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>always</Ltr></td>
            <td>هر دستور را sync می‌کند</td>
            <td>تقریباً صفر، اما کند</td>
          </tr>
          <tr>
            <td><Ltr>everysec</Ltr></td>
            <td>هر ثانیه یک‌بار</td>
            <td>حداکثر حدود ۱ ثانیه</td>
          </tr>
          <tr>
            <td><Ltr>no</Ltr></td>
            <td>به عهده سیستم‌عامل</td>
            <td>نامعلوم، ولی سریع</td>
          </tr>
        </tbody>
      </table>

      <h2>کنترل رشد فایل با rewrite</h2>
      <p>
        چون هر دستور ثبت می‌شود، فایل بی‌انتها رشد می‌کند. در
        <Ltr> AOF rewrite</Ltr> یک نسخه فشرده از وضعیت فعلی نوشته می‌شود و
        فایل قدیمی جایگزین می‌گردد.
      </p>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
no-appendfsync-on-rewrite no`}
      />
      <CodeBlock
        language="bash"
        code={`BGREWRITEAOF
BGREWRITEAOF started`}
      />

      <Callout variant="tip" title="پیش‌فرض متعادل">
        <p>
          <Ltr>everysec</Ltr> تعادل خوبی بین سرعت و دوام است و برای بیشتر
          بارهای production کافی است.
        </p>
      </Callout>
    </>
  )
}

export function RedisRdbAofContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        از <Ltr>Redis 7</Ltr> به بعد، <Ltr>AOF</Ltr> به چند بخش تقسیم شده است:
        یک پایه <Ltr>RDB</Ltr> و چند فایل افزایشی. این ترکیب، هم بازنویسی را
        سبک‌تر می‌کند و هم بازیابی را سریع.
      </p>

      <h2>ساختار Multi-Part AOF</h2>
      <CodeBlock
        language="text"
        code={`appendonlydir/
  appendonly.aof.1.base.rdb     # پایه، با فرمت RDB
  appendonly.aof.1.incr.aof     # تغییرات افزایشی
  appendonly.aof.manifest       # فهرست فایل‌ها`}
      />

      <p>
        هنگام <Ltr>BGREWRITEAOF</Ltr>، پایه جدید از وضعیت فعلی ساخته می‌شود و
        تغییرات جدید در فایل افزایشی ثبت می‌شوند. بازیابی از manifest شروع
        می‌کند و فایل پایه سپس افزایشی‌ها را بازپخش می‌کند.
      </p>

      <h2>چرا این ترکیب بهتر است؟</h2>
      <ul>
        <li>پایه با فرمت فشرده RDB نوشته می‌شود، پس سریع‌تر بارگذاری می‌شود.</li>
        <li>افزایشی‌ها کوچک می‌مانند و rewrite سبک‌تر انجام می‌شود.</li>
        <li>کمتر وقفه در I/O و مصرف حافظه هنگام بازنویسی.</li>
      </ul>

      <Callout variant="info" title="یک تصمیم پیکربندی">
        <p>
          با <Ltr>aof-use-rdb-preamble yes</Ltr> (پیش‌فرض در Redis 7) همین
          رفتار فعال است. معمولاً نیازی به تغییر آن ندارید.
        </p>
      </Callout>
    </>
  )
}

export function RedisRecoveryBackupContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        نسخه‌پشتیبان خوب، نسخه‌ای است که بازیابی‌اش را تمرین کرده باشید. در
        این درس مسیر بازیابی و روش پشتیبان‌گیری سازگار را می‌بینیم.
      </p>

      <h2>فایل‌هایی که باید پشتیبان بگیرید</h2>
      <ul>
        <li>اگر <Ltr>RDB</Ltr> دارید: فایل <Ltr>dump.rdb</Ltr>.</li>
        <li>اگر <Ltr>AOF</Ltr> دارید: کل پوشه <Ltr>appendonlydir</Ltr>.</li>
        <li>فایل <Ltr>redis.conf</Ltr> تا بتوانید همان تنظیمات را بازگردانید.</li>
      </ul>

      <h2>بازگرداندن داده</h2>
      <CodeBlock
        language="bash"
        code={`# ۱. سرویس را متوقف کنید
sudo systemctl stop redis-server

# ۲. فایل پشتیبان را در dir تنظیم‌شده بگذارید
cp /backup/dump.rdb /var/lib/redis/dump.rdb
chown redis:redis /var/lib/redis/dump.rdb

# ۳. سرویس را بالا بیاورید و بررسی کنید
sudo systemctl start redis-server
redis-cli DBSIZE
redis-cli INFO persistence`}
      />

      <h2>پشتیبان‌گیری سازگار</h2>
      <p>
        کپی ساده فایل در حالی که Redis در حال نوشتن است، ممکن است نسخه‌ای
        ناسازگار بدهد. روش درست این است که همان لحظه یک snapshot تازه بسازید و
        فایل را کپی کنید.
      </p>
      <CodeBlock
        language="bash"
        code={`redis-cli BGSAVE
# تا وقتی LASTSAVE تغییر نکرده، منتظر بمان
redis-cli LASTSAVE
cp /var/lib/redis/dump.rdb /backup/dump-$(date +%F).rdb`}
      />

      <Callout variant="warning" title="بازیابی را تمرین کنید">
        <p>
          نسخه‌پشتیبانی که هرگز بازیابی نشده، پشتیبان نیست؛ فقط یک فایل است.
          دوره‌ای یک محیط آزمایشی بالا بیاورید و از روی نسخه پشتیبان بازگردانی
          کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisPersistenceChoiceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ترکیب درست پایداری به این بستگی دارد که Redis در معماری شما چه نقشی
        دارد و چه مقدار از دست دادن داده قابل تحمل است.
      </p>

      <h2>جدول تصمیم</h2>
      <table>
        <thead>
          <tr>
            <th>سناریو</th>
            <th>پیشنهاد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>کش؛ داده از دیتابیس بازسازی می‌شود</td>
            <td>RDB یا حتی بدون پایداری</td>
          </tr>
          <tr>
            <td>داده مهم، تحمل چند ثانیه گم شدن</td>
            <td>AOF با <Ltr>everysec</Ltr></td>
          </tr>
          <tr>
            <td>داده حیاتی، تحمل گم شدن تقریباً صفر</td>
            <td>AOF با <Ltr>appendfsync always</Ltr> + replica</td>
          </tr>
          <tr>
            <td>بازیابی سریع + دوام بالا</td>
            <td>پیش‌فرض Redis 7 با اصلاح چندبخشی</td>
          </tr>
        </tbody>
      </table>

      <h2>یک نکته مهم درباره replica</h2>
      <p>
        در معماری با replica، هر گره جداگانه روی دیسک محلی خودش ذخیره می‌کند و
        هنگام promote شدن، از همان‌جا بازیابی می‌شود. پس پایداری از بار
        <Ltr> full resync</Ltr> سبک‌تر جلوگیری می‌کند.
      </p>

      <Callout variant="warning" title="پایداری جایگزین replica نیست">
        <p>
          پایداری از داده در برابر ری‌استارت محافظت می‌کند، اما از خرابی یک نود
          یا دیسک نه. برای دسترس‌پذیری به <Ltr>replica</Ltr> و
          <Ltr> failover</Ltr> نیاز دارید.
        </p>
      </Callout>

      <DeepDive title="ترتیب حل اختلاف در Multi-Part AOF">
        <p>
          اگر فایل افزایشی نیمه‌کاره نوشته شده باشد، در فایل manifest علامت
          گذاشته می‌شود. هنگام راه‌اندازی، Redis می‌فهمد که آن بخش ناقص است و
          با آن مثل اختلاف بعدی رفتار می‌کند.
        </p>
      </DeepDive>
    </>
  )
}
