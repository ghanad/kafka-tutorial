import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

export function RedisMemoryStructureContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای کنترل <Ltr>Redis</Ltr> باید بدانید حافظه کجا خرج می‌شود.
        <Ltr> INFO memory</Ltr> تصویری از مصرف فعلی می‌دهد و تفاوت میان داده،
        سربار و حافظه فرایند را روشن می‌کند.
      </p>

      <h2>فیلدهای کلیدی INFO memory</h2>
      <CodeBlock
        language="bash"
        code={`INFO memory
used_memory:104857600
used_memory_rss:134217728
used_memory_peak:125829120
used_memory_dataset:99614720
mem_fragmentation_ratio:1.28
maxmemory:536870912
maxmemory_policy:allkeys-lru`}
      />

      <table>
        <thead>
          <tr>
            <th>فیلد</th>
            <th>معنا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>used_memory</Ltr></td>
            <td>حافظه‌ای که Redis خودش تخصیص داده</td>
          </tr>
          <tr>
            <td><Ltr>used_memory_rss</Ltr></td>
            <td>حافظه واقعی که سیستم‌عامل به فرایند داده</td>
          </tr>
          <tr>
            <td><Ltr>used_memory_dataset</Ltr></td>
            <td>حافظه واقعی داده، بدون سربار مدیریت</td>
          </tr>
          <tr>
            <td><Ltr>mem_fragmentation_ratio</Ltr></td>
            <td>نسبت RSS به used_memory</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="info" title="سربار همیشه هست">
        <p>
          مصرف واقعی از مجموع حجم مقدارها بیشتر است، چون جدول کلیدها،
          شمارنده‌ها، بافرها و تکه‌تکه شدن هم حافظه می‌خورند. در ظرفیت‌سنجی،
          ۲۵٪ تا ۵۰٪ سربار را در نظر بگیرید.
        </p>
      </Callout>

      <Callout variant="warning" title="RSS را با used_memory اشتباه نگیرید">
        <p>
          اگر <Ltr>rss</Ltr> خیلی بزرگ‌تر از <Ltr>used_memory</Ltr> باشد،
          احتمالاً تکه‌تکه شدن بالاست. اگر کوچک‌تر باشد، بخشی از حافظه روی
          swap رفته و latency به‌شدت بالا می‌رود.
        </p>
      </Callout>
    </>
  )
}

export function RedisMaxmemoryEvictionContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>maxmemory</Ltr> سقف مصرف است. وقتی به سقف رسیدید، سیاست eviction
        تعیین می‌کند Redis چه کند: خطا بدهد یا کلیدها را حذف کند.
      </p>

      <h2>تنظیم سقف و سیاست</h2>
      <CodeBlock
        language="bash"
        code={`CONFIG SET maxmemory 1gb
CONFIG SET maxmemory-policy allkeys-lru
CONFIG REWRITE`}
      />

      <h2>سیاست‌های رایج</h2>
      <table>
        <thead>
          <tr>
            <th>سیاست</th>
            <th>حذف از کجا</th>
            <th>مناسب برای</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>noeviction</Ltr></td>
            <td>هیچ‌کجا؛ خطای نوشتن</td>
            <td>وقتی داده نباید گم شود</td>
          </tr>
          <tr>
            <td><Ltr>allkeys-lru</Ltr></td>
            <td>کم‌استفاده‌ترین کلیدها</td>
            <td>کش عمومی</td>
          </tr>
          <tr>
            <td><Ltr>volatile-lru</Ltr></td>
            <td>کم‌استفاده‌ترین کلیدهای دارای TTL</td>
            <td>کش + داده پایدار در یک نود</td>
          </tr>
          <tr>
            <td><Ltr>allkeys-lfu</Ltr></td>
            <td>کم‌تکرارترین کلیدها</td>
            <td>کش با الگوی دسترسی نامتوازن</td>
          </tr>
          <tr>
            <td><Ltr>volatile-ttl</Ltr></td>
            <td>کلیدهای نزدیک به انقضا</td>
            <td>وقتی <Ltr>TTL</Ltr> اولویت دارد</td>
          </tr>
        </tbody>
      </table>

      <h2>LRU در برابر LFU</h2>
      <p>
        <Ltr>LRU</Ltr> بر اساس «آخرین استفاده» حذف می‌کند و برای کش عمومی
        کافی است. <Ltr>LFU</Ltr> «تعداد استفاده» را می‌شمارد و کلیدهای داغ
        را بهتر حفظ می‌کند. <Ltr>LFU</Ltr> به حافظه بیشتری برای شمارنده‌ها
        نیاز دارد.
      </p>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          گذاشتن <Ltr>maxmemory</Ltr> و
          <Ltr> maxmemory-policy noeviction</Ltr> روی یک نود کش. با پر شدن
          حافظه، همه نوشتن‌ها خطا می‌دهند و برنامه ظاهراً درست اما بی‌صدا از
          کار می‌افتد.
        </p>
      </Callout>

      <Callout variant="info" title="نکته خواص کلید">
        <p>
          سیاست‌های <Ltr>volatile-*</Ltr> فقط کلیدهای دارای <Ltr>TTL</Ltr> را
          حذف می‌کنند. اگر کلیدها انقضا نداشته باشند، عملاً هیچ حذفی رخ نمی‌دهد.
        </p>
      </Callout>
    </>
  )
}

