import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { LinuxMemoryExplainer } from '../../components/simulators/LinuxMemoryExplainer'

const freeDemo = `$ free -h
               total        used        free      shared  buff/cache   available
Mem:            15Gi       3.2Gi       1.1Gi       240Mi        11Gi        12Gi
Swap:          2.0Gi          0B       2.0Gi`

const meminfoDemo = `$ grep -E 'MemTotal|MemFree|MemAvailable|Cached|Buffers|SwapTotal|SwapFree' /proc/meminfo
MemTotal:       16384000 kB
MemFree:         1152000 kB
MemAvailable:   12582912 kB
Buffers:          131072 kB
Cached:         11534336 kB
SwapTotal:       2097152 kB
SwapFree:        2097152 kB`

const mapsDemo = `$ cat /proc/4242/maps | head -n 6
55d4c1a00000-55d4c1a04000 r--p 00000000 08:01 1234567 /usr/sbin/nginx
55d4c1a04000-55d4c1a5b000 r-xp 00004000 08:01 1234567 /usr/sbin/nginx
55d4c1a5b000-55d4c1a5f000 r--p 0005b000 08:01 1234567 /usr/sbin/nginx
55d4c1a5f000-55d4c1a60000 r--p 0005f000 08:01 1234567 /usr/sbin/nginx
55d4c1a60000-55d4c1a61000 rw-p 00060000 08:01 1234567 /usr/sbin/nginx
7f3b2c000000-7f3b2c021000 rw-p 00000000 00:00 0`

const smapsDemo = `$ grep -E '^(Rss|Pss|Shared_Clean|Private_Dirty)' /proc/4242/smaps | head -n 4
Rss:                 512 kB
Pss:                 128 kB
Shared_Clean:        384 kB
Private_Dirty:         0 kB`

const psDemo = `$ ps -o pid,vsz,rss,comm -p 4242
    PID    VSZ   RSS COMMAND
   4242 123456  8192 nginx

$ smem -P nginx
  PID User     Command                         Swap      USS      PSS      RSS
 4242 www-data nginx: worker process             0     4096     6144     8192`

const slabDemo = `$ sudo slabtop -o | head -n 5
 Active / Total Objects (% used)    : 1234567 / 1300000 (95.0%)
 Active / Total Slabs (% used)      : 45678 / 46000 (99.3%)
 Active / Total Caches (% used)     : 128 / 140 (91.4%)
 Active / Total Size (% used)       : 3456.78K / 3600.00K (96.0%)
 Minimum / Average / Maximum Object : 0.01K / 0.50K / 8.00K`

const oomDemo = `$ cat /proc/sys/vm/overcommit_memory
0
$ cat /proc/sys/vm/swappiness
60

$ dmesg | grep -i 'killed process'
[ 4321.123456] Out of memory: Killed process 4242 (nginx) total-vm:123456kB, anon-rss:8192kB, file-rss:0kB`

const toolsDemo = `# خلاصهٔ حافظهٔ سیستم؛ ستون available مهم‌تر از free است
$ free -h

# آمار زندهٔ صفحه‌ها، swap و reclaim
$ vmstat 1

# جزئیات صفحه‌به‌صفحهٔ حافظهٔ هسته
$ cat /proc/meminfo

# نقشهٔ حافظهٔ یک فرایند
$ pmap -x 4242

# سهم دقیق هر فرایند از حافظهٔ مشترک
$ sudo smem -t -k

# کش‌های slab هسته
$ sudo slabtop`

