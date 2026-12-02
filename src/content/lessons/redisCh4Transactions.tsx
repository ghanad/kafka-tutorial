import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

export function RedisMultiExecContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>MULTI</Ltr> چند دستور را در یک بلوک جمع می‌کند و
        <Ltr> EXEC</Ltr> آن‌ها را پشت‌سرهم و بدون دخالت دستور دیگر اجرا می‌کند.
        این «اتمی بودن اجرا» است، نه اتمی بودن کامل تراکنش‌های رابطه‌ای.
      </p>

      <h2>شروع، صف‌بندی و اجرا</h2>
      <CodeBlock
        language="bash"
        code={`MULTI
SET balance:42 100
INCR balance:42
EXEC
1) OK
2) (integer) 101

# انصراف از بلوک
MULTI
SET temp 1
DISCARD`}
      />

      <h2>تراکنش Redis چه چیزی نیست</h2>
      <ul>
        <li>دستورها به‌ترتیب صف می‌شوند و بعد اجرا؛ در این میان کسی نمی‌پرد.</li>
        <li>اما اگر یک دستور وسط اجرا با خطای منطقی مواجه شود، بقیه اجرا می‌شوند.</li>
        <li>Rollback وجود ندارد؛ فقط خطاهای پیش از <Ltr>EXEC</Ltr> تراکنش را رد می‌کنند.</li>
      </ul>

      <h2>دو نوع خطا</h2>
      <table>
        <thead>
          <tr>
            <th>نوع خطا</th>
            <th>چه زمانی رخ می‌دهد</th>
            <th>نتیجه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>خطای پیش از EXEC</td>
            <td>دستور ناشناخته یا آرگومان غلط</td>
            <td>کل تراکنش لغو می‌شود</td>
          </tr>
          <tr>
            <td>خطای هنگام اجرا</td>
            <td>مثلاً <Ltr>INCR</Ltr> روی مقدار غیرعددی</td>
            <td>آن دستور شکست می‌خورد، بقیه اجرا می‌شوند</td>
          </tr>
        </tbody>
      </table>

      <CodeBlock
        language="bash"
        code={`SET name "Ali"
MULTI
INCR name          # خطای اجرا: مقدار عددی نیست
SET ok 1
EXEC
1) (error) ERR value is not an integer
2) OK`}
      />

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          فرض کردن rollback خودکار. اگر دستوری وسط تراکنش شکست بخورد، Redis
          آن را برنمی‌گرداند و تغییرات قبلی باقی می‌مانند. برای منطق شرطی، به
          <Ltr> WATCH</Ltr> یا اسکریپت نیاز دارید.
        </p>
      </Callout>
    </>
  )
}

export function RedisWatchContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>MULTI</Ltr> به‌تنهایی نمی‌فهمد که کسی بین خواندن و نوشتن، داده را
        عوض کرده است. <Ltr>WATCH</Ltr> این شکاف را با «قفل خوش‌بینانه» پر
        می‌کند: تا پایان تراکنش، اگر کلیدwatch‌شده تغییر کند،
        <Ltr> EXEC</Ltr> لغو می‌شود.
      </p>

      <h2>جریان کار</h2>
      <CodeBlock
        language="bash"
        code={`WATCH balance:42
GET balance:42          # 100

MULTI
DECRBY balance:42 30
EXEC

# اگر بین WATCH و EXEC کسی balance:42 را عوض کرده باشد:
(nil)                   # تراکنش لغو شد؛ دوباره تلاش کن`}
      />

      <h2>شبه‌کد حلقه تلاش</h2>
      <CodeBlock
        language="text"
        code={`while true:
    WATCH balance:42
    value = GET balance:42
    if value < amount:
        UNWATCH
        reject
    MULTI
    DECRBY balance:42 amount
    if EXEC != nil:
        break    # موفق
    # در غیر این صورت کسی تغییر داده؛ دوباره تلاش کن`}
      />

      <p>
        <Ltr>UNWATCH</Ltr> وقتی لازم است که بدون اجرای تراکنش از بلوک خارج
        می‌شوید؛ در غیر این صورت هر بار که <Ltr>EXEC</Ltr> می‌زنید (حتی موفق)
        همه watch‌ها پاک می‌شوند.
      </p>

      <Callout variant="info" title="قفل خوش‌بینانه یعنی چه؟">
        <p>
          هیچ قفلی نگه داشته نمی‌شود و هیچ کسی مسدود نمی‌ماند. فقط اگر تضاد
          رخ داد، تراکنش رد می‌شود و مسئولیت تلاش دوباره با کلاینت است. برای
          بارهای کم‌تضاد عالی است، برای تضاد بالا تلاش‌های مکرر هزینه‌ساز
          می‌شود.
        </p>
      </Callout>
    </>
  )
}

