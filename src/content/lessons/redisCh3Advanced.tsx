import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisStreamsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Stream</Ltr> یک لاگ فقط-افزودنی است که هر ورودی شناسه یکتا و
        زمان‌محور دارد. برخلاف <Ltr>Pub/Sub</Ltr>، پیام‌ها باقی می‌مانند و
        برخلاف <Ltr>List</Ltr>، چند مصرف‌کننده می‌توانند با تأیید مصرف کار کنند.
      </p>

      <h2>افزودن و خواندن ورودی</h2>
      <CodeBlock
        language="bash"
        code={`XADD orders * user 42 total 250
# * یعنی شناسه را خود Redis بساز (timestamp-seq)
1) "1735689600123-0"

XRANGE orders - +          # همه ورودی‌ها
XREVRANGE orders + - COUNT 1
XLEN orders`}
      />

      <h2>خواندن تدریجی با XREAD</h2>
      <CodeBlock
        language="bash"
        code={`# آخرین ورودی‌های بعد از این شناسه را بگیر
XREAD COUNT 10 STREAMS orders 1735689600123-0

# بلوک‌شونده: تا آمدن ورودی جدید منتظر بمان
XREAD BLOCK 0 STREAMS orders $`}
      />
      <p>
        علامت <Ltr>$</Ltr> یعنی «از این لحظه به بعد» و <Ltr>0</Ltr> یعنی «از
        ابتدای استریم». این تفاوت برای طراحی یک مصرف‌کننده تازه حیاتی است.
      </p>

      <h2>گروه مصرف‌کننده</h2>
      <p>
        با <Ltr>consumer group</Ltr> یک استریم بین چند worker تقسیم می‌شود و هر
        ورودی فقط به یکی از آن‌ها می‌رسد. مصرف‌کننده بعد از پردازش، با
        <Ltr> XACK</Ltr> تأیید می‌کند.
      </p>
      <CodeBlock
        language="bash"
        code={`XGROUP CREATE orders workers 0

# worker 1: ورودی‌های تازه را بردار
XREADGROUP GROUP workers worker-1 COUNT 1 STREAMS orders >

XACK orders workers 1735689600123-0
XPENDING orders workers     # ورودی‌های تأییدنشده`}
      />

      <h2>مقایسه با Kafka</h2>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>Redis Stream</th>
            <th>Kafka</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ذخیره‌سازی</td>
            <td>حافظه، با سقف و <Ltr>MAXLEN</Ltr></td>
            <td>دیسک، با retention زمانی</td>
          </tr>
          <tr>
            <td>مقیاس افقی</td>
            <td>محدود؛ در Cluster شارد می‌شود</td>
            <td>Native با پارتیشن‌های زیاد</td>
          </tr>
          <tr>
            <td>تضمین تحویل</td>
            <td><Ltr>ACK</Ltr> و <Ltr>PEL</Ltr></td>
            <td>offset و consumer group</td>
          </tr>
          <tr>
            <td>مقیاس throughput</td>
            <td>هزاران تا ده‌ها هزار در ثانیه</td>
            <td>میلیون‌ها در ثانیه</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="info" title="کدام را انتخاب کنیم؟">
        <p>
          اگر جریان رویداد سبک است و می‌خواهید کنار کش و وضعیت برنامه در یک
          سیستم بماند، <Ltr>Stream</Ltr> کافی است. اگر حجم بالا، نگه‌داری
          طولانی یا پردازش جریانی سنگین دارید، <Ltr>Kafka</Ltr> انتخاب درست‌تری
          است.
        </p>
      </Callout>

      <DeepDive title="PEL و بازیابی پیام‌های معلق">
        <p>
          هر ورودی که تحویل داده شده اما تأیید نشده، در <Ltr>Pending Entries
          List</Ltr> می‌ماند. با <Ltr>XAUTOCLAIM</Ltr> می‌توانید ورودی‌های
          یتیم یک worker ازکارافتاده را به worker سالم منتقل کنید.
        </p>
        <CodeBlock
          language="bash"
          code={`XAUTOCLAIM orders workers worker-2 60000 0-0 COUNT 10`}
        />
      </DeepDive>
    </>
  )
}

