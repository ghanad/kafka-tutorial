import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

export function RedisCachePatternsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کش کردن یعنی نگه‌داشتن نتیجه‌ای که محاسبه‌اش گران است. اما «چه زمانی
        پر کنیم و چه زمانی به‌روز کنیم؟» سه الگوی اصلی دارد که هرکدام هزینه و
        مزیت خودشان را دارند.
      </p>

      <h2>سه الگو در یک نگاه</h2>
      <table>
        <thead>
          <tr>
            <th>الگو</th>
            <th>چه کسی پر می‌کند</th>
            <th>مزیت</th>
            <th>هزینه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Cache-Aside</Ltr></td>
            <td>اپلیکیشن هنگام miss</td>
            <td>ساده، فقط داده پرکاربرد کش می‌شود</td>
            <td>کد بیشتری در اپ؛ احتمال داده کهنه</td>
          </tr>
          <tr>
            <td><Ltr>Write-Through</Ltr></td>
            <td>اپلیکیشن هنگام نوشتن</td>
            <td>کش همیشه تازه</td>
            <td>هر نوشتن هزینه کش دارد</td>
          </tr>
          <tr>
            <td><Ltr>Write-Behind</Ltr></td>
            <td>صفحه‌نویس عقب‌گرد</td>
            <td>نوشتن سریع، دسته‌ای</td>
            <td>ریسک از دست رفتن داده در صف</td>
          </tr>
        </tbody>
      </table>

      <h2>Cache-Aside</h2>
      <CodeBlock
        language="text"
        code={`value = redis.GET(key)
if value is None:
    value = db.query(...)
    redis.SET(key, value, EX=300)
return value`}
      />

      <h2>Write-Through</h2>
      <CodeBlock
        language="text"
        code={`db.write(key, value)
redis.SET(key, value)
# کش همیشه با دیتابیس همراه است`}
      />

      <h2>Write-Behind</h2>
      <CodeBlock
        language="text"
        code={`redis.SET(key, value)          # نوشتن فقط در کش
push key to queue
# worker مستقل، دوره‌ای به دیتابیس می‌نویسد`}
      />

      <Callout variant="tip" title="انتخاب پیش‌فرض">
        <p>
          برای بیشتر برنامه‌ها <Ltr>Cache-Aside</Ltr> نقطه شروع خوبی است: کم
          کد، کنترل واضح و بدون پیچیدگی هماهنگی. فقط تصمیم بگیرید هنگام تغییر
          داده اصلی، کش را حذف کنید یا به‌روز کنید.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          به‌روزرسانی دیتابیس و سپس فراموش کردن بی‌اعتبارسازی کش. نتیجه،
          نمایش داده کهنه برای کاربران است. بهتر است بعد از هر نوشتن، کلید کش
          را حذف کنید تا در خواندن بعدی از نو پر شود.
        </p>
      </Callout>
    </>
  )
}