export function RedisPipeliningContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هر دستور در حالت عادی یک رفت‌وبرگشت شبکه‌ای کامل است. اگر هزار دستور
        پشت‌سرهم بفرستید، بیشتر زمان صرف انتظار شبکه می‌شود.
        <Ltr> Pipelining</Ltr> دستورها را دسته‌ای می‌فرستد و پاسخ‌ها را یک‌جا
        می‌گیرد.
      </p>

      <h2>تفاوت با MULTI</h2>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>Pipeline</th>
            <th>MULTI/EXEC</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>هدف</td>
            <td>کاهش زمان رفت‌وبرگشت</td>
            <td>اجرای اتمی گروه</td>
          </tr>
          <tr>
            <td>اتمی بودن</td>
            <td>خیر</td>
            <td>بله، نسبت به دستور دیگر</td>
          </tr>
          <tr>
            <td>نتیجه هر دستور</td>
            <td>تک‌تک برگردانده می‌شود</td>
            <td>آرایه نتیجه‌ها از <Ltr>EXEC</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>نمونه با redis-cli</h2>
      <CodeBlock
        language="bash"
        code={`# چاپ دستورها به‌صورت دسته‌ای از فایل
printf 'SET a 1\\nSET b 2\\nGET a\\n' | redis-cli --pipe`}
      />

      <Callout variant="warning" title="اندازه دسته را محدود کنید">
        <p>
          دسته‌های خیلی بزرگ حافظه کلاینت و بافر سرور را پر می‌کنند. دسته‌هایی
          در حدود چند صد تا چند هزار دستور معمولاً تعادل خوبی می‌دهند.
        </p>
      </Callout>

      <Callout variant="tip" title="تمرین عملی">
        <p>
          یک حلقه که صد هزار <Ltr>SET</Ltr> جدا می‌زند را با نسخه pipelined
          مقایسه کنید. تفاوت معمولاً چند برابر است و اهمیت کاهش
          <Ltr> RTT</Ltr> را نشان می‌دهد.
        </p>
      </Callout>
    </>
  )
}

export function RedisLuaContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی منطق بین چند دستور است و باید اتمی اجرا شود، اسکریپت
        <Ltr> Lua</Ltr> راه‌حل است: کل اسکریپت مثل یک دستور واحد سمت سرور اجرا
        می‌شود و در این میان کسی نمی‌تواند وارد شود.
      </p>

      <h2>اجرای اسکریپت با EVAL</h2>
      <CodeBlock
        language="bash"
        code={`EVAL "return redis.call('SET', KEYS[1], ARGV[1])" 1 mykey "hello"
EVAL "local v = redis.call('GET', KEYS[1]); return v" 1 mykey`}
      />
      <p>
        پارامتر اول شماره کلیدهاست؛ جداسازی <Ltr>KEYS</Ltr> از
        <Ltr> ARGV</Ltr> نه‌فقط خوانایی، بلکه برای <Ltr>Cluster</Ltr> ضروری است،
        چون همه کلیدها باید در یک اسلات باشند.
      </p>

      <h2>کش کردن اسکریپت با EVALSHA</h2>
      <CodeBlock
        language="bash"
        code={`SCRIPT LOAD "return redis.call('INCR', KEYS[1])"
"e0e1f9fabfc9d4800c877a703b823ac0578ff8db"

EVALSHA e0e1f9fabfc9d4800c877a703b823ac0578ff8db 1 counter`}
      />
      <p>
        <Ltr>EVALSHA</Ltr> به‌جای فرستادن متن اسکریپت در هر بار، فقط هش را
        می‌فرستد و پهنای باند را کم می‌کند. کتابخانه‌ها معمولاً این کار را
        خودکار انجام می‌دهند.
      </p>

      <Callout variant="danger" title="اسکریپت کند، سرور قفل">
        <p>
          اسکریپت <Ltr>Lua</Ltr> هم مثل هر دستور دیگری روی رشته اصلی اجرا
          می‌شود. یک حلقه سنگین یا اسکن روی کلید بزرگ، تمام سرور را متوقف
          می‌کند. اسکریپت‌ها را کوتاه و بدون تکرار زیاد نگه دارید.
        </p>
      </Callout>

      <DeepDive title="قاعده قطعی بودن اسکریپت">
        <p>
          اسکریپت‌های قدیمی‌تر نباید نتیجه‌ای غیرقطعی (مثل زمان تصادفی یا
          <Ltr> randomkey</Ltr>) تولید کنند، چون در تکرار (replication) و
          پایداری همان نتیجه بازپخش می‌شود. اگر مقدار تصادفی لازم دارید، آن را
          در کد بسازید و به‌عنوان <Ltr>ARGV</Ltr> بفرستید.
        </p>
      </DeepDive>
    </>
  )
}