export function RedisPubSubContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Pub/Sub</Ltr> ساده‌ترین مدل پیام‌رسانی در <Ltr>Redis</Ltr> است:
        فرستنده روی یک کانال منتشر می‌کند و همه مشترکان آن لحظه، پیام را
        می‌گیرند.
      </p>

      <h2>انتشار و اشتراک</h2>
      <CodeBlock
        language="bash"
        code={`# ترمینال ۱: اشتراک
SUBSCRIBE news
Reading messages...

# ترمینال ۲: انتشار
PUBLISH news "hello"
(integer) 1`}
      />

      <h2>الگوی الگومحور</h2>
      <CodeBlock
        language="bash"
        code={`PSUBSCRIBE news.*
PUBLISH news.sports "goal"
PUBLISH news.tech "release"`}
      />

      <h2>محدودیت‌ها</h2>
      <ul>
        <li>پیام فقط در لحظه تحویل می‌شود؛ مشترکی که آفلاین است چیزی نمی‌گیرد.</li>
        <li>تضمین تحویل و تأیید مصرف وجود ندارد.</li>
        <li>
          در <Ltr>Cluster</Ltr> رفتار غیرمرکزی دارد و پیام بین نودها پخش می‌شود.
        </li>
      </ul>

      <Callout variant="danger" title="Pub/Sub را صف کار نکنید">
        <p>
          اگر از دست رفتن یک پیام هزینه دارد، <Ltr>Pub/Sub</Ltr> انتخاب اشتباه
          است. برای صف قابل‌اعتماد از <Ltr>Streams</Ltr> با
          <Ltr> consumer group</Ltr> استفاده کنید.
        </p>
      </Callout>

      <Callout variant="tip" title="کاربرد درست">
        <p>
          اعلان‌های لحظه‌ای غیرحیاتی، به‌روزرسانی کش توزیع‌شده یا سیگنال‌های
          سبک؛ جاهایی که از دست رفتن یک پیام مشکلی ایجاد نمی‌کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisBitmapsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Bitmap</Ltr> یک ساختمان داده جدا نیست؛ در واقع عملیات بیتی روی یک
        <Ltr> String</Ltr> است. اگر وضعیت‌ها بولی باشند، بیت‌ها فشرده‌ترین شکل
        ذخیره‌سازی هستند.
      </p>

      <h2>ثبت وضعیت روزانه</h2>
      <CodeBlock
        language="bash"
        code={`# کاربر 42 امروز وارد شد
SETBIT signin:2026-01-01 42 1
GETBIT signin:2026-01-01 42      # 1
BITCOUNT signin:2026-01-01        # تعداد کاربران فعال`}
      />
      <p>
        یک میلیون کاربر به‌جای یک میلیون کلید، فقط حدود ۱۲۵ کیلوبایت فضا
        می‌گیرد. این کار شمارش «کاربر فعال روزانه» را بسیار ارزان می‌کند.
      </p>

      <h2>عملیات بین روزها</h2>
      <CodeBlock
        language="bash"
        code={`BITOP OR active users:mon users:tue users:wed
BITOP AND both users:mon users:tue
BITCOUNT active`}
      />

      <h2>BitField: اعداد کوچک در بیت‌ها</h2>
      <p>
        <Ltr>BITFIELD</Ltr> اجازه می‌دهد چند عدد کوچک را در یک رشته جاسازی و
        به‌صورت اتمی تغییر دهید؛ مناسب برایشمارنده‌های فشرده.
      </p>
      <CodeBlock
        language="bash"
        code={`BITFIELD counters SET u8 0 200 INCRBY u8 0 10 GET u8 0
# مقدار اولیه ۲۰۰ سپس ۲۱۰`}
      />

      <Callout variant="warning" title="روی هر بیت حساب نکنید">
        <p>
          قاعده اصلی: هر بیت فقط «بله یا خیر» را نگه می‌دارد. اگر به شمارش یا
          مقدار بیشتری نیاز دارید، از <Ltr>HINCRBY</Ltr> یا
          <Ltr> BitField</Ltr> با عرض بزرگ‌تر استفاده کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisHyperLogLogContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>HyperLogLog</Ltr> یک ساختار احتمالاتی برای شمارش اعضای یکتاست.
        به‌جای نگه‌داشتن تک‌تک اعضا، فقط یک تخمین نگه می‌دارد و در ازای آن،
        حافظه را از گیگابایت به کیلوبایت می‌رساند.
      </p>

      <h2>شمارش یکتاها</h2>
      <CodeBlock
        language="bash"
        code={`PFADD visitors:2026-01-01 user:1 user:2 user:3
PFADD visitors:2026-01-01 user:3 user:4
PFCOUNT visitors:2026-01-01     # 4`}
      />
      <p>
        هر <Ltr>HyperLogLog</Ltr> دقیقاً ۱۲ کیلوبایت می‌گیرد، صرف‌نظر از
        تعداد اعضا، و خطای تخمین حدود <Ltr>0.81%</Ltr> است.
      </p>

      <h2>ادغام چند مجموعه</h2>
      <CodeBlock
        language="bash"
        code={`PFMERGE visitors:week visitors:sat visitors:sun
PFCOUNT visitors:week`}
      />

      <Callout variant="info" title="کجا مناسب است؟">
        <p>
          شمارش بازدیدکننده یکتا، کاربران فعال، آی‌پی‌های یکتا و کارهای
          تحلیلی که خطای کوچک قابل قبول است. اگر عدد دقیق لازم دارید، از
          <Ltr> Set</Ltr> استفاده کنید و هزینه حافظه را بپذیرید.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          استفاده از <Ltr>HyperLogLog</Ltr> برای شمارش دقیق مالی یا
          بدون‌خطا. خروجی آن تخمینی است و برای گزارش‌های حساس به عدد دقیق
          مناسب نیست.
        </p>
      </Callout>
    </>
  )
}