export function RedisCacheProblemsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کش شگفت‌انگیز است تا وقتی که از کار بیفتد. سه سناریوی کلاسیک وجود دارد
        که هر تیم مهندسی دیر یا زود می‌بیند. اسم‌هایشان را بشناسید تا سریع
        تشخیص دهید.
      </p>

      <h2>مشکل، نشانه و راهکار</h2>
      <table>
        <thead>
          <tr>
            <th>مشکل</th>
            <th>نشانه</th>
            <th>راهکار</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Cache Stampede</td>
            <td>بعد از انقضای یک کلید داغ، سیل درخواست به دیتابیس</td>
            <td>قفل بازسازی، TTL تصادفی، پیش‌گرمایش</td>
          </tr>
          <tr>
            <td>Cache Penetration</td>
            <td>پرس‌وجوی کلیدهای ناموجود، همیشه به دیتابیس می‌رسد</td>
            <td>کش کردن مقدار خالی، Bloom Filter</td>
          </tr>
          <tr>
            <td>Cache Avalanche</td>
            <td>بسیاری از کلیدها هم‌زمان منقضی می‌شوند</td>
            <td>جیتر در TTL، کش چندلایه، توزیع زمان انقضا</td>
          </tr>
        </tbody>
      </table>

      <h2>Stampede</h2>
      <p>
        یک کلید میلیون‌بازدید منقضی می‌شود و هزار درخواست هم‌زمان miss
        می‌خورند. همه با هم به دیتابیس می‌زنند و آن را زمین‌گیر می‌کنند.
        راه‌حل رایج، اجازه دادن به فقط یک درخواست برای بازسازی و منتظر نگه‌داشتن
        بقیه است.
      </p>
      <CodeBlock
        language="text"
        code={`# قفل بازسازی
if redis.SET(lock:key, "1", NX=True, EX=10):
    value = db.query(...)
    redis.SET(key, value, EX=300)
    redis.DEL(lock:key)
else:
    wait; return stale_or_retry`}
      />

      <h2>Penetration</h2>
      <p>
        مهاجم یا باگ، هزاران کلید ناموجود را می‌خواند. چون هیچ‌وقت در کش نیست،
        هر بار به دیتابیس می‌رود. راه‌حل ساده، کش کردن نتیجه «نیست» با
        <Ltr> TTL</Ltr> کوتاه و راه‌حل حرفه‌ای، یک <Ltr>Bloom Filter</Ltr> است
        که قبل از دیتابیس وجود کلید را غربال می‌کند.
      </p>

      <h2>Avalanche</h2>
      <p>
        اگر هزاران کلید را هم‌زمان با <Ltr>TTL</Ltr> یکسان بسازید، همه با هم
        منقضی می‌شوند و فشار به دیتابیس یک‌جا می‌آید. تکنیک جیتر، کمی
        تصادفی کردن TTL است.
      </p>
      <CodeBlock
        language="text"
        code={`ttl = 300 + random(0, 60)   # بین ۳۰۰ تا ۳۶۰ ثانیه
redis.SET(key, value, EX=ttl)`}
      />

      <Callout variant="info" title="نشانه مشترک">
        <p>
          در هر سه مورد، دیتابیس پشتی یک‌شبه زیر بار می‌رود. بعد از هر حادثه
          latency، اول به این سه الگو نگاه کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisSessionsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی برنامه روی چند سرور اجرا می‌شود، سشن نباید به حافظه یک سرور گره
        بخورد. ذخیره سشن در <Ltr>Redis</Ltr> وضعیت کاربر را بین همه سرورها
        مشترک می‌کند.
      </p>

      <h2>ذخیره سشن با Hash</h2>
      <CodeBlock
        language="bash"
        code={`HSET session:xyz user 42 role admin
EXPIRE session:xyz 1800

HGETALL session:xyz
EXPIRE session:xyz 1800     # هر بازدید، عمر را تازه کن`}
      />

      <p>
        <Ltr>TTL</Ltr> یعنی سشن غیرفعال خودبه‌خود پاک می‌شود و لازم نیست کار
        پاکسازی بنویسید. با هر درخواست موفق، <Ltr>TTL</Ltr> را دوباره تنظیم
        کنید تا سشن فعال تازه بماند.
      </p>

      <h2>سشن چنددستگاهی</h2>
      <p>
        اگر کاربر روی چند دستگاه وارد است، سشن‌هایش را در یک
        <Ltr> Set</Ltr> یا <Ltr>Sorted Set</Ltr> فهرست کنید تا «خروج از همه
        دستگاه‌ها» ممکن شود.
      </p>
      <CodeBlock
        language="bash"
        code={`SADD user:42:sessions xyz abc
# خروج از همه دستگاه‌ها
SMEMBERS user:42:sessions
DEL session:xyz session:abc
DEL user:42:sessions`}
      />

      <Callout variant="warning" title="داده حساس را سبک نگه دارید">
        <p>
          سشن را کوچک نگه دارید و فقط شناسه کاربر و نقش‌ها را ذخیره کنید. اگر
          بخواهید کل آبجکت کاربر را در سشن نگه دارید، با هر تغییر،
          همگام‌سازی سشن‌ها دردسر می‌شود.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          نبودن <Ltr>TTL</Ltr>. بدون انقضا، سشن‌های رهاشده تا ابد در حافظه
          می‌مانند و به مرور <Ltr>Redis</Ltr> را پر می‌کنند.
        </p>
      </Callout>
    </>
  )
}