export function RedisFragmentationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تکه‌تکه شدن یعنی تخصیص‌دهنده حافظه، فضا را کارآمد مصرف نمی‌کند و
        <Ltr> RSS</Ltr> از آنچه انتظار دارید بزرگ‌تر می‌شود. این پدیده با
        زندگی روزمره <Ltr>Redis</Ltr> همراه است.
      </p>

      <h2>اندازه‌گیری</h2>
      <CodeBlock
        language="bash"
        code={`INFO memory | grep mem_fragmentation_ratio
mem_fragmentation_ratio:1.28

MEMORY STATS
MEMORY DOCTOR`}
      />
      <p>
        نسبت نزدیک به <Ltr>1</Ltr> سالم است. نسبت بالای <Ltr>1.5</Ltr> یعنی
        حافظه تلف می‌شود؛ نسبت کمتر از <Ltr>1</Ltr> یعنی بخشی از حافظه به
        <Ltr> swap</Ltr> رفته که بدتر است.
      </p>

      <h2>MEMORY DOCTOR</h2>
      <CodeBlock
        language="bash"
        code={`MEMORY DOCTOR
"Peak memory: 1.20G, RSS: 1.28G, fragmentation ratio: 1.28"`}
      />

      <h2>راهکارها</h2>
      <ul>
        <li>ری‌استارت کنترل‌شده در پنجره نگهداری تا حافظه باز تخصیص شود.</li>
        <li>فعال کردن <Ltr>activedefrag</Ltr> برای جابه‌جایی تدریجی.</li>
        <li>تقسیم داده بین چند نود با کلیدسنجی درست.</li>
      </ul>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`activedefrag yes
active-defrag-ignore-bytes 100mb
active-defrag-threshold-lower 10`}
      />

      <Callout variant="warning" title="تکه‌تکه شدن را زود تشخیص دهید">
        <p>
          اگر منتظر بمانید تا <Ltr>RSS</Ltr> سقف حافظه را پر کند، ممکن است با
          eviction یا OOM روبرو شوید. نسبت را در داشبورد مانیتورینگ هشدار
          بگذارید.
        </p>
      </Callout>
    </>
  )
}