export function RedisGeospatialContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        قابلیت مکانی <Ltr>Redis</Ltr> روی <Ltr>Sorted Set</Ltr> ساخته شده است:
        هر مکان یک عضو است و مختصات در قالب یک امتیاز ژئوهش رمزگذاری می‌شود.
        به همین دلیل می‌توانید شعاع و فاصله را سرورساید محاسبه کنید.
      </p>

      <h2>افزودن مختصات</h2>
      <CodeBlock
        language="bash"
        code={`GEOADD drivers 51.3890 35.6892 "driver:1"
GEOADD drivers 51.4000 35.7000 "driver:2"
GEOPOS drivers "driver:1"
GEODIST drivers "driver:1" "driver:2" km`}
      />

      <h2>جست‌وجوی نزدیکی</h2>
      <CodeBlock
        language="bash"
        code={`GEOSEARCH drivers FROMLONLAT 51.39 35.69 BYRADIUS 5 km ASC COUNT 10

# از نقطه مرجع مشخص با WITHDIST و WITHCOORD
GEOSEARCH drivers FROMMEMBER "driver:1" BYRADIUS 3 km WITHDIST`}
      />

      <h2>کاربردهای رایج</h2>
      <ul>
        <li>یافتن نزدیک‌ترین راننده به کاربر.</li>
        <li>فهرست فروشگاه‌ها یا شعبه‌ها در شعاع مشخص.</li>
        <li>گروه‌بندی رویدادها بر اساس موقعیت جغرافیایی.</li>
      </ul>

      <Callout variant="warning" title="فاصله‌ها تخمینی‌اند">
        <p>
          محاسبات مکانی <Ltr>Redis</Ltr> برای جست‌وجوی سریع طراحی شده‌اند و
          برای مسیر‌یابی واقعی یا محاسبه دقیق سطح زمین کاربرد ندارند.
        </p>
      </Callout>
    </>
  )
}