export function LinuxMemoryTypesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        «حافظه» در لینوکس یک چیز واحد نیست. فرایند شما یک فضای آدرس مجازی
        می‌بیند، هسته آن را به قاب‌های فیزیکی RAM نگاشت می‌کند، دادهٔ فایل‌ها در{' '}
        <Ltr>page cache</Ltr> می‌ماند و صفحه‌های کم‌مصرف به <Ltr>swap</Ltr>{' '}
        می‌روند. در این درس انواع حافظه را از دید خود سیستم‌عامل جدا می‌کنیم: چه
        بخش‌هایی <Ltr>anonymous</Ltr> هستند، چه بخش‌هایی <Ltr>file-backed</Ltr>،
        حافظهٔ هسته کجا مصرف می‌شود و چرا <Ltr>free</Ltr> کم به‌معنای کمبود
        حافظه نیست.
      </p>

      <h2>حافظهٔ مجازی و حافظهٔ فیزیکی</h2>
      <p>
        هر فرایند یک <strong>فضای آدرس مجازی</strong> مستقل دارد. برنامه با
        آدرس‌هایی مثل <Ltr>0x7ffd3e2f1000</Ltr> کار می‌کند و اصلاً نمی‌داند این
        آدرس روی کدام قاب فیزیکی RAM می‌افتد. هسته با <Ltr>page table</Ltr> و
        کمک <Ltr>MMU</Ltr> پردازنده، هر صفحهٔ مجازی را به یک قاب فیزیکی نگاشت
        می‌کند. واحد کار، <strong>صفحه</strong> است؛ در <Ltr>x86_64</Ltr>{' '}
        معمولاً <Ltr>4 KiB</Ltr>.
      </p>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>حافظهٔ مجازی</th>
            <th>حافظهٔ فیزیکی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>چیست</td>
            <td>آدرس‌هایی که فرایند می‌بیند</td>
            <td>قاب‌های واقعی روی RAM</td>
          </tr>
          <tr>
            <td>اندازه</td>
            <td>می‌تواند از RAM بزرگ‌تر باشد</td>
            <td>محدود به سخت‌افزار</td>
          </tr>
          <tr>
            <td>جداسازی</td>
            <td>هر فرایند فضای خودش را دارد</td>
            <td>بین همه مشترک است</td>
          </tr>
          <tr>
            <td>نحوهٔ دسترسی</td>
            <td>با <Ltr>page table</Ltr> و <Ltr>MMU</Ltr></td>
            <td>مستقیم با شمارهٔ قاب</td>
          </tr>
          <tr>
            <td>نمونه</td>
            <td><Ltr>0x7ffd3e2f1000</Ltr></td>
            <td><Ltr>PFN 0x1a2b</Ltr></td>
          </tr>
        </tbody>
      </table>
      <Callout variant="info" title="VSZ فضای مجازی است، نه مصرف واقعی RAM">
        <p>
          وقتی <Ltr>ps</Ltr> عدد <Ltr>VSZ</Ltr> بزرگ نشان می‌دهد، یعنی فرایند
          فضای آدرس زیادی رزرو کرده است؛ نه اینکه همان مقدار RAM اشغال شده باشد.
          مصرف واقعی را با <Ltr>RSS</Ltr> و <Ltr>PSS</Ltr> می‌سنجیم که در ادامه
          می‌بینیم.
        </p>
      </Callout>

      <h2>نقشهٔ حافظهٔ یک فرایند</h2>
      <p>
        فضای آدرس هر فرایند از ناحیه‌های مشخصی ساخته می‌شود. این ناحیه‌ها را
        می‌توانید در <Ltr>/proc/&lt;pid&gt;/maps</Ltr> ببینید:
      </p>
      <CodeBlock code={mapsDemo} language="bash" filename="terminal" />
      <p>
        ستون چهارم مجوزهاست: <Ltr>r-xp</Ltr> یعنی خواندن و اجرا،{' '}
        <Ltr>private</Ltr>؛ <Ltr>rw-p</Ltr> یعنی خواندن و نوشتن،{' '}
        <Ltr>private</Ltr>. ستون آخر نشان می‌دهد ناحیه به کدام فایل تعلق دارد؛
        اگر <Ltr>00:00 0</Ltr> باشد، ناحیه <Ltr>anonymous</Ltr> است.
      </p>
      <ul>
        <li>
          <strong><Ltr>text</Ltr>:</strong> کد ماشین؛ <Ltr>read-only</Ltr> و{' '}
          <Ltr>file-backed</Ltr>.
        </li>
        <li>
          <strong><Ltr>rodata</Ltr>:</strong> ثابت‌ها و رشته‌ها؛{' '}
          <Ltr>read-only</Ltr>.
        </li>
        <li>
          <strong><Ltr>data</Ltr>:</strong> متغیرهای سراسریِ مقدارگرفته؛{' '}
          <Ltr>private</Ltr> و <Ltr>copy-on-write</Ltr>.
        </li>
        <li>
          <strong><Ltr>bss</Ltr>:</strong> متغیرهای سراسریِ صفر؛{' '}
          <Ltr>anonymous</Ltr>.
        </li>
        <li>
          <strong><Ltr>heap</Ltr>:</strong> حافظهٔ پویای <Ltr>malloc</Ltr>؛{' '}
          <Ltr>anonymous</Ltr> و <Ltr>private</Ltr>.
        </li>
        <li>
          <strong><Ltr>mmap</Ltr>:</strong> کتابخانه‌ها و فایل‌های نگاشت‌شده؛
          معمولاً <Ltr>file-backed</Ltr> و <Ltr>shared</Ltr>.
        </li>
        <li>
          <strong><Ltr>stack</Ltr>:</strong> متغیرهای محلی و فریم‌های تابع؛{' '}
          <Ltr>anonymous</Ltr> و <Ltr>private</Ltr>.
        </li>
      </ul>
      <p>
        نمودار تعاملی زیر همین نقشه را گام‌به‌گام باز می‌کند و نشان می‌دهد هر
        ناحیه از <Ltr>page cache</Ltr> می‌آید یا از قاب‌های{' '}
        <Ltr>anonymous</Ltr>، و در نهایت چطور به <Ltr>swap</Ltr> می‌رسد.
      </p>
      <LinuxMemoryExplainer />

      <h2>انواع حافظه: anonymous و file-backed</h2>
      <p>
        مهم‌ترین دسته‌بندی حافظه از دید لینوکس دو محور دارد: منبع داده و نحوهٔ
        اشتراک. <strong><Ltr>anonymous</Ltr></strong> حافظه‌ای است که پشتش فایلی
        نیست؛ مثل <Ltr>heap</Ltr> و <Ltr>stack</Ltr>.{' '}
        <strong><Ltr>file-backed</Ltr></strong> حافظه‌ای است که محتوایش از یک فایل
        یا کتابخانه می‌آید و در <Ltr>page cache</Ltr> نگه داشته می‌شود.
      </p>
      <table>
        <thead>
          <tr>
            <th></th>
            <th><Ltr>private</Ltr></th>
            <th><Ltr>shared</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>file-backed</Ltr></td>
            <td>کد و <Ltr>data</Ltr> برنامه (با <Ltr>COW</Ltr>)</td>
            <td><Ltr>mmap</Ltr> کتابخانه‌ها و فایل مشترک</td>
          </tr>
          <tr>
            <td><Ltr>anonymous</Ltr></td>
            <td><Ltr>heap</Ltr>، <Ltr>stack</Ltr>، <Ltr>bss</Ltr></td>
            <td>حافظهٔ مشترک (<Ltr>shm</Ltr>، <Ltr>tmpfs</Ltr>)</td>
          </tr>
        </tbody>
      </table>
      <p>
        <Ltr>private</Ltr> یعنی تغییرها خصوصی‌اند؛ اگر صفحه با فرایند دیگری
        مشترک باشد، هسته هنگام نوشتن با <Ltr>copy-on-write</Ltr> یک کپی می‌سازد.{' '}
        <Ltr>shared</Ltr> یعنی تغییرها برای همهٔ نگاشت‌کننده‌ها دیده می‌شود.
        برای دیدن تفکیک دقیق یک ناحیه، <Ltr>smaps</Ltr> را بخوانید:
      </p>
      <CodeBlock code={smapsDemo} language="bash" filename="terminal" />
      <p>
        <Ltr>Rss</Ltr> کل صفحه‌های مقیم آن ناحیه است، اما <Ltr>Pss</Ltr> سهم
        عادلانهٔ فرایند از صفحه‌های مشترک را حساب می‌کند. اگر یک کتابخانه بین ۴
        فرایند مشترک باشد، هر کدام یک‌چهارم آن را در <Ltr>PSS</Ltr> می‌بینند.
      </p>

      <h2>page cache و buffers</h2>
      <p>
        وقتی فایلی را می‌خوانید، هسته محتوای آن را در <Ltr>page cache</Ltr> نگه
        می‌دارد تا خواندن بعدی به دیسک نرود. این حافظه مال هیچ فرایندی نیست؛
        بخشی از حافظهٔ هسته است و در صورت نیاز آزاد می‌شود. به همین دلیل{' '}
        <Ltr>free</Ltr> می‌تواند عدد کوچکی نشان دهد در حالی که سیستم کمبود
        حافظه ندارد:
      </p>
      <CodeBlock code={freeDemo} language="bash" filename="terminal" />
      <p>
        در این خروجی، <Ltr>free</Ltr> حدود <Ltr>1.1Gi</Ltr> است اما{' '}
        <Ltr>buff/cache</Ltr> حدود <Ltr>11Gi</Ltr> و <Ltr>available</Ltr>{' '}
        حدود <Ltr>12Gi</Ltr>. ستون <Ltr>available</Ltr> برآورد حافظه‌ای است که
        بدون رفتن به swap می‌تواند به برنامه‌های جدید داده شود؛ عدد درست برای
        قضاوت همین است.
      </p>
      <p>
        همین تفکیک را مستقیم از <Ltr>/proc/meminfo</Ltr> هم می‌بینید؛{' '}
        <Ltr>Cached</Ltr> همان <Ltr>page cache</Ltr> و <Ltr>Buffers</Ltr>{' '}
        دادهٔ فرادادهٔ بلوک‌هاست:
      </p>
      <CodeBlock code={meminfoDemo} language="bash" filename="terminal" />
      <Callout variant="tip" title="page cache را دستی خالی نکنید">
        <p>
          نوشتن در <Ltr>/proc/sys/vm/drop_caches</Ltr> فقط برای آزمایش و
          عیب‌یابی است. در سیستم واقعی، خالی کردن <Ltr>page cache</Ltr> کارایی
          را پایین می‌آورد چون داده دوباره باید از دیسک خوانده شود. هسته خودش
          صفحه‌های تمیز و بی‌استفاده را در فشار حافظه آزاد می‌کند.
        </p>
      </Callout>

      <h2>swap</h2>
      <p>
        <Ltr>swap</Ltr> فضایی روی دیسک است که هسته صفحه‌های{' '}
        <Ltr>anonymous</Ltr> کم‌استفاده را به آن منتقل می‌کند. این کار RAM را
        آزاد می‌کند، اما دسترسی بعدی به آن صفحه یک <Ltr>page fault</Ltr> می‌زند
        و باید از دیسک برگردد؛ پس swap از RAM بسیار کندتر است. صفحه‌های{' '}
        <Ltr>file-backed</Ltr> معمولاً به swap نمی‌روند، چون همیشه می‌توان
        نسخهٔ تمیزشان را از فایل دوباره خواند.
      </p>
      <p>
        با <Ltr>vm.swappiness</Ltr> می‌توانید تعیین کنید هسته چقدر تمایل دارد
        صفحه‌های <Ltr>anonymous</Ltr> را به swap بفرستد. مقدار پیش‌فرض معمولاً{' '}
        <Ltr>60</Ltr> است. روی سرورهایی که تأخیر مهم است، مقدار کمتر باعث می‌شود
        هسته دیرتر سراغ swap برود.
      </p>
      <Callout variant="warning" title="swap خالی به‌معنای سلامت نیست">
        <p>
          اگر <Ltr>SwapUsed</Ltr> بالا رفت و <Ltr>si/so</Ltr> در{' '}
          <Ltr>vmstat</Ltr> مدام غیرصفر شد، یعنی سیستم واقعاً تحت فشار حافظه
          است. صرفِ وجود swap مشکل نیست؛ رفت‌وبرگشت مداوم به آن مشکل است.
        </p>
      </Callout>

      <h2>حافظهٔ هسته</h2>
      <p>
        تا اینجا بیشتر از دید فرایند نگاه کردیم. خود هسته هم حافظه مصرف می‌کند و
        این مصرف در <Ltr>RSS</Ltr> هیچ فرایندی دیده نمی‌شود. بخشی از آن برای
        ساختارهای داخلی است:
      </p>
      <table>
        <thead>
          <tr>
            <th>نوع</th>
            <th>کاربرد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>kmalloc</Ltr></td>
            <td>تخصیص کوچک و پیوستهٔ فیزیکی</td>
          </tr>
          <tr>
            <td><Ltr>vmalloc</Ltr></td>
            <td>تخصیص پیوستهٔ مجازی، پراکندهٔ فیزیکی</td>
          </tr>
          <tr>
            <td><Ltr>slab / slub</Ltr></td>
            <td>کش اشیای پرتکرار مثل <Ltr>dentry</Ltr> و <Ltr>inode</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>page table</Ltr></td>
            <td>نگاشت آدرس مجازی به فیزیکی</td>
          </tr>
          <tr>
            <td><Ltr>kernel stack</Ltr></td>
            <td>پشتهٔ هر thread هنگام اجرای کد هسته</td>
          </tr>
        </tbody>
      </table>
      <p>
        کش‌های <Ltr>slab</Ltr> معمولاً بزرگ‌ترین بخش حافظهٔ هسته‌اند. با{' '}
        <Ltr>slabtop</Ltr> می‌بینید کدام کش بیشترین فضا را گرفته است:
      </p>
      <CodeBlock code={slabDemo} language="bash" filename="terminal" />
      <p>
        اگر حافظهٔ هسته به‌طور مداوم رشد کرد و بعد از آزاد شدن بار برنگشت،
        احتمالاً یک کش یا ساختار داخلی نشتی دارد؛ این حالت با مصرف بالای{' '}
        <Ltr>Slab</Ltr> در <Ltr>/proc/meminfo</Ltr> خودش را نشان می‌دهد.
      </p>

      <h2>VSZ، RSS، PSS و USS</h2>
      <p>
        برای سنجش مصرف حافظهٔ یک فرایند چهار عدد رایج وجود دارد که نباید با هم
        اشتباه شوند:
      </p>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>معنا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>VSZ</Ltr></td>
            <td>اندازهٔ کل فضای آدرس مجازی</td>
          </tr>
          <tr>
            <td><Ltr>RSS</Ltr></td>
            <td>صفحه‌های مقیم در RAM، شامل صفحه‌های مشترک</td>
          </tr>
          <tr>
            <td><Ltr>PSS</Ltr></td>
            <td>سهم عادلانه از صفحه‌های مشترک</td>
          </tr>
          <tr>
            <td><Ltr>USS</Ltr></td>
            <td>فقط صفحه‌های خصوصی همان فرایند</td>
          </tr>
        </tbody>
      </table>
      <CodeBlock code={psDemo} language="bash" filename="terminal" />
      <p>
        اگر مصرف چند فرایند را با <Ltr>RSS</Ltr> جمع بزنید، حافظهٔ مشترک چند بار
        شمرده می‌شود و مجموع از RAM واقعی بیشتر درمی‌آید. برای برآورد درست از{' '}
        <Ltr>PSS</Ltr> استفاده کنید.
      </p>

      <h2>ابزارهای مشاهده</h2>
      <p>
        برای بررسی انواع حافظه در عمل، این مجموعه کافی است:
      </p>
      <CodeBlock code={toolsDemo} language="bash" filename="terminal" />
      <ul>
        <li>
          <Ltr>free -h</Ltr>: خلاصهٔ RAM و swap؛ ستون <Ltr>available</Ltr> را
          ببینید.
        </li>
        <li>
          <Ltr>vmstat 1</Ltr>: نرخ <Ltr>si/so</Ltr> برای swap و{' '}
          <Ltr>free/buff/cache</Ltr>.
        </li>
        <li>
          <Ltr>/proc/meminfo</Ltr>: تفکیک دقیق <Ltr>AnonPages</Ltr>،{' '}
          <Ltr>Cached</Ltr>، <Ltr>Slab</Ltr> و <Ltr>SwapCached</Ltr>.
        </li>
        <li>
          <Ltr>pmap -x</Ltr> و <Ltr>/proc/&lt;pid&gt;/smaps</Ltr>: نقشهٔ ناحیه‌ها
          و تفکیک <Ltr>RSS/PSS</Ltr>.
        </li>
        <li>
          <Ltr>smem</Ltr>: سهم واقعی هر فرایند با احتساب حافظهٔ مشترک.
        </li>
        <li>
          <Ltr>slabtop</Ltr>: مصرف کش‌های حافظهٔ هسته.
        </li>
      </ul>

      <h2>overcommit و OOM killer</h2>
      <p>
        لینوکس به‌طور پیش‌فرض اجازه می‌دهد فرایندها بیشتر از RAM موجود حافظه
        رزرو کنند؛ به این رفتار <Ltr>overcommit</Ltr> می‌گویند. چون بیشتر
        برنامه‌ها همهٔ فضایی که رزرو می‌کنند را واقعاً لمس نمی‌کنند، این کار
        معمولاً مفید است. اما اگر حافظه واقعاً تمام شود، هسته با{' '}
        <Ltr>OOM killer</Ltr> یک فرایند را می‌کشد تا سیستم زنده بماند.
      </p>
      <CodeBlock code={oomDemo} language="bash" filename="terminal" />
      <p>
        مقدار <Ltr>overcommit_memory=0</Ltr> یعنی حالت ابتکاری؛{' '}
        <Ltr>1</Ltr> همیشه اجازه می‌دهد و <Ltr>2</Ltr> سخت‌گیرانه است. انتخاب
        فرایند قربانی بر اساس <Ltr>oom_score</Ltr> است که با{' '}
        <Ltr>oom_score_adj</Ltr> قابل تنظیم است.
      </p>
      <Callout variant="danger" title="محدودیت حافظه در کانتینر">
        <p>
          داخل کانتینر، <Ltr>free</Ltr> ممکن است حافظهٔ کل میزبان را نشان دهد،
          نه سقف کانتینر. سقف واقعی در <Ltr>cgroup</Ltr> است؛{' '}
          <Ltr>memory.max</Ltr> و <Ltr>memory.current</Ltr> را بخوانید. رد شدن
          از این سقف هم به <Ltr>OOM kill</Ltr> در همان cgroup منجر می‌شود.
        </p>
      </Callout>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>«free کم است، پس RAM کم داریم»:</strong> بخش بزرگی از RAM در{' '}
          <Ltr>page cache</Ltr> است و قابل آزادسازی؛ <Ltr>available</Ltr> را
          ببینید.
        </li>
        <li>
          <strong>«VSZ بزرگ یعنی مصرف زیاد»:</strong> <Ltr>VSZ</Ltr> فضای مجازی
          است؛ مصرف واقعی را با <Ltr>RSS</Ltr> و <Ltr>PSS</Ltr> بسنجید.
        </li>
        <li>
          <strong>«جمع RSS فرایندها = مصرف کل»:</strong> صفحه‌های مشترک چند بار
          شمرده می‌شوند؛ برای برآورد از <Ltr>PSS</Ltr> استفاده کنید.
        </li>
        <li>
          <strong>«swap بد است»:</strong> swap بخشی از طراحی است؛ مشکل،
          رفت‌وبرگشت مداوم به آن زیر فشار است.
        </li>
        <li>
          <strong>«حافظهٔ هسته را در top می‌بینم»:</strong> مصرف{' '}
          <Ltr>slab</Ltr> و <Ltr>page table</Ltr> در <Ltr>RSS</Ltr> فرایندها
          نیست؛ <Ltr>/proc/meminfo</Ltr> و <Ltr>slabtop</Ltr> لازم است.
        </li>
        <li>
          <strong>«drop_caches راه‌حل کمبود حافظه است»:</strong> فقط کارایی را
          پایین می‌آورد؛ reclaim خودکار هسته کار درست را انجام می‌دهد.
        </li>
      </ul>

      <DeepDive title="جزئیات page table، reclaim و حافظهٔ cgroup">
        <DeepDiveSection title="سطوح page table و TLB">
          <p>
            در <Ltr>x86_64</Ltr> به‌طور معمول چهار سطح <Ltr>page table</Ltr>{' '}
            وجود دارد و در پردازنده‌های جدیدتر حالت پنج‌سطحی هم پشتیبانی می‌شود.
            هر دسترسی ابتدا در <Ltr>TLB</Ltr> جست‌وجو می‌شود؛ اگر نگاشت آن‌جا
            باشد، پیاده‌روی جدول لازم نیست. هر <Ltr>context switch</Ltr> یا
            تغییر نگاشت، بخشی از <Ltr>TLB</Ltr> را بی‌اعتبار می‌کند و همین
            دلیل یکی از هزینه‌های پنهان مدیریت حافظه است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Huge Pages و THP">
          <p>
            استفاده از صفحه‌های بزرگ‌تر، مثلاً <Ltr>2 MiB</Ltr> به‌جای{' '}
            <Ltr>4 KiB</Ltr>، تعداد ورودی‌های <Ltr>TLB</Ltr> و هزینهٔ
            پیاده‌روی جدول را کم می‌کند. <Ltr>Transparent Huge Pages</Ltr> این
            کار را خودکار انجام می‌دهد، اما برای برخی بارها می‌تواند تأخیر
            reclaim را بیشتر کند. <Ltr>HugePages</Ltr> صریح برای پایگاه‌داده‌ها
            و برنامه‌های حساس به تأخیر رایج‌تر است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="reclaim، kswapd و dirty pages">
          <p>
            وقتی حافظه کم می‌شود، <Ltr>kswapd</Ltr> صفحه‌های تمیز{' '}
            <Ltr>file-backed</Ltr> را آزاد می‌کند و صفحه‌های{' '}
            <Ltr>anonymous</Ltr> را به swap می‌فرستد. صفحه‌های{' '}
            <Ltr>dirty</Ltr> اول باید روی دیسک نوشته شوند؛ به همین دلیل{' '}
            <Ltr>dirty_ratio</Ltr> و <Ltr>dirty_background_ratio</Ltr> روی
            تأخیر نوشتن و فشار حافظه اثر می‌گذارند. اگر reclaim نتواند به‌موقع
            پیش برود، فرایندها مستقیم وارد مسیر <Ltr>direct reclaim</Ltr>{' '}
            می‌شوند و تأخیر محسوسی حس می‌کنند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="حافظهٔ cgroup و OOM کانتینر">
          <p>
            در <Ltr>cgroup v2</Ltr>، فایل‌های <Ltr>memory.max</Ltr>،{' '}
            <Ltr>memory.high</Ltr> و <Ltr>memory.current</Ltr> سقف و مصرف را
            تعیین می‌کنند. <Ltr>memory.high</Ltr> فشار را نرم‌تر اعمال می‌کند و
            <Ltr>memory.max</Ltr> سقف سخت است. <Ltr>memory.events</Ltr> شمارندهٔ{' '}
            <Ltr>oom</Ltr> و <Ltr>oom_kill</Ltr> را نشان می‌دهد؛ برای عیب‌یابی
            کانتینری که کشته می‌شود، این فایل از <Ltr>free</Ltr> میزبان
            دقیق‌تر است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="zswap و zram">
          <p>
            <Ltr>zswap</Ltr> صفحه‌های <Ltr>anonymous</Ltr> را قبل از نوشتن در
            swap فشرده می‌کند و اگر فشرده‌سازی سود داشت، در RAM نگه می‌دارد.{' '}
            <Ltr>zram</Ltr> یک دستگاه بلوکی فشرده در RAM می‌سازد و به‌عنوان swap
            استفاده می‌شود. هر دو تأخیر swap را کم می‌کنند، اما CPU بیشتری
            مصرف می‌کنند؛ انتخاب بین آن‌ها به بار کاری بستگی دارد.
          </p>
        </DeepDiveSection>
      </DeepDive>
    </>
  )
}