export function RedisBigHotKeysContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دو کلید خطرناک داریم: کلید بزرگ، که هر دسترسی رویش کند است، و کلید
        داغ، که ترافیک زیادی به یک شارد می‌آورد. هر دو مقیاس‌پذیری را می‌شکنند.
      </p>

      <h2>Big Key</h2>
      <p>
        کلید بزرگ، عضوی است که حجم یا تعداد اعضای زیادی دارد: یک
        <Ltr> Hash</Ltr> با میلیون فیلد، یا یک <Ltr>List</Ltr> عظیم.
        عملیات <Ltr>O(N)</Ltr> روی آن کل سرور را متوقف می‌کند.
      </p>
      <CodeBlock
        language="bash"
        code={`redis-cli --bigkeys

# بررسی یک کلید خاص
MEMORY USAGE myhash
STRLEN mystring
HLEN myhash
LLEN mylist`}
      />

      <h2>Hot Key</h2>
      <p>
        کلید داغ، کلیدی است که بخش زیادی از ترافیک روی آن متمرکز است؛ مثلاً
        پروفایل یک سلبریتی یا محصول پرفروش. در <Ltr>Cluster</Ltr>، همه
        درخواست‌ها به یک شارد می‌رسد.
      </p>
      <CodeBlock
        language="bash"
        code={`redis-cli --hotkeys        # روی دیتاست LFU
redis-cli INFO commandstats`}
      />

      <h2>راهکارها</h2>
      <ul>
        <li>کلید بزرگ را به چند کلید کوچک‌تر تقسیم کنید.</li>
        <li>برای کلید داغ، کش محلی یا شارد چندنسخه‌ای بسازید.</li>
        <li>به‌جای <Ltr>SMEMBERS</Ltr> و <Ltr>HGETALL</Ltr> از دستورهای اسکن استفاده کنید.</li>
        <li>حذف با <Ltr>UNLINK</Ltr> تا سرور مسدود نشود.</li>
      </ul>

      <Callout variant="danger" title="اشتباه رایج">
        <p>
          یک <Ltr>Hash</Ltr> یا <Ltr>Set</Ltr> مرکزی برای همه موجودیت‌ها. این
          ساختار دیر یا زود به کلید بزرگ تبدیل می‌شود و همه مسیرهای نوشتن را
          کند می‌کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisEncodingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Redis</Ltr> برای هر نوع داده چند encoding داخلی دارد. تا وقتی
        ساختار کوچک است، نسخه فشرده‌تری استفاده می‌کند و از یک آستانه که رد
        شود، به encoding سنگین‌تر و انعطاف‌پذیرتر سوئیچ می‌کند.
      </p>

      <h2>چند encoding مهم</h2>
      <table>
        <thead>
          <tr>
            <th>نوع</th>
            <th>encoding فشرده</th>
            <th>encoding کامل</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Hash</Ltr></td>
            <td><Ltr>listpack</Ltr></td>
            <td><Ltr>hashtable</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>Set</Ltr></td>
            <td><Ltr>intset</Ltr> یا <Ltr>listpack</Ltr></td>
            <td><Ltr>hashtable</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>Sorted Set</Ltr></td>
            <td><Ltr>listpack</Ltr></td>
            <td><Ltr>skiplist</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>List</Ltr></td>
            <td><Ltr>listpack</Ltr></td>
            <td><Ltr>quicklist</Ltr></td>
          </tr>
        </tbody>
      </table>

      <h2>دیدن encoding جاری</h2>
      <CodeBlock
        language="bash"
        code={`OBJECT ENCODING user:42
listpack

OBJECT ENCODING bigset
hashtable`}
      />

      <h2>آستانه‌های تبدیل</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`hash-max-listpack-entries 128
hash-max-listpack-value 64
set-max-intset-entries 512
zset-max-listpack-entries 128`}
      />

      <Callout variant="tip" title="برای بهینه‌سازی حافظه">
        <p>
          اگر کلیدهایتان کوچک اما زیاد است، بزرگ کردن آستانه‌ها می‌تواند حافظه
          را کم کند، اما عملیات درج را کمی کندتر می‌کند. با
          <Ltr> MEMORY USAGE</Ltr> اثر هر تغییر را بسنجید.
        </p>
      </Callout>

      <Callout variant="warning" title="encoding را فرض نکنید">
        <p>
          عدد <Ltr>intset</Ltr> فقط تا زمانی می‌ماند که همه اعضا عدد صحیح
          باشند. اضافه کردن یک عضو غیرعددی، کل مجموعه را به encoding سنگین‌تر
          تبدیل می‌کند.
        </p>
      </Callout>
    </>
  )
}

export function RedisLazyFreeingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        حذف یک کلید بزرگ چند صد میلی‌ثانیه طول می‌کشد و در این مدت رشته اصلی
        قفل است. <Ltr>Lazy Freeing</Ltr> این کار را به پس‌زمینه منتقل می‌کند و
        <Ltr> UNLINK</Ltr> بلافاصله برمی‌گردد.
      </p>

      <h2>DEL در برابر UNLINK</h2>
      <CodeBlock
        language="bash"
        code={`DEL big:key        # حذف همزمان؛ ممکن است سرور را متوقف کند
UNLINK big:key     # حذف را به پس‌زمینه می‌سپارد، فوراً پاسخ می‌دهد`}
      />

      <h2>تنظیمات lazyfree</h2>
      <CodeBlock
        language="text"
        filename="redis.conf"
        code={`lazyfree-lazy-eviction yes
lazyfree-lazy-expire yes
lazyfree-lazy-server-del yes
lazyfree-lazy-user-del yes
lazyfree-lazy-user-flush yes`}
      />
      <p>
        با این تنظیمات، حذف در eviction، انقضا و دستور مستقیم به پس‌زمینه
        منتقل می‌شود و آزادسازی حافظه به‌تدریج انجام می‌گیرد.
      </p>

      <Callout variant="info" title="قیمت laziness">
        <p>
          آزادسازی پس‌زمینه یعنی حافظه کمی دیرتر آزاد می‌شود. اگر سقف حافظه
          تنگ است، این تأخیر کوچک را در محاسبات ظرفیت‌سنجی لحاظ کنید.
        </p>
      </Callout>

      <Callout variant="tip" title="همیشه برای کلیدهای بزرگ">
        <p>
          اگر کلید بزرگی می‌شناسید، عادت کنید حذفش را با <Ltr>UNLINK</Ltr>
          انجام دهید. همین یک تغییر ساده می‌تواند از یک بازه latency بالا
          جلوگیری کند.
        </p>
      </Callout>
    </>
  )
}