export function RedisProbabilisticContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        فیلترهای احتمالاتی به پرسش «آیا این عضو وجود دارد؟» با حافظه بسیار کم
        پاسخ می‌دهند، اما با یک امکان خطا. این‌ها بخشی از ماژول‌های
        <Ltr> Redis Stack</Ltr> هستند، نه هسته Redis کلاسیک.
      </p>

      <h2>Bloom Filter</h2>
      <p>
        <Ltr>Bloom Filter</Ltr> می‌تواند بگوید «قطعاً نیست» یا «شاید باشد».
        خطای مثبت کاذب دارد اما منفی کاذب ندارد. برای «قبل از زدن به دیسک،
        ببین کلید وجود دارد؟» ایده‌آل است.
      </p>
      <CodeBlock
        language="bash"
        code={`BF.RESERVE seen:urls 0.01 1000000
BF.ADD seen:urls "https://example.com/a"
BF.EXISTS seen:urls "https://example.com/a"   # 1
BF.EXISTS seen:urls "https://example.com/z"   # 0 یا 1 (خطای ممکن)`}
      />

      <h2>Cuckoo Filter</h2>
      <p>
        <Ltr>Cuckoo Filter</Ltr> علاوه بر افزودن و بررسی، از حذف پشتیبانی
        می‌کند. اگر نیاز دارید عضوها را از فیلتر خارج کنید، این گزینه مناسب‌تر
        است.
      </p>
      <CodeBlock
        language="bash"
        code={`CF.RESERVE perms 100000
CF.ADD perms "user:42"
CF.DEL perms "user:42"`}
      />

      <h2>ماژول‌های Redis Stack</h2>
      <table>
        <thead>
          <tr>
            <th>ماژول</th>
            <th>قابلیت</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>RedisBloom</td>
            <td>Bloom، Cuckoo، Count-Min، Top-K</td>
          </tr>
          <tr>
            <td>RedisJSON</td>
            <td>ذخیره و پرس‌وجوی سند JSON</td>
          </tr>
          <tr>
            <td>RediSearch</td>
            <td>ایندکس و جست‌وجوی ثانویه</td>
          </tr>
          <tr>
            <td>RedisTimeSeries</td>
            <td>سری‌های زمانی</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="info" title="Stack یا OSS؟">
        <p>
          اگر فقط ساختمان‌داده‌های کلاسیک را می‌خواهید، <Ltr>Redis OSS</Ltr>
          کافی است. برای فیلترها، JSON، جست‌وجو و سری‌های زمانی،
          <Ltr> Redis Stack</Ltr> را در نظر بگیرید.
        </p>
      </Callout>
    </>
  )
}

export function RedisJsonSearchContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        با <Ltr>RedisJSON</Ltr> می‌توانید یک سند <Ltr>JSON</Ltr> را به‌عنوان
        مقدار یک کلید ذخیره کنید و با <Ltr>JSONPath</Ltr> بخشی از آن را
        بخوانید یا تغییر دهید. <Ltr>RediSearch</Ltr> هم روی این اسناد یا روی
        <Ltr> Hash</Ltr>‌ها ایندکس می‌سازد.
      </p>

      <h2>ذخیره و خواندن سند</h2>
      <CodeBlock
        language="bash"
        code={`JSON.SET product:7 $ '{"name":"Laptop","price":2500,"tags":["tech","sale"]}'
JSON.GET product:7 $.price
JSON.GET product:7 $.tags[0]
JSON.SET product:7 $.price 2300`}
      />

      <h2>ایندکس و جست‌وجو</h2>
      <CodeBlock
        language="bash"
        code={`FT.CREATE idx:products ON JSON PREFIX 1 product: \\
  SCHEMA $.name AS name TEXT $.price AS price NUMERIC

FT.SEARCH idx:products "@name:Laptop"
FT.SEARCH idx:products "@price:[2000 2600]"`}
      />

      <h2>کجا به کار می‌آید؟</h2>
      <ul>
        <li>ذخیره آبجکت‌های تودرتو بدون تبدیل به فیلد‌های تخت.</li>
        <li>جست‌وجوی متنی، عددی یا تگی روی هزاران سند.</li>
        <li>ساخت سریع یک جست‌وجوی محصول یا محتوا کنار داده اصلی.</li>
      </ul>

      <Callout variant="warning" title="مرزها را بشناسید">
        <p>
          <Ltr>RediSearch</Ltr> جایگزین موتور جست‌وجوی کامل نیست و ایندکس‌ها در
          حافظه نگه داشته می‌شوند. برای مجموعه‌های خیلی بزرگ، مصرف حافظه ایندکس
          را از پیش حساب کنید.
        </p>
      </Callout>
    </>
  )
}