export function RedisRateLimiterContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        محدودکننده نرخ جلوی سوءاستفاده و فشار بی‌رویه را می‌گیرد و معمولاً با
        یک شمارنده و انقضا پیاده می‌شود. سه الگوریتم رایج داریم که دقت و هزینه
        متفاوتی دارند.
      </p>

      <h2>ماکرو ثابت: Fixed Window</h2>
      <CodeBlock
        language="text"
        code={`key = "rl:" + userId + ":" + minute_bucket
count = INCR(key)
if count == 1:
    EXPIRE(key, 60)
if count > limit:
    reject`}
      />
      <p>
        ساده و ارزان، اما در لبه پنجره دو برابر اجازه می‌دهد: ۱۰۰ درخواست در
        ثانیه آخر پنجره اول و ۱۰۰ درخواست در ثانیه اول پنجره دوم.
      </p>

      <h2>پنجره لغزان: Sliding Window</h2>
      <CodeBlock
        language="text"
        code={`now = timestamp_ms()
ZREMRANGEBYSCORE(key, 0, now - window_ms)   # پاک کردن قدیمی‌ها
ZADD(key, now, request_id)
if ZCARD(key) > limit:
    reject`}
      />
      <p>
        با <Ltr>Sorted Set</Ltr> فقط درخواست‌های داخل پنجره شمرده می‌شوند.
        دقیق‌تر است، اما هر درخواست دو دستور می‌خواهد و حافظه بیشتری مصرف
        می‌کند.
      </p>

      <h2>سبد توکن: Token Bucket</h2>
      <CodeBlock
        language="text"
        code={`# توکن‌ها را با نرخ مشخص پر کن و برای هر درخواست یکی بردار
refill = elapsed_seconds * rate
tokens = min(capacity, stored_tokens + refill)
if tokens >= 1:
    consume() and allow
else:
    reject`}
      />
      <p>
        امکان انفجار کوتاه (burst) را می‌دهد و برای APIهای عمومی رایج است.
        پیاده‌سازی با <Ltr>Lua</Ltr> تا محاسبه پر شدن و برداشت اتمی باشد.
      </p>

      <Callout variant="warning" title="توجه به ساعت و مسیر مشترک">
        <p>
          الگوریتم‌های مبتنی بر زمان به ساعت سرور وابسته‌اند. در محیط
          چندنودی، کلید نرخ را طوری بسازید که همه نودها به یک شارد هدایت شوند
          (با <Ltr>hash tag</Ltr>) وگرنه محدودیت دور زده می‌شود.
        </p>
      </Callout>
    </>
  )
}