export function RedisFunctionsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis Functions</Ltr> نسل بعدی اسکریپت‌نویسی است که در
        <Ltr> Redis ۷</Ltr> معرفی شد. به‌جای هش‌های پراکنده
        <Ltr> EVALSHA</Ltr>، یک کتابخانه نام‌دار بارگذاری می‌کنید که در
        ری‌استارت هم ماندگار می‌ماند.
      </p>

      <h2>بارگذاری و فراخوانی</h2>
      <CodeBlock
        language="bash"
        code={`# فایل library.lua با تابعی به نام add
FUNCTION LOAD "#!lua name=mylib
redis.register_function('add', function(keys, args)
  return redis.call('INCRBY', keys[1], args[1])
end)"

FCALL add 1 counter 5
FUNCTION LIST`}
      />

      <h2>مزیت‌ها نسبت به EVAL</h2>
      <ul>
        <li>کتابخانه در ری‌استارت باقی می‌ماند و بین کلاینت‌ها مشترک است.</li>
        <li>نام‌دار و نسخه‌دار است؛ می‌توانید نسخه جدید را جایگزین کنید.</li>
        <li>در Cluster و replication رفتار یکنواخت‌تری دارد.</li>
      </ul>

      <Callout variant="info" title="کدام را انتخاب کنیم؟">
        <p>
          برای اسکریپت‌های کوچک و موردی، <Ltr>EVAL</Ltr> کافی است. اگر منطق
          سمت سرور بخشی از خود برنامه شده و باید پایدار و نسخه‌دار بماند،
          <Ltr> Redis Functions</Ltr> انتخاب بهتری است.
        </p>
      </Callout>
    </>
  )
}

export function RedisDistributedLockContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        چند نمونه از برنامه روی سرورهای مختلف ممکن است هم‌زمان یک کار مشترک را
        شروع کنند. قفل توزیع‌شده تضمین می‌کند فقط یکی اجرا شود.
        <Ltr> Redis</Ltr> ابزار ساده‌ای در اختیار می‌گذارد، اما جزئیات مهمی
        دارد.
      </p>

      <h2>گرفتن قفل با SET NX EX</h2>
      <CodeBlock
        language="bash"
        code={`# یک شناسه یکتا برای مالک قفل
SET lock:job "token-abc" NX EX 30
# OK یعنی گرفتیم، nil یعنی کسی دیگر دارد`}
      />
      <p>
        مقدار باید یک توکن یکتا باشد تا هنگام آزادسازی بفهمیم مالک واقعی هستیم.
        بدون آن، اگر قفل ما منقضی شود و دیگری آن را بگیرد، آزادسازی کورکورانه
        قفل جدید او را می‌شکند.
      </p>

      <h2>آزادسازی اتمی و امن</h2>
      <CodeBlock
        language="lua"
        code={`if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end`}
      />
      <p>
        این اسکریپت فقط وقتی قفل را حذف می‌کند که مقدار با توکن ما یکی باشد.
        اجرای آن با <Ltr>EVAL</Ltr> اتمی است.
      </p>

      <h2>Redlock</h2>
      <p>
        <Ltr>Redlock</Ltr> الگویی است که قفل را روی چند مستر مستقل می‌گیرد و
        فقط وقتی موفق می‌شود که اکثریت را به‌دست آورد. هدف آن تحمل خرابی یک
        مستر است.
      </p>

      <Callout variant="danger" title="Redlock جادو نمی‌کند">
        <p>
          قفل‌های توزیع‌شده با ساعت و مکث فرایند شکننده‌اند. اگر clock drift،
          <Ltr> GC pause</Ltr> یا shut‌down طولانی داشته باشید، ممکن است دو
          فرایند هم‌زمان فکر کنند قفل دارند. برای کارهای با اثر جانبی حساس،
          همیشه یک لایه idempotent هم بگذارید.
        </p>
      </Callout>

      <Callout variant="warning" title="TTL را جدی بگیرید">
        <p>
          قفل باید همیشه انقضا داشته باشد تا crash نگه‌دارنده، قفل را ابدی نکند.
          در عوض اگر کار بیشتر از TTL طول بکشد، قفل می‌پرد؛ کار طولانی را با
          تمدید دوره‌ای (watchdog) مدیریت کنید.
        </p>
      </Callout>
    </>
  )
}