export function RedisJobQueueContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        صف کار یعنی کارها را ثبت می‌کنیم و کارگرها به‌ترتیب برمی‌دارند. برای
        صف ساده، <Ltr>List</Ltr> کافی است؛ برای زمان‌بندی آینده،
        <Ltr> Sorted Set</Ltr> وارد می‌شود.
      </p>

      <h2>صف ساده با List</h2>
      <CodeBlock
        language="bash"
        code={`# تولیدکننده
LPUSH jobs "email:42"

# کارگر: مسدود بمان تا کار بیاید
BRPOP jobs 0
1) "jobs"
2) "email:42"`}
      />

      <h2>صف امن با Streams</h2>
      <p>
        اگر از دست رفتن کارها پذیرفتنی نیست، <Ltr>Stream</Ltr> با
        <Ltr> consumer group</Ltr> و تأیید مصرف بهتر است. کارگر تا
        <Ltr> XACK</Ltr> نزند، کار معلق می‌ماند و قابل بازیابی است.
      </p>
      <CodeBlock
        language="bash"
        code={`XADD jobs * type email user 42
XREADGROUP GROUP workers w1 COUNT 1 STREAMS jobs >
XACK jobs workers <id>`}
      />

      <h2>کار زمان‌دار: Delayed Queue</h2>
      <p>
        زمان اجرای هر کار را به‌عنوان امتیاز در یک <Ltr>Sorted Set</Ltr> بگذارید
        و دوره‌ای کارهای سررسیده را بردارید.
      </p>
      <CodeBlock
        language="bash"
        code={`ZADD delayed <run_at_epoch> "email:42"

# برداشتن کارهای آماده
ZRANGEBYSCORE delayed -inf <now> LIMIT 0 10
ZREM delayed "email:42"`}
      />

      <Callout variant="tip" title="ترکیب دو تکنیک">
        <p>
          یک الگوی رایج: کارهای آماده را از <Ltr>Sorted Set</Ltr> به
          <Ltr> Stream</Ltr> منتقل کنید و کارگرها فقط از استریم بخوانند. این
          طور هم تأخیر مدیریت می‌شود و هم تأیید تحویل دارید.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          برداشتن کار با <Ltr>RPOP</Ltr> بدون هیچ نشانه‌ای از «در حال انجام».
          اگر کارگر crash کند، آن کار برای همیشه گم می‌شود. برای کارهای مهم از
          <Ltr> BRPOPLPUSH</Ltr> یا <Ltr>Streams</Ltr> استفاده کنید.
        </p>
      </Callout>
    </>
  )
}

export function RedisLeaderboardContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        جدول امتیاز زنده، نمایش کلاسیک <Ltr>Sorted Set</Ltr> است: هر بازیکن یک
        عضو با امتیاز مرتب‌شده، و همه‌چیز در یک ساختار.
      </p>

      <h2>ساخت جدول امتیاز</h2>
      <CodeBlock
        language="bash"
        code={`ZADD board 0 "ali" 0 "sara" 0 "reza"
ZINCRBY board 25 "ali"        # ali: 25
ZINCRBY board 40 "sara"       # sara: 40

# ده نفر برتر
ZREVRANGE board 0 9 WITHSCORES`}
      />

      <h2>رتبه یک بازیکن</h2>
      <CodeBlock
        language="bash"
        code={`ZREVRANK board "ali"      # ۰-محور، از بالاترین امتیاز
ZSCORE board "ali"       # امتیاز فعلی`}
      />

      <h2>نمایش اطراف یک بازیکن</h2>
      <p>
        برای اینکه هر کاربر، رتبه خودش و چند نفر بالاتر و پایین‌ترش را ببیند،
        رتبه را می‌گیریم و یک بازه حول آن می‌خوانیم.
      </p>
      <CodeBlock
        language="bash"
        code={`rank = ZREVRANK board "ali"
ZREVRANGE board rank-2 rank+2 WITHSCORES`}
      />

      <h2>امتیاز زمان‌محور</h2>
      <p>
        برای جدول امتیاز روزانه یا هفتگی، از کلیدهای مجزا مثل
        <Ltr> board:2026-01-01</Ltr> استفاده کنید و با انقضا خودکار پاکشان
        کنید.
      </p>

      <Callout variant="info" title="پیچیدگی عملیات">
        <p>
          افزودن، خواندن رتبه و برداشت بازه در <Ltr>Sorted Set</Ltr> تقریباً
          <Ltr> O(log N)</Ltr> است؛ حتی با میلیون‌ها عضو، سریع می‌ماند.
        </p>
      </Callout>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          خواندن کل جدول و مرتب‌سازی در اپلیکیشن. همان کار با
          <Ltr> ZREVRANGE</Ltr> سمت سرور، سریع‌تر، سبک‌تر و اتمی است.
        </p>
      </Callout>
    </>
  )
}
