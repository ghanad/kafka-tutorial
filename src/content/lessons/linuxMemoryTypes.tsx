import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'
import { LinuxMemoryExplainer } from '../../components/simulators/LinuxMemoryExplainer'

const addressDemo = `0x7ffd3e2f1000`

const dataSegmentDemo = `int counter = 100;`

const bssSegmentDemo = `int counter;
static int total;`

const heapDemo = `int *numbers = malloc(100 * sizeof(int));`

const stackDemo = `void calculate() {
    int result = 100;
}`

const mapsDemo = `$ cat /proc/4242/maps
55d4c1a00000-55d4c1a04000 r--p 00000000 08:01 1234567 /usr/sbin/nginx
55d4c1a04000-55d4c1a5b000 r-xp 00004000 08:01 1234567 /usr/sbin/nginx
7f3b2c000000-7f3b2c021000 rw-p 00000000 00:00 0`

const freeDemo = `$ free -h
               total        used        free      shared  buff/cache   available
Mem:            32Gi        12Gi       2.0Gi       1.0Gi        18Gi        19Gi
Swap:            8Gi          0B        8Gi`

const meminfoDemo = `$ grep -E 'MemTotal|MemFree|MemAvailable|Buffers|Cached|SwapTotal|SwapFree|Slab|AnonPages' /proc/meminfo
MemTotal:       33554432 kB
MemFree:         2097152 kB
MemAvailable:   19922944 kB
Buffers:          262144 kB
Cached:         18874368 kB
AnonPages:       6291456 kB
Slab:             524288 kB
SwapTotal:       8388608 kB
SwapFree:        8388608 kB`

const vmstatDemo = `$ vmstat 1
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 2097152 262144 18874368    0    0    12    34  980 2100  4  2 93  1  0`

const swappinessDemo = `$ cat /proc/sys/vm/swappiness
60`

const slabDemo = `$ sudo slabtop
 Active / Total Objects (% used)    : 1234567 / 1300000 (95.0%)
 Active / Total Slabs (% used)      : 45678 / 46000 (99.3%)
 Active / Total Caches (% used)     : 128 / 140 (91.4%)
 Active / Total Size (% used)       : 3456.78K / 3600.00K (96.0%)
 Minimum / Average / Maximum Object : 0.01K / 0.50K / 8.00K`

const psDemo = `$ ps -o pid,vsz,rss,comm -p 4242
    PID    VSZ   RSS COMMAND
   4242 2097152 8192 nginx`

const overcommitDemo = `$ cat /proc/sys/vm/overcommit_memory
0`

const oomDemo = `$ dmesg | grep -i 'killed process'
[ 4321.123456] Out of memory: Killed process 4242 (nginx) total-vm:2097152kB, anon-rss:8192kB, file-rss:0kB`

const toolsDemo = `# مشاهدهٔ Processها و مصرف منابع
$ top

# نقشهٔ حافظهٔ یک Process
$ pmap -x <PID>

# وضعیت Slab Cacheهای Kernel
$ sudo slabtop

# تحلیل مصرف حافظه با USS و PSS
$ sudo smem -t -k`

const cgroupDemo = `$ cat /sys/fs/cgroup/memory.current
536870912
$ cat /sys/fs/cgroup/memory.max
1073741824
$ cat /sys/fs/cgroup/memory.events
low 0
high 0
max 3
oom 1
oom_kill 1`

const k8sYamlDemo = `resources:
  requests:
    memory: "512Mi"
  limits:
    memory: "1Gi"`

const k8sStatusDemo = `OOMKilled`

const k8sCommandsDemo = `$ kubectl describe pod <POD_NAME> -n <NAMESPACE>
$ kubectl top pods -A`

export function LinuxMemoryTypesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        حافظه (<Ltr>Memory</Ltr>) یکی از مهم‌ترین منابع سخت‌افزاری هر سیستم است.
        هر برنامه‌ای که در <Ltr>Linux</Ltr> اجرا می‌شود، برای نگهداری کد،
        اطلاعات و داده‌های موردنیاز خود به حافظه نیاز دارد. در این درس می‌بینیم
        هستهٔ لینوکس این منبع مشترک را چطور بین فرایندها، فایل‌ها و ساختارهای
        داخلی خودش تقسیم می‌کند.
      </p>

      <h2>۱. مقدمه: سیستم‌عامل چگونه حافظه را مدیریت می‌کند؟</h2>
      <p>
        وقتی چندین برنامه به‌صورت هم‌زمان روی یک سیستم اجرا می‌شوند، چه کسی
        تصمیم می‌گیرد هر برنامه چقدر حافظه دریافت کند؟ این حافظه در کجای{' '}
        <Ltr>RAM</Ltr> قرار بگیرد؟ و وقتی حافظهٔ سیستم رو به اتمام است، چه
        اتفاقی می‌افتد؟ پاسخ این سؤال‌ها در <Ltr>Linux Kernel</Ltr> است.
      </p>
      <p>
        <Ltr>Kernel</Ltr> مسئول مدیریت حافظهٔ سیستم است و وظایف متعددی در این
        زمینه بر عهده دارد:
      </p>
      <ul>
        <li>تخصیص حافظه به <Ltr>Process</Ltr>ها</li>
        <li>مدیریت فضای آدرس مجازی هر <Ltr>Process</Ltr></li>
        <li>نگاشت آدرس‌های مجازی به حافظهٔ فیزیکی</li>
        <li>مدیریت حافظهٔ مشترک بین <Ltr>Process</Ltr>ها</li>
        <li>نگهداری اطلاعات فایل‌ها در حافظه برای افزایش سرعت دسترسی</li>
        <li>مدیریت حافظهٔ موردنیاز خودش</li>
        <li>آزادسازی حافظه در زمان نیاز</li>
        <li>مدیریت <Ltr>Swap</Ltr> و شرایط کمبود حافظه</li>
      </ul>
      <p>
        برای درک نحوهٔ انجام این وظایف، ابتدا باید با ساختار کلی حافظه در{' '}
        <Ltr>Linux</Ltr> آشنا شویم.
      </p>

      <h2>۲. ساختار کلی حافظه در Linux</h2>
      <p>
        از دید سیستم‌عامل، حافظه فقط فضایی نیست که برنامه‌ها اطلاعات خود را در
        آن ذخیره می‌کنند. <Ltr>Kernel</Ltr> باید حافظه را بین{' '}
        <Ltr>Process</Ltr>ها، فایل‌ها و اجزای داخلی خودش مدیریت کند. برای شروع،
        بهتر است چهار مفهوم اصلی را بشناسیم:
      </p>
      <ol>
        <li>
          <strong><Ltr>Physical Memory</Ltr>:</strong> حافظهٔ فیزیکی سیستم یا
          همان <Ltr>RAM</Ltr>.
        </li>
        <li>
          <strong><Ltr>Virtual Memory</Ltr>:</strong> فضای آدرس مجازی که{' '}
          <Ltr>Process</Ltr>ها از آن استفاده می‌کنند.
        </li>
        <li>
          <strong><Ltr>Process Memory</Ltr>:</strong> حافظه‌ای که برای اجرای
          برنامه‌ها و نگهداری اطلاعات آن‌ها استفاده می‌شود.
        </li>
        <li>
          <strong><Ltr>Kernel Memory</Ltr>:</strong> حافظه‌ای که برای فعالیت‌ها
          و ساختارهای داخلی <Ltr>Kernel</Ltr> مورد استفاده قرار می‌گیرد.
        </li>
      </ol>
      <p>
        علاوه بر این موارد، <Ltr>Linux</Ltr> از بخشی از <Ltr>RAM</Ltr> برای
        نگهداری <Ltr>Cache</Ltr> و اطلاعات فایل‌ها استفاده می‌کند که یکی از
        مهم‌ترین بخش‌های مدیریت حافظه است.
      </p>

      <h3>۲.۱. Physical Memory</h3>
      <p>
        <Ltr>Physical Memory</Ltr> همان حافظهٔ <Ltr>RAM</Ltr> واقعی سیستم است.
        برای مثال، فرض کنید یک سرور دارای ۳۲ گیگابایت <Ltr>RAM</Ltr> است. این
        مقدار حافظهٔ فیزیکی در اختیار <Ltr>Kernel</Ltr> قرار دارد تا آن را بین
        نیازهای مختلف سیستم مدیریت کند.
      </p>
      <p>
        هر <Ltr>Process</Ltr> برای اجرای خود به حافظه نیاز دارد، اما مستقیماً
        تصمیم نمی‌گیرد که اطلاعاتش در کدام قسمت از <Ltr>RAM</Ltr> قرار بگیرد.
        این وظیفه بر عهدهٔ <Ltr>Memory Management</Ltr> در <Ltr>Kernel</Ltr>{' '}
        است.
      </p>

      <h3>۲.۲. Virtual Memory</h3>
      <p>
        در <Ltr>Linux</Ltr> هر <Ltr>Process</Ltr> یک فضای آدرس مجازی مستقل دارد
        که به آن <Ltr>Virtual Address Space</Ltr> گفته می‌شود. برنامه‌ها به‌جای
        کار مستقیم با آدرس‌های فیزیکی <Ltr>RAM</Ltr>، از آدرس‌های مجازی استفاده
        می‌کنند. برای مثال، یک <Ltr>Process</Ltr> ممکن است به آدرسی مانند زیر
        دسترسی داشته باشد:
      </p>
      <CodeBlock code={addressDemo} language="text" filename="address" />
      <p>
        این آدرس، آدرس مجازی است و لزوماً با محل واقعی داده در <Ltr>RAM</Ltr>{' '}
        یکسان نیست. <Ltr>Kernel</Ltr> با استفاده از ساختاری به نام{' '}
        <Ltr>Page Table</Ltr> و کمک سخت‌افزاری <Ltr>MMU</Ltr>، آدرس‌های مجازی را
        به آدرس‌های فیزیکی نگاشت می‌کند. این سازوکار چند مزیت مهم دارد:
      </p>
      <ul>
        <li>هر <Ltr>Process</Ltr> فضای آدرس مستقل خود را دارد.</li>
        <li>
          <Ltr>Process</Ltr>ها نمی‌توانند به‌صورت عادی به حافظهٔ یکدیگر دسترسی
          داشته باشند.
        </li>
        <li>برنامه‌ها نیازی به دانستن محل فیزیکی اطلاعات خود ندارند.</li>
        <li>
          <Ltr>Kernel</Ltr> می‌تواند حافظه را به شکل مؤثرتری مدیریت کند.
        </li>
        <li>امکان استفاده از حافظهٔ مجازی بزرگ‌تر از <Ltr>RAM</Ltr> فیزیکی فراهم می‌شود.</li>
      </ul>
      <Callout variant="info" title="فضای آدرس بزرگ به‌معنای اشغال RAM نیست">
        <p>
          بزرگ بودن فضای آدرس مجازی یک <Ltr>Process</Ltr> به معنی اشغال همان
          مقدار <Ltr>RAM</Ltr> نیست. ممکن است بخشی از این فضا هنوز به حافظهٔ
          فیزیکی متصل نشده باشد.
        </p>
      </Callout>

      <h3>۲.۳. تفاوت Virtual Memory و Physical Memory</h3>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th><Ltr>Virtual Memory</Ltr></th>
            <th><Ltr>Physical Memory</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>مفهوم</td>
            <td>فضای آدرس مجازی</td>
            <td>حافظهٔ واقعی <Ltr>RAM</Ltr></td>
          </tr>
          <tr>
            <td>مالکیت</td>
            <td>فضای مستقل برای هر <Ltr>Process</Ltr></td>
            <td>بین تمام اجزای سیستم مشترک</td>
          </tr>
          <tr>
            <td>اندازه</td>
            <td>می‌تواند بزرگ‌تر از <Ltr>RAM</Ltr> باشد</td>
            <td>محدود به سخت‌افزار</td>
          </tr>
          <tr>
            <td>مدیریت</td>
            <td>توسط <Ltr>Kernel</Ltr> و <Ltr>MMU</Ltr></td>
            <td>توسط <Ltr>Memory Management</Ltr> در <Ltr>Kernel</Ltr></td>
          </tr>
          <tr>
            <td>آدرس</td>
            <td><Ltr>Virtual Address</Ltr></td>
            <td><Ltr>Physical Address</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        برای درک بهتر این موضوع، باید با مفهوم <Ltr>Page</Ltr> آشنا شویم.
      </p>

      <h3>۲.۴. Page و Page Frame</h3>
      <p>
        <Ltr>Kernel</Ltr> حافظه را معمولاً در واحدهایی به نام <Ltr>Page</Ltr>{' '}
        مدیریت می‌کند. <Ltr>Page</Ltr> کوچک‌ترین واحد معمول مدیریت حافظهٔ مجازی
        است. در معماری <Ltr>x86-64</Ltr> اندازهٔ معمول <Ltr>Page</Ltr> برابر با
        ۴ کیلوبایت است؛ البته معماری‌های مختلف و قابلیت <Ltr>Huge Pages</Ltr>{' '}
        می‌توانند اندازه‌های دیگری نیز داشته باشند. دو اصطلاح مهم وجود دارد:
      </p>
      <ul>
        <li>
          <strong><Ltr>Page</Ltr>:</strong> واحدی از فضای آدرس مجازی.
        </li>
        <li>
          <strong><Ltr>Page Frame</Ltr>:</strong> یک واحد متناظر در حافظهٔ
          فیزیکی <Ltr>RAM</Ltr>.
        </li>
      </ul>
      <p>
        وقتی یک <Ltr>Page</Ltr> مجازی به حافظهٔ فیزیکی متصل می‌شود، معمولاً به
        یک <Ltr>Page Frame</Ltr> نگاشت می‌شود. این نگاشت توسط{' '}
        <Ltr>Page Table</Ltr> مدیریت می‌شود. در بخش‌های بعدی با نحوهٔ کار{' '}
        <Ltr>Page Table</Ltr> و <Ltr>Page Fault</Ltr> بیشتر آشنا می‌شویم.
      </p>

      <h2>۳. ساختار حافظه یک Process در Linux</h2>
      <p>
        حالا که تفاوت <Ltr>Virtual Memory</Ltr> و <Ltr>Physical Memory</Ltr> را
        شناختیم، باید ببینیم یک برنامه در زمان اجرا چگونه از فضای حافظه استفاده
        می‌کند. هر <Ltr>Process</Ltr> دارای فضای آدرس مجازی مخصوص به خودش است.
        این فضا از ناحیه‌های مختلفی تشکیل می‌شود که هرکدام کاربرد مشخصی دارند.
        ساختار متداول حافظهٔ یک <Ltr>Process</Ltr> شامل بخش‌های زیر است:
      </p>

      <h3>۳.۱. Text Segment</h3>
      <p>
        این بخش شامل دستورالعمل‌های اجرایی برنامه یا <Ltr>Machine Code</Ltr> است.
        برای مثال، زمانی که یک برنامهٔ کامپایل‌شده را اجرا می‌کنیم، کدهای اجرایی
        آن در این ناحیه قرار می‌گیرند. این بخش معمولاً فقط قابلیت خواندن و اجرا
        دارد و تغییر مستقیم آن مجاز نیست.
      </p>

      <h3>۳.۲. Data Segment</h3>
      <p>
        این بخش شامل متغیرهای سراسری و متغیرهای <Ltr>Static</Ltr> است که مقدار
        اولیه دارند. برای مثال:
      </p>
      <CodeBlock code={dataSegmentDemo} language="c" filename="data.c" />
      <p>
        متغیر <Ltr>counter</Ltr> در <Ltr>Data Segment</Ltr> قرار می‌گیرد.
      </p>

      <h3>۳.۳. BSS Segment</h3>
      <p>
        این بخش شامل متغیرهای سراسری و <Ltr>Static</Ltr> است که مقدار اولیه
        ندارند یا مقدار اولیهٔ آن‌ها صفر است. برای مثال:
      </p>
      <CodeBlock code={bssSegmentDemo} language="c" filename="bss.c" />
      <p>
        این متغیرها در زمان شروع برنامه مقدار صفر خواهند داشت.
      </p>

      <h3>۳.۴. Heap</h3>
      <p>
        <Ltr>Heap</Ltr> بخشی از فضای حافظهٔ <Ltr>Process</Ltr> است که برای
        تخصیص پویای حافظه استفاده می‌شود. برای مثال، زمانی که یک برنامه در زبان{' '}
        <Ltr>C</Ltr> از تابع <Ltr>malloc</Ltr> استفاده می‌کند، می‌تواند از{' '}
        <Ltr>Heap</Ltr> برای تخصیص حافظه استفاده کند:
      </p>
      <CodeBlock code={heapDemo} language="c" filename="heap.c" />
      <p>
        در این مثال، برنامه به‌صورت پویا فضایی برای نگهداری ۱۰۰ عدد صحیح درخواست
        می‌کند. <Ltr>Heap</Ltr> معمولاً توسط <Ltr>Allocator</Ltr>های فضای کاربر
        مدیریت می‌شود و <Ltr>Kernel</Ltr> حافظهٔ موردنیاز آن را در سطح پایین‌تر
        تأمین می‌کند.
      </p>

      <h3>۳.۵. Stack</h3>
      <p>
        <Ltr>Stack</Ltr> برای نگهداری اطلاعات مربوط به اجرای توابع استفاده
        می‌شود. مواردی مانند متغیرهای محلی، آدرس بازگشت از تابع و اطلاعات مربوط
        به فراخوانی توابع در <Ltr>Stack</Ltr> قرار می‌گیرند. برای مثال:
      </p>
      <CodeBlock code={stackDemo} language="c" filename="stack.c" />
      <p>
        متغیر <Ltr>result</Ltr> در این مثال معمولاً روی <Ltr>Stack</Ltr> قرار
        می‌گیرد. هر <Ltr>Thread</Ltr> معمولاً <Ltr>Stack</Ltr> مخصوص به خودش را
        دارد.
      </p>

      <h3>۳.۶. Memory Mapping</h3>
      <p>
        بخشی از فضای آدرس <Ltr>Process</Ltr> نیز از طریق{' '}
        <Ltr>Memory Mapping</Ltr> ایجاد می‌شود. از این قابلیت برای موارد مختلفی
        استفاده می‌شود:
      </p>
      <ul>
        <li>نگاشت کتابخانه‌های <Ltr>Shared</Ltr></li>
        <li>نگاشت فایل‌ها در حافظه</li>
        <li>تخصیص حافظهٔ ناشناس</li>
        <li>ایجاد <Ltr>Shared Memory</Ltr></li>
      </ul>
      <p>
        یکی از روش‌های اصلی انجام این کار در <Ltr>Linux</Ltr> استفاده از تابع{' '}
        <Ltr>mmap</Ltr> است.
      </p>

      <h3>مشاهده نقشه حافظه یک Process</h3>
      <p>
        <Ltr>Linux</Ltr> اطلاعات مربوط به ناحیه‌های حافظهٔ هر{' '}
        <Ltr>Process</Ltr> را در فایل زیر ارائه می‌دهد:
      </p>
      <CodeBlock code="cat /proc/<PID>/maps" language="bash" filename="terminal" />
      <p>
        خروجی این دستور شامل محدودهٔ آدرس، مجوز دسترسی، نوع نگاشت و در صورت وجود
        نام فایل مرتبط با آن است. نمونه:
      </p>
      <CodeBlock code={mapsDemo} language="bash" filename="terminal" />
      <p>
        در ستون مجوزها، <Ltr>r</Ltr> امکان خواندن، <Ltr>w</Ltr> امکان نوشتن،{' '}
        <Ltr>x</Ltr> امکان اجرا، <Ltr>p</Ltr> یعنی <Ltr>Private Mapping</Ltr> و{' '}
        <Ltr>s</Ltr> یعنی <Ltr>Shared Mapping</Ltr> است. وجود{' '}
        <Ltr>00:00 0</Ltr> در ستون‌های مربوط به فایل معمولاً نشان‌دهندهٔ یک{' '}
        <Ltr>Mapping</Ltr> بدون فایل پشتیبان مشخص است. برای بررسی دقیق‌تر
        اطلاعات هر ناحیه می‌توان از فایل <Ltr>/proc/&lt;PID&gt;/smaps</Ltr>{' '}
        استفاده کرد.
      </p>
      <p>
        نمودار تعاملی زیر همین نقشه را گام‌به‌گام باز می‌کند و نشان می‌دهد هر
        ناحیه از <Ltr>Page Cache</Ltr> می‌آید یا از قاب‌های{' '}
        <Ltr>Anonymous</Ltr>، و در نهایت چطور به <Ltr>Swap</Ltr> می‌رسد.
      </p>
      <LinuxMemoryExplainer />

      <h2>۴. انواع حافظه از دید Linux</h2>
      <p>
        یکی از مهم‌ترین دسته‌بندی‌ها در مدیریت حافظهٔ <Ltr>Linux</Ltr>، تفاوت بین{' '}
        <Ltr>Anonymous Memory</Ltr> و <Ltr>File-backed Memory</Ltr> است. برای
        درک این موضوع باید بدانیم صفحات حافظه از نظر منبع اطلاعات و نحوهٔ
        نگهداری چگونه مدیریت می‌شوند.
      </p>

      <h3>۴.۱. Anonymous Memory</h3>
      <p>
        <Ltr>Anonymous Memory</Ltr> به صفحاتی گفته می‌شود که پشتوانهٔ مستقیم یک
        فایل معمولی روی فایل‌سیستم ندارند. این حافظه معمولاً برای نگهداری
        داده‌های تولیدشده در زمان اجرای برنامه استفاده می‌شود. نمونه‌های رایج:
      </p>
      <ul>
        <li><Ltr>Heap</Ltr></li>
        <li><Ltr>Stack</Ltr></li>
        <li><Ltr>BSS</Ltr></li>
        <li><Ltr>Anonymous Memory Mapping</Ltr></li>
      </ul>
      <p>
        برای مثال، زمانی که یک برنامه با استفاده از <Ltr>malloc</Ltr> حافظه
        درخواست می‌کند، حافظهٔ موردنیاز آن معمولاً از نوع <Ltr>Anonymous</Ltr>{' '}
        است. ویژگی مهم این حافظه این است که <Ltr>Kernel</Ltr> نمی‌تواند برای
        بازیابی اطلاعات آن صرفاً دوباره به یک فایل اصلی روی دیسک مراجعه کند. به
        همین دلیل، در صورت نیاز به آزادسازی <Ltr>RAM</Ltr>، صفحات{' '}
        <Ltr>Anonymous</Ltr> ممکن است به <Ltr>Swap</Ltr> منتقل شوند.
      </p>

      <h3>۴.۲. File-backed Memory</h3>
      <p>
        <Ltr>File-backed Memory</Ltr> به صفحاتی گفته می‌شود که محتوای آن‌ها از
        یک فایل تأمین می‌شود. برای مثال:
      </p>
      <ul>
        <li>فایل اجرایی برنامه</li>
        <li><Ltr>Shared Library</Ltr>ها</li>
        <li>فایل‌هایی که با <Ltr>mmap</Ltr> نگاشت شده‌اند</li>
      </ul>
      <p>
        فرض کنید یک برنامه از کتابخانه‌ای مانند <Ltr>libc</Ltr> استفاده می‌کند.
        بخش‌های موردنیاز این کتابخانه می‌توانند در فضای آدرس{' '}
        <Ltr>Process</Ltr> نگاشت شوند و صفحات آن‌ها از فایل مربوطه تأمین شوند.
        یکی از مزایای این نوع حافظه آن است که صفحات تمیز (<Ltr>Clean Pages</Ltr>)
        را می‌توان در صورت نیاز از <Ltr>RAM</Ltr> حذف کرد و در آینده دوباره از
        فایل اصلی خواند.
      </p>

      <h3>۴.۳. تفاوت Anonymous و File-backed</h3>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th><Ltr>Anonymous Memory</Ltr></th>
            <th><Ltr>File-backed Memory</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>منبع اطلاعات</td>
            <td>داده‌های ایجادشده توسط برنامه یا سیستم</td>
            <td>فایل روی فایل‌سیستم</td>
          </tr>
          <tr>
            <td>نمونه</td>
            <td><Ltr>Heap</Ltr> و <Ltr>Stack</Ltr></td>
            <td><Ltr>Executable</Ltr> و <Ltr>Shared Library</Ltr></td>
          </tr>
          <tr>
            <td>ارتباط با فایل</td>
            <td>بدون فایل پشتیبان مستقیم</td>
            <td>دارای فایل پشتیبان</td>
          </tr>
          <tr>
            <td>امکان بازخوانی از فایل</td>
            <td>ندارد</td>
            <td>برای صفحات تمیز امکان‌پذیر است</td>
          </tr>
          <tr>
            <td>ارتباط با <Ltr>Swap</Ltr></td>
            <td>ممکن است به <Ltr>Swap</Ltr> منتقل شود</td>
            <td>
              صفحات تمیز معمولاً با حذف و بازخوانی از فایل مدیریت می‌شوند
            </td>
          </tr>
        </tbody>
      </table>
      <Callout variant="info" title="File-backed همیشه از دیسک خوانده نمی‌شود">
        <p>
          همهٔ صفحات <Ltr>File-backed</Ltr> الزاماً همیشه از دیسک خوانده
          نمی‌شوند. این صفحات می‌توانند در <Ltr>RAM</Ltr> و{' '}
          <Ltr>Page Cache</Ltr> نگهداری شوند. همچنین تغییرات خصوصی ایجادشده با{' '}
          <Ltr>Copy-on-Write</Ltr> می‌توانند رفتار متفاوتی نسبت به صفحات تمیز
          فایل داشته باشند.
        </p>
      </Callout>

      <h3>۴.۴. Private و Shared Memory</h3>
      <p>
        علاوه بر دسته‌بندی <Ltr>Anonymous</Ltr> و <Ltr>File-backed</Ltr>، یک
        دسته‌بندی دیگر نیز بر اساس نحوهٔ اشتراک‌گذاری حافظه وجود دارد.
      </p>
      <p>
        <strong><Ltr>Private Mapping</Ltr></strong>
      </p>
      <p>
        در <Ltr>Private Mapping</Ltr> تغییراتی که یک <Ltr>Process</Ltr> روی
        صفحات ایجاد می‌کند، برای سایر <Ltr>Process</Ltr>هایی که همان فایل را
        نگاشت کرده‌اند قابل مشاهده نیست. <Ltr>Linux</Ltr> برای پیاده‌سازی این
        رفتار از مکانیزم <Ltr>Copy-on-Write</Ltr> استفاده می‌کند.
      </p>
      <p>
        <strong><Ltr>Shared Mapping</Ltr></strong>
      </p>
      <p>
        در <Ltr>Shared Mapping</Ltr> چند <Ltr>Process</Ltr> می‌توانند به یک
        ناحیه حافظهٔ مشترک دسترسی داشته باشند و تغییرات آن را مشاهده کنند. این
        قابلیت برای ارتباط بین <Ltr>Process</Ltr>ها کاربرد دارد. برای مثال،{' '}
        <Ltr>Shared Memory</Ltr> می‌تواند از طریق روش‌های زیر ایجاد شود:
      </p>
      <ul>
        <li><Ltr>System V Shared Memory</Ltr></li>
        <li><Ltr>POSIX Shared Memory</Ltr></li>
        <li><Ltr>Shared mmap</Ltr></li>
      </ul>
      <Callout variant="warning" title="دو دسته‌بندی مستقل را قاطی نکنید">
        <p>
          <Ltr>Anonymous</Ltr> و <Ltr>File-backed</Ltr> یک دسته‌بندی بر اساس
          منبع حافظه هستند، در حالی که <Ltr>Private</Ltr> و <Ltr>Shared</Ltr> به
          نحوهٔ اشتراک‌گذاری صفحات اشاره می‌کنند. این دو دسته‌بندی را نباید با
          یکدیگر اشتباه گرفت.
        </p>
      </Callout>

      <h2>۵. Page Cache و نحوه مدیریت فایل‌ها در RAM</h2>
      <p>
        یکی از مهم‌ترین قابلیت‌های <Ltr>Linux</Ltr> برای افزایش کارایی، استفاده
        از <Ltr>Page Cache</Ltr> است. فرض کنید یک فایل بزرگ را از روی دیسک
        می‌خوانیم. دسترسی به دیسک، به‌خصوص در مقایسه با <Ltr>RAM</Ltr>، زمان
        بیشتری نیاز دارد. <Ltr>Linux</Ltr> برای کاهش این هزینه، محتوای فایل‌های
        خوانده‌شده را در حافظهٔ <Ltr>RAM</Ltr> نگهداری می‌کند. به این بخش{' '}
        <Ltr>Page Cache</Ltr> گفته می‌شود. برای مثال:
      </p>
      <CodeBlock code="cat /var/log/syslog" language="bash" filename="terminal" />
      <p>
        زمانی که این فایل خوانده می‌شود، صفحات مربوط به آن می‌توانند در{' '}
        <Ltr>Page Cache</Ltr> قرار بگیرند. اگر برنامهٔ دیگری یا همان برنامه دوباره
        به همان اطلاعات نیاز داشته باشد، <Ltr>Kernel</Ltr> می‌تواند داده را از{' '}
        <Ltr>RAM</Ltr> در اختیار آن قرار دهد و نیازی به خواندن مجدد از دیسک
        نباشد.
      </p>

      <h3>۵.۱. چرا Page Cache اهمیت دارد؟</h3>
      <p><Ltr>Page Cache</Ltr> باعث می‌شود:</p>
      <ul>
        <li>سرعت خواندن فایل‌ها افزایش پیدا کند.</li>
        <li>تعداد عملیات <Ltr>I/O</Ltr> روی دیسک کاهش یابد.</li>
        <li>عملکرد برنامه‌ها بهتر شود.</li>
        <li>دسترسی مکرر به فایل‌ها با هزینهٔ کمتری انجام شود.</li>
      </ul>

      <h3>۵.۲. ارتباط Page Cache و File-backed Memory</h3>
      <p>
        این دو مفهوم بسیار به یکدیگر مرتبط هستند، اما یکسان نیستند.{' '}
        <Ltr>File-backed Memory</Ltr> به نگاشت صفحات مرتبط با یک فایل در فضای
        آدرس مجازی اشاره دارد. <Ltr>Page Cache</Ltr> سازوکاری است که{' '}
        <Ltr>Kernel</Ltr> برای نگهداری محتوای فایل‌ها در <Ltr>RAM</Ltr> استفاده
        می‌کند. در بسیاری از موارد، صفحات <Ltr>File-backed</Ltr> که یک{' '}
        <Ltr>Process</Ltr> به آن‌ها دسترسی دارد، از طریق <Ltr>Page Cache</Ltr>{' '}
        تأمین می‌شوند. همچنین ممکن است یک صفحه از <Ltr>Page Cache</Ltr> توسط چند{' '}
        <Ltr>Process</Ltr> نگاشت شده باشد.
      </p>

      <h3>۵.۳. Dirty Pages</h3>
      <p>
        وقتی اطلاعات موجود در <Ltr>Page Cache</Ltr> تغییر می‌کنند، ممکن است هنوز
        نسخهٔ جدید آن‌ها روی دیسک نوشته نشده باشد. به چنین صفحاتی{' '}
        <Ltr>Dirty Page</Ltr> گفته می‌شود. <Ltr>Kernel</Ltr> این صفحات را در
        زمان مناسب به دیسک منتقل می‌کند. این فرآیند <Ltr>Writeback</Ltr> نام
        دارد. تا زمانی که اطلاعات <Ltr>Dirty</Ltr> روی دیسک نوشته نشده باشند،
        نمی‌توان آن‌ها را مانند صفحات تمیز به‌سادگی حذف کرد.
      </p>

      <h3>۵.۴. Buffer چیست؟</h3>
      <p>
        در <Ltr>Linux</Ltr> اصطلاح <Ltr>Buffer</Ltr> نیز در کنار{' '}
        <Ltr>Cache</Ltr> استفاده می‌شود. در خروجی ابزارهایی مانند{' '}
        <Ltr>free</Ltr>، <Ltr>Buffers</Ltr> عمدتاً به حافظه‌ای اشاره دارد که
        برای نگهداری اطلاعات مرتبط با <Ltr>Block Device</Ltr>ها و فراداده‌های
        مربوط به آن‌ها استفاده می‌شود. در نسخه‌های جدید <Ltr>Linux</Ltr>،{' '}
        <Ltr>Page Cache</Ltr> نقش اصلی را در کش کردن محتوای فایل‌ها دارد و نباید{' '}
        <Ltr>Buffer</Ltr> و <Ltr>Page Cache</Ltr> را دو نوع کاملاً مستقل از
        حافظه تصور کرد.
      </p>

      <h2>۶. Kernel Memory</h2>
      <p>
        تا اینجا بیشتر دربارهٔ حافظه‌ای صحبت کردیم که <Ltr>Process</Ltr>ها برای
        اجرای برنامه‌های خود استفاده می‌کنند. اما خود <Ltr>Linux Kernel</Ltr>{' '}
        نیز برای انجام وظایفش به حافظه نیاز دارد. برای مثال، <Ltr>Kernel</Ltr>{' '}
        باید اطلاعات مربوط به <Ltr>Process</Ltr>ها، فایل‌های باز،{' '}
        <Ltr>Network Socket</Ltr>ها و سایر ساختارهای داخلی را در حافظه نگهداری
        کند. به این بخش <Ltr>Kernel Memory</Ltr> گفته می‌شود. بعضی از مهم‌ترین
        اجزای <Ltr>Kernel Memory</Ltr> عبارت‌اند از:
      </p>

      <h3>۶.۱. Kernel Stack</h3>
      <p>
        هر <Ltr>Thread</Ltr> در زمان اجرای کد <Ltr>Kernel</Ltr> به فضای{' '}
        <Ltr>Stack</Ltr> مخصوص به خودش نیاز دارد. این فضا برای نگهداری اطلاعات
        مربوط به اجرای توابع <Ltr>Kernel</Ltr> استفاده می‌شود.
      </p>

      <h3>۶.۲. Page Tables</h3>
      <p>
        <Ltr>Kernel</Ltr> برای نگاشت آدرس‌های مجازی به آدرس‌های فیزیکی از{' '}
        <Ltr>Page Table</Ltr> استفاده می‌کند. این ساختارها نیز بخشی از{' '}
        <Ltr>RAM</Ltr> را مصرف می‌کنند.
      </p>

      <h3>۶.۳. Kernel Allocations</h3>
      <p>
        <Ltr>Kernel</Ltr> در زمان اجرا به تخصیص حافظه برای ساختارهای مختلف نیاز
        دارد. برای این منظور از مکانیزم‌های مختلفی استفاده می‌کند. دو مورد مهم:
      </p>
      <p>
        <strong><Ltr>kmalloc</Ltr></strong>
      </p>
      <p>
        برای تخصیص حافظه با اندازهٔ نسبتاً کوچک استفاده می‌شود. حافظهٔ
        تخصیص‌یافته با <Ltr>kmalloc</Ltr> از نظر فیزیکی پیوسته است.
      </p>
      <p>
        <strong><Ltr>vmalloc</Ltr></strong>
      </p>
      <p>
        برای تخصیص حافظه‌ای استفاده می‌شود که از نظر آدرس مجازی پیوسته است، اما
        لازم نیست <Ltr>Page Frame</Ltr>های آن در <Ltr>RAM</Ltr> از نظر فیزیکی
        کنار یکدیگر باشند.
      </p>

      <h3>۶.۴. Slab و SLUB</h3>
      <p>
        <Ltr>Kernel</Ltr> به‌صورت مداوم <Ltr>Object</Ltr>های مختلفی ایجاد و حذف
        می‌کند. برای مثال، ساختارهای مربوط به فایل‌ها، اطلاعات مربوط به{' '}
        <Ltr>Directory Entry</Ltr>ها، ساختارهای مربوط به <Ltr>Process</Ltr>ها و
        ساختارهای <Ltr>Network</Ltr>. ایجاد و آزادسازی مداوم این{' '}
        <Ltr>Object</Ltr>ها می‌تواند هزینه‌بر باشد. برای بهینه‌سازی این عملیات،{' '}
        <Ltr>Linux</Ltr> از <Ltr>Slab Allocator</Ltr> استفاده می‌کند.{' '}
        <Ltr>SLUB</Ltr> یکی از پیاده‌سازی‌های <Ltr>Slab Allocator</Ltr> و{' '}
        <Ltr>Allocator</Ltr> پیش‌فرض بسیاری از <Ltr>Kernel</Ltr>های جدید{' '}
        <Ltr>Linux</Ltr> است. با استفاده از این سازوکار، <Ltr>Kernel</Ltr>{' '}
        می‌تواند حافظه را برای <Ltr>Object</Ltr>های پرتکرار به شکل مؤثرتری
        مدیریت کند. برای مشاهدهٔ وضعیت <Ltr>Cache</Ltr>های <Ltr>Slab</Ltr>{' '}
        می‌توان از دستور زیر استفاده کرد:
      </p>
      <CodeBlock code={slabDemo} language="bash" filename="terminal" />

      <h2>۷. Swap و Memory Reclaim</h2>
      <p>
        <Ltr>RAM</Ltr> یک منبع محدود است. بنابراین ممکن است در شرایطی، مجموع
        نیازهای حافظهٔ سیستم از ظرفیت حافظهٔ فیزیکی بیشتر شود. در چنین شرایطی{' '}
        <Ltr>Kernel</Ltr> باید تصمیم بگیرد چگونه حافظه را آزاد کند. این فرآیند{' '}
        <Ltr>Memory Reclaim</Ltr> نام دارد.
      </p>

      <h3>۷.۱. Memory Reclaim چیست؟</h3>
      <p>
        <Ltr>Memory Reclaim</Ltr> فرآیندی است که طی آن <Ltr>Kernel</Ltr> تلاش
        می‌کند حافظهٔ قابل استفاده را برای تأمین درخواست‌های جدید آزاد کند. برای
        این کار، <Ltr>Kernel</Ltr> می‌تواند از روش‌های مختلفی استفاده کند:
      </p>
      <ul>
        <li>حذف صفحات <Ltr>File-backed</Ltr> تمیز از <Ltr>RAM</Ltr></li>
        <li>نوشتن صفحات <Ltr>Dirty</Ltr> روی دیسک</li>
        <li>انتقال صفحات <Ltr>Anonymous</Ltr> کم‌مصرف به <Ltr>Swap</Ltr></li>
        <li>آزادسازی <Ltr>Cache</Ltr>های قابل بازیابی</li>
        <li>آزادسازی برخی ساختارهای داخلی <Ltr>Kernel</Ltr></li>
      </ul>
      <p>
        هدف این فرآیند تأمین حافظهٔ موردنیاز سیستم بدون ایجاد اختلال جدی در
        عملکرد آن است.
      </p>

      <h3>۷.۲. Swap چیست؟</h3>
      <p>
        <Ltr>Swap</Ltr> فضایی روی <Ltr>Storage</Ltr> است که <Ltr>Linux</Ltr>{' '}
        می‌تواند برای نگهداری صفحات حافظه‌ای که در حال حاضر در <Ltr>RAM</Ltr>{' '}
        قرار ندارند، از آن استفاده کند. <Ltr>Swap</Ltr> می‌تواند به دو شکل ایجاد
        شود:
      </p>
      <ul>
        <li><Ltr>Swap Partition</Ltr></li>
        <li><Ltr>Swap File</Ltr></li>
      </ul>
      <p>
        یکی از کاربردهای مهم <Ltr>Swap</Ltr>، انتقال صفحات{' '}
        <Ltr>Anonymous</Ltr> کم‌مصرف از <Ltr>RAM</Ltr> به فضای ذخیره‌سازی است. در
        نتیجه <Ltr>RAM</Ltr> برای فعالیت‌های دیگر آزاد می‌شود. البته دسترسی به{' '}
        <Ltr>Swap</Ltr> به دلیل استفاده از <Ltr>Storage</Ltr>، معمولاً بسیار
        کندتر از دسترسی مستقیم به <Ltr>RAM</Ltr> است.
      </p>

      <h3>۷.۳. Swap In و Swap Out</h3>
      <p>دو اصطلاح مهم در این زمینه وجود دارد:</p>
      <p>
        <strong><Ltr>Swap Out</Ltr></strong>
      </p>
      <p>انتقال صفحات حافظه از <Ltr>RAM</Ltr> به <Ltr>Swap</Ltr>.</p>
      <p>
        <strong><Ltr>Swap In</Ltr></strong>
      </p>
      <p>بازگرداندن صفحات موردنیاز از <Ltr>Swap</Ltr> به <Ltr>RAM</Ltr>.</p>
      <p>
        اگر یک برنامه دوباره به صفحه‌ای دسترسی پیدا کند که قبلاً به{' '}
        <Ltr>Swap</Ltr> منتقل شده است، <Ltr>Kernel</Ltr> باید آن صفحه را مجدداً
        به <Ltr>RAM</Ltr> برگرداند. این اتفاق می‌تواند باعث افزایش تأخیر در اجرای
        برنامه شود.
      </p>

      <h3>۷.۴. Swappiness</h3>
      <p>
        <Ltr>Linux</Ltr> پارامتری به نام <Ltr>vm.swappiness</Ltr> دارد که بر
        رفتار <Ltr>Kernel</Ltr> در زمینهٔ استفاده از <Ltr>Swap</Ltr> تأثیر
        می‌گذارد. برای مشاهدهٔ مقدار فعلی:
      </p>
      <CodeBlock code={swappinessDemo} language="bash" filename="terminal" />
      <p>
        در بسیاری از توزیع‌ها مقدار پیش‌فرض ۶۰ است، اما این مقدار می‌تواند متفاوت
        باشد. <Ltr>Swappiness</Ltr> را نباید درصد <Ltr>RAM</Ltr> مصرفی یا یک
        آستانهٔ مستقیم برای شروع <Ltr>Swap</Ltr> در نظر گرفت. این پارامتر در
        تصمیم‌گیری <Ltr>Kernel</Ltr> برای <Ltr>Reclaim</Ltr> صفحات{' '}
        <Ltr>Anonymous</Ltr> در مقایسه با صفحات <Ltr>File-backed</Ltr> تأثیر
        دارد.
      </p>

      <h3>۷.۵. Thrashing</h3>
      <p>
        اگر سیستم به‌شدت تحت فشار حافظه باشد و دائماً مجبور شود صفحات را بین{' '}
        <Ltr>RAM</Ltr> و <Ltr>Swap</Ltr> جابه‌جا کند، ممکن است با مشکلی به نام{' '}
        <Ltr>Thrashing</Ltr> مواجه شود. در این شرایط بخش زیادی از زمان سیستم
        صرف جابه‌جایی صفحات حافظه می‌شود، نه اجرای واقعی برنامه‌ها. نتیجه می‌تواند
        شامل موارد زیر باشد:
      </p>
      <ul>
        <li>افزایش شدید <Ltr>Disk I/O</Ltr></li>
        <li>افزایش <Ltr>Latency</Ltr></li>
        <li>کاهش <Ltr>Throughput</Ltr></li>
        <li>کند شدن <Ltr>Process</Ltr>ها</li>
        <li>کاهش محسوس کارایی سیستم</li>
      </ul>
      <p>
        بنابراین وجود <Ltr>Swap</Ltr> به‌تنهایی نشانهٔ مشکل نیست؛ مسئلهٔ مهم،
        میزان و الگوی استفاده از آن است.
      </p>

      <h2>۸. Memory Monitoring در Linux</h2>
      <p>
        بعد از آشنایی با ساختار حافظه، باید بتوانیم وضعیت آن را در سیستم واقعی
        بررسی کنیم. <Ltr>Linux</Ltr> ابزارها و <Ltr>Interface</Ltr>های مختلفی
        برای مشاهدهٔ مصرف حافظه ارائه می‌دهد.
      </p>

      <h3>۸.۱. دستور free</h3>
      <p>
        یکی از ساده‌ترین ابزارها برای مشاهدهٔ وضعیت <Ltr>RAM</Ltr> و{' '}
        <Ltr>Swap</Ltr> دستور <Ltr>free</Ltr> است:
      </p>
      <CodeBlock code={freeDemo} language="bash" filename="terminal" />
      <p>معنی ستون‌ها:</p>
      <table>
        <thead>
          <tr>
            <th>ستون</th>
            <th>توضیح</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>total</Ltr></td>
            <td>کل حافظهٔ قابل استفاده</td>
          </tr>
          <tr>
            <td><Ltr>used</Ltr></td>
            <td>حافظهٔ استفاده‌شده طبق محاسبهٔ ابزار <Ltr>free</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>free</Ltr></td>
            <td>حافظهٔ کاملاً آزاد</td>
          </tr>
          <tr>
            <td><Ltr>shared</Ltr></td>
            <td>حافظهٔ عمدتاً مربوط به <Ltr>tmpfs</Ltr> و <Ltr>Shared Memory</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>buff/cache</Ltr></td>
            <td>حافظهٔ مورد استفادهٔ <Ltr>Buffer</Ltr> و <Ltr>Cache</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>available</Ltr></td>
            <td>
              تخمین حافظهٔ قابل استفاده برای <Ltr>Process</Ltr>های جدید بدون
              نیاز به <Ltr>Swap</Ltr>
            </td>
          </tr>
        </tbody>
      </table>
      <Callout variant="warning" title="free کم به‌معنای کمبود RAM نیست">
        <p>
          <Ltr>Linux</Ltr> تلاش می‌کند از <Ltr>RAM</Ltr> آزاد برای نگهداری{' '}
          <Ltr>Cache</Ltr> استفاده کند. در صورت نیاز، بخشی از این حافظه قابل
          آزادسازی است. بنابراین برای ارزیابی وضعیت حافظه، ستون{' '}
          <Ltr>available</Ltr> معمولاً معیار مناسب‌تری از <Ltr>free</Ltr> است.
        </p>
      </Callout>

      <h3>۸.۲. فایل /proc/meminfo</h3>
      <p>
        <Ltr>Kernel</Ltr> اطلاعات دقیق‌تری دربارهٔ وضعیت حافظهٔ سیستم را از طریق
        فایل <Ltr>/proc/meminfo</Ltr> ارائه می‌دهد:
      </p>
      <CodeBlock code="cat /proc/meminfo" language="bash" filename="terminal" />
      <p>برای مشاهدهٔ چند مقدار مهم:</p>
      <CodeBlock code={meminfoDemo} language="bash" filename="terminal" />
      <p>برخی از فیلدهای مهم:</p>
      <table>
        <thead>
          <tr>
            <th>فیلد</th>
            <th>توضیح</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>MemTotal</Ltr></td>
            <td>کل <Ltr>RAM</Ltr> قابل استفاده توسط <Ltr>Linux</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>MemFree</Ltr></td>
            <td>حافظهٔ کاملاً آزاد</td>
          </tr>
          <tr>
            <td><Ltr>MemAvailable</Ltr></td>
            <td>تخمین حافظهٔ قابل استفاده</td>
          </tr>
          <tr>
            <td><Ltr>Buffers</Ltr></td>
            <td>حافظهٔ مورد استفاده برای <Ltr>Buffer</Ltr>ها</td>
          </tr>
          <tr>
            <td><Ltr>Cached</Ltr></td>
            <td>حافظهٔ مورد استفاده برای <Ltr>Cache</Ltr> فایل‌ها</td>
          </tr>
          <tr>
            <td><Ltr>AnonPages</Ltr></td>
            <td>صفحات <Ltr>Anonymous</Ltr> مقیم <Ltr>RAM</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>Slab</Ltr></td>
            <td>حافظهٔ مورد استفادهٔ <Ltr>Slab Allocator</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>SwapTotal</Ltr></td>
            <td>کل فضای <Ltr>Swap</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>SwapFree</Ltr></td>
            <td>فضای آزاد <Ltr>Swap</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        این فایل یکی از مهم‌ترین منابع برای تحلیل <Ltr>Memory</Ltr> در{' '}
        <Ltr>Linux</Ltr> است.
      </p>

      <h3>۸.۳. دستور vmstat</h3>
      <p>
        برای بررسی وضعیت حافظه و رفتار سیستم در طول زمان می‌توان از{' '}
        <Ltr>vmstat</Ltr> استفاده کرد:
      </p>
      <CodeBlock code={vmstatDemo} language="bash" filename="terminal" />
      <p>
        این دستور اطلاعاتی دربارهٔ <Ltr>Process</Ltr>ها، حافظه، <Ltr>Swap</Ltr>،{' '}
        <Ltr>I/O</Ltr> و <Ltr>CPU</Ltr> ارائه می‌دهد. چند ستون مهم:
      </p>
      <table>
        <thead>
          <tr>
            <th>ستون</th>
            <th>توضیح</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>free</Ltr></td>
            <td>حافظهٔ آزاد</td>
          </tr>
          <tr>
            <td><Ltr>buff</Ltr></td>
            <td>حافظهٔ <Ltr>Buffer</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cache</Ltr></td>
            <td>حافظهٔ <Ltr>Cache</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>si</Ltr></td>
            <td>نرخ انتقال داده از <Ltr>Swap</Ltr> به <Ltr>RAM</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>so</Ltr></td>
            <td>نرخ انتقال داده از <Ltr>RAM</Ltr> به <Ltr>Swap</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        اگر مقادیر <Ltr>si</Ltr> و <Ltr>so</Ltr> به‌صورت مداوم بالا باشند، ممکن
        است سیستم تحت فشار حافظه باشد.
      </p>
      <Callout variant="info" title="سطر اول vmstat را با احتیاط بخوانید">
        <p>
          اولین سطر خروجی <Ltr>vmstat</Ltr> معمولاً میانگین فعالیت از زمان{' '}
          <Ltr>Boot</Ltr> سیستم را نشان می‌دهد. برای بررسی رفتار فعلی، به
          سطرهای بعدی توجه کنید.
        </p>
      </Callout>

      <h3>۸.۴. ابزارهای دیگر</h3>
      <p>
        <strong><Ltr>top</Ltr> و <Ltr>htop</Ltr></strong>: برای مشاهدهٔ{' '}
        <Ltr>Process</Ltr>ها و مصرف منابع سیستم.
      </p>
      <p>
        <strong><Ltr>pmap</Ltr></strong>: برای مشاهدهٔ نقشهٔ حافظهٔ یک{' '}
        <Ltr>Process</Ltr>.
      </p>
      <p>
        <strong><Ltr>slabtop</Ltr></strong>: برای مشاهدهٔ وضعیت{' '}
        <Ltr>Slab Cache</Ltr>های <Ltr>Kernel</Ltr>.
      </p>
      <p>
        <strong><Ltr>smem</Ltr></strong>: برای تحلیل مصرف حافظهٔ{' '}
        <Ltr>Process</Ltr>ها با معیارهایی مانند <Ltr>USS</Ltr> و <Ltr>PSS</Ltr>.
      </p>
      <CodeBlock code={toolsDemo} language="bash" filename="terminal" />

      <h2>۹. معیارهای اندازه‌گیری حافظه Processها</h2>
      <p>
        یکی از چالش‌های مهم در بررسی مصرف <Ltr>RAM</Ltr> این است که بدانیم هر{' '}
        <Ltr>Process</Ltr> واقعاً چه مقدار از حافظهٔ سیستم را مصرف می‌کند. برای
        این منظور چند معیار وجود دارد.
      </p>

      <h3>۹.۱. VSZ (Virtual Size)</h3>
      <p>
        <Ltr>VSZ</Ltr> اندازهٔ فضای آدرس مجازی یک <Ltr>Process</Ltr> را نشان
        می‌دهد. این مقدار لزوماً به معنی اشغال همان میزان <Ltr>RAM</Ltr> نیست.
        برای مثال، ممکن است یک <Ltr>Process</Ltr> دارای <Ltr>VSZ</Ltr> برابر با
        ۲ گیگابایت باشد، اما فقط چند صد مگابایت از حافظهٔ فیزیکی را در اختیار
        داشته باشد.
      </p>

      <h3>۹.۲. RSS (Resident Set Size)</h3>
      <p>
        <Ltr>RSS</Ltr> مقدار صفحاتی را نشان می‌دهد که در حال حاضر برای یک{' '}
        <Ltr>Process</Ltr> در <Ltr>RAM</Ltr> مقیم هستند. این مقدار شامل صفحات
        مشترک نیز می‌شود. بنابراین اگر چند <Ltr>Process</Ltr> از یک کتابخانهٔ
        مشترک استفاده کنند، صفحات مشترک ممکن است در <Ltr>RSS</Ltr> هر کدام از
        آن‌ها شمرده شوند.
      </p>

      <h3>۹.۳. PSS (Proportional Set Size)</h3>
      <p>
        <Ltr>PSS</Ltr> مقدار حافظهٔ مقیم را با در نظر گرفتن سهم{' '}
        <Ltr>Process</Ltr> از صفحات مشترک محاسبه می‌کند. برای مثال، اگر یک صفحهٔ
        حافظه بین چهار <Ltr>Process</Ltr> به اشتراک گذاشته شده باشد، سهم هر{' '}
        <Ltr>Process</Ltr> در <Ltr>PSS</Ltr> برابر با یک‌چهارم آن صفحه خواهد
        بود. به همین دلیل <Ltr>PSS</Ltr> برای تخمین سهم واقعی هر{' '}
        <Ltr>Process</Ltr> از <Ltr>RAM</Ltr> مناسب‌تر است.
      </p>

      <h3>۹.۴. USS (Unique Set Size)</h3>
      <p>
        <Ltr>USS</Ltr> مقدار حافظه‌ای را نشان می‌دهد که به‌صورت اختصاصی در اختیار
        یک <Ltr>Process</Ltr> قرار دارد و با <Ltr>Process</Ltr>های دیگر به
        اشتراک گذاشته نشده است. این معیار برای بررسی حافظهٔ اختصاصی هر{' '}
        <Ltr>Process</Ltr> مفید است.
      </p>

      <h3>مقایسه معیارها</h3>
      <table>
        <thead>
          <tr>
            <th>معیار</th>
            <th>مفهوم</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>VSZ</Ltr></td>
            <td>فضای آدرس مجازی</td>
          </tr>
          <tr>
            <td><Ltr>RSS</Ltr></td>
            <td>صفحات مقیم در <Ltr>RAM</Ltr>، شامل <Ltr>Shared</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>PSS</Ltr></td>
            <td>سهم <Ltr>Process</Ltr> از صفحات مقیم مشترک و خصوصی</td>
          </tr>
          <tr>
            <td><Ltr>USS</Ltr></td>
            <td>صفحات مقیم اختصاصی <Ltr>Process</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>برای مشاهدهٔ اطلاعات پایه:</p>
      <CodeBlock code={psDemo} language="bash" filename="terminal" />
      <p>برای مشاهدهٔ اطلاعات دقیق‌تر:</p>
      <CodeBlock
        code="cat /proc/<PID>/smaps"
        language="bash"
        filename="terminal"
      />
      <p>
        همچنین می‌توان از <Ltr>smem</Ltr> برای مشاهدهٔ <Ltr>PSS</Ltr> و{' '}
        <Ltr>USS</Ltr> استفاده کرد.
      </p>
      <Callout variant="warning" title="جمع RSS همهٔ Processها مصرف واقعی نیست">
        <p>
          جمع کردن <Ltr>RSS</Ltr> تمام <Ltr>Process</Ltr>ها معمولاً مقدار واقعی
          مصرف <Ltr>RAM</Ltr> را نشان نمی‌دهد؛ زیرا حافظهٔ مشترک ممکن است چندین
          بار شمرده شود.
        </p>
      </Callout>

      <h2>۱۰. Memory Overcommit و OOM Killer</h2>
      <p>
        یکی دیگر از رفتارهای مهم <Ltr>Linux</Ltr>، امکان تخصیص حافظهٔ مجازی
        بیشتر از مقدار حافظهٔ فیزیکی موجود است. این رفتار{' '}
        <Ltr>Memory Overcommit</Ltr> نام دارد.
      </p>

      <h3>۱۰.۱. Memory Overcommit</h3>
      <p>
        در بسیاری از شرایط، برنامه‌ها حافظه‌ای را درخواست می‌کنند که ممکن است
        هرگز به‌طور کامل از آن استفاده نکنند. <Ltr>Linux</Ltr> می‌تواند با
        استفاده از مکانیزم <Ltr>Overcommit</Ltr> اجازه دهد <Ltr>Process</Ltr>ها
        فضای آدرس بیشتری نسبت به <Ltr>RAM</Ltr> موجود درخواست کنند. پارامتر
        مربوط به این رفتار:
      </p>
      <CodeBlock code={overcommitDemo} language="bash" filename="terminal" />
      <p>سه حالت اصلی دارد:</p>
      <table>
        <thead>
          <tr>
            <th>مقدار</th>
            <th>رفتار</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>0</Ltr></td>
            <td>حالت پیش‌فرض و مبتنی بر تخمین <Ltr>Kernel</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>1</Ltr></td>
            <td>اجازهٔ تخصیص حافظه به‌صورت آزادانه‌تر</td>
          </tr>
          <tr>
            <td><Ltr>2</Ltr></td>
            <td>محدودیت سخت‌گیرانه‌تر بر اساس <Ltr>Commit Limit</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        بنابراین تخصیص موفق حافظهٔ مجازی لزوماً تضمین نمی‌کند که تمام آن حافظه در
        آینده قابل تأمین باشد.
      </p>

      <h3>۱۰.۲. OOM Killer</h3>
      <p>
        اگر سیستم نتواند حافظهٔ موردنیاز را تأمین کند و راهکارهای{' '}
        <Ltr>Reclaim</Ltr> نیز کافی نباشند، ممکن است <Ltr>Linux</Ltr> با شرایط{' '}
        <Ltr>Out Of Memory</Ltr> مواجه شود. در چنین شرایطی <Ltr>Kernel</Ltr>{' '}
        می‌تواند با استفاده از <Ltr>OOM Killer</Ltr> یکی از{' '}
        <Ltr>Process</Ltr>ها را متوقف کند تا حافظه آزاد شود. برای بررسی
        رویدادهای <Ltr>OOM</Ltr>:
      </p>
      <CodeBlock code={oomDemo} language="bash" filename="terminal" />
      <p>
        در انتخاب <Ltr>Process</Ltr> قربانی، معیارهایی مانند{' '}
        <Ltr>oom_score</Ltr> و <Ltr>oom_score_adj</Ltr> نقش دارند. این مکانیزم
        برای جلوگیری از اختلال گسترده‌تر در سیستم طراحی شده است.
      </p>

      <h2>۱۱. Memory Management در Container و Kubernetes</h2>
      <p>
        در محیط‌های <Ltr>Containerized</Ltr>، مدیریت حافظه اهمیت بیشتری پیدا
        می‌کند؛ زیرا چندین <Ltr>Container</Ltr> ممکن است روی یک{' '}
        <Ltr>Host</Ltr> از منابع مشترک استفاده کنند. <Ltr>Linux</Ltr> برای
        مدیریت و محدود کردن منابع <Ltr>Container</Ltr>ها از مکانیزمی به نام{' '}
        <Ltr>Cgroups</Ltr> استفاده می‌کند. <Ltr>Cgroups</Ltr> به{' '}
        <Ltr>Kernel</Ltr> اجازه می‌دهد مصرف منابعی مانند <Ltr>CPU</Ltr> و{' '}
        <Ltr>Memory</Ltr> را برای گروهی از <Ltr>Process</Ltr>ها کنترل و محدود
        کند.
      </p>

      <h3>۱۱.۱. Memory در Cgroups</h3>
      <p>در <Ltr>Cgroups v2</Ltr> چند فایل مهم برای مدیریت حافظه وجود دارد:</p>
      <table>
        <thead>
          <tr>
            <th>فایل</th>
            <th>کاربرد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>memory.current</Ltr></td>
            <td>میزان حافظهٔ مصرف‌شده توسط <Ltr>Cgroup</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>memory.max</Ltr></td>
            <td>حداکثر محدودیت حافظه</td>
          </tr>
          <tr>
            <td><Ltr>memory.high</Ltr></td>
            <td>آستانهٔ اعمال فشار و <Ltr>Throttling</Ltr> حافظه</td>
          </tr>
          <tr>
            <td><Ltr>memory.events</Ltr></td>
            <td>شمارندهٔ رویدادهای مرتبط با <Ltr>Memory</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>memory.stat</Ltr></td>
            <td>جزئیات مصرف حافظه</td>
          </tr>
        </tbody>
      </table>
      <p>برای مشاهدهٔ اطلاعات <Ltr>Cgroup</Ltr>:</p>
      <CodeBlock code={cgroupDemo} language="bash" filename="terminal" />

      <h3>۱۱.۲. Memory Limit در Kubernetes</h3>
      <p>
        در <Ltr>Kubernetes</Ltr> برای هر <Ltr>Container</Ltr> می‌توان{' '}
        <Ltr>Memory Request</Ltr> و <Ltr>Memory Limit</Ltr> تعریف کرد.
      </p>
      <p>
        <strong><Ltr>Memory Request</Ltr></strong>: مقدار حافظه‌ای است که برای
        زمان‌بندی <Ltr>Pod</Ltr> و محاسبات تخصیص منابع در نظر گرفته می‌شود.
      </p>
      <p>
        <strong><Ltr>Memory Limit</Ltr></strong>: حداکثر میزان حافظه‌ای است که{' '}
        <Ltr>Container</Ltr> مجاز به مصرف آن است.
      </p>
      <p>برای مثال:</p>
      <CodeBlock code={k8sYamlDemo} language="yaml" filename="pod.yaml" />
      <p>
        در این مثال، <Ltr>Container</Ltr> دارای <Ltr>Request</Ltr> برابر با{' '}
        <Ltr>512Mi</Ltr> و <Ltr>Limit</Ltr> برابر با <Ltr>1Gi</Ltr> است. اگر
        مصرف حافظهٔ <Ltr>Container</Ltr> از <Ltr>Limit</Ltr> عبور کند، ممکن است{' '}
        <Ltr>Kernel</Ltr> آن را به دلیل <Ltr>OOM</Ltr> در <Ltr>Cgroup</Ltr>{' '}
        متوقف کند. در <Ltr>Kubernetes</Ltr> این وضعیت معمولاً با{' '}
        <Ltr>Status</Ltr> زیر دیده می‌شود:
      </p>
      <CodeBlock code={k8sStatusDemo} language="text" filename="status" />
      <p>برای بررسی وضعیت و مشاهدهٔ مصرف حافظه:</p>
      <CodeBlock code={k8sCommandsDemo} language="bash" filename="terminal" />
      <Callout variant="info" title="Request و Limit دو مفهوم متفاوت‌اند">
        <p>
          <Ltr>Request</Ltr> تضمین اختصاص فیزیکی <Ltr>RAM</Ltr> نیست و{' '}
          <Ltr>Limit</Ltr> نیز یک محدودیت در سطح کنترل منابع توسط{' '}
          <Ltr>Kernel</Ltr> است.
        </p>
      </Callout>

      <h2>۱۲. مباحث پیشرفته مدیریت حافظه در Linux</h2>
      <p>
        پس از آشنایی با ساختار اصلی <Ltr>Memory Management</Ltr>، می‌توان سراغ
        مفاهیم پیشرفته‌تر رفت.
      </p>

      <h3>۱۲.۱. Page Fault</h3>
      <p>
        وقتی یک <Ltr>Process</Ltr> به صفحه‌ای از حافظهٔ مجازی دسترسی پیدا می‌کند
        که نگاشت موردنیاز آن در وضعیت فعلی آماده نیست، ممکن است{' '}
        <Ltr>Page Fault</Ltr> رخ دهد. <Ltr>Page Fault</Ltr> همیشه نشانهٔ خطا
        نیست و بخش طبیعی عملکرد <Ltr>Virtual Memory</Ltr> است. دو نوع مهم:
      </p>
      <p>
        <strong><Ltr>Minor Page Fault</Ltr></strong>: زمانی رخ می‌دهد که برای
        تکمیل دسترسی به صفحه، نیازی به خواندن اطلاعات از <Ltr>Storage</Ltr>{' '}
        نباشد.
      </p>
      <p>
        <strong><Ltr>Major Page Fault</Ltr></strong>: زمانی رخ می‌دهد که برای
        تکمیل دسترسی، نیاز به عملیات <Ltr>I/O</Ltr> مانند خواندن صفحه از فایل
        یا <Ltr>Swap</Ltr> وجود داشته باشد.
      </p>

      <h3>۱۲.۲. Copy-on-Write (COW)</h3>
      <p>
        <Ltr>Copy-on-Write</Ltr> مکانیزمی است که <Ltr>Linux</Ltr> برای کاهش
        مصرف حافظه از آن استفاده می‌کند. برای مثال، زمانی که یک{' '}
        <Ltr>Process</Ltr> با استفاده از <Ltr>fork</Ltr> یک <Ltr>Process</Ltr>{' '}
        جدید ایجاد می‌کند، لازم نیست تمام صفحات حافظه فوراً کپی شوند. در ابتدا دو{' '}
        <Ltr>Process</Ltr> می‌توانند از صفحات مشترک استفاده کنند. زمانی که یکی
        از آن‌ها بخواهد صفحه‌ای را تغییر دهد، <Ltr>Kernel</Ltr> یک نسخهٔ جداگانه
        ایجاد می‌کند. این کار باعث کاهش هزینهٔ اولیهٔ ایجاد{' '}
        <Ltr>Process</Ltr> می‌شود.
      </p>

      <h3>۱۲.۳. Huge Pages و Transparent Huge Pages</h3>
      <p>
        در حالت معمول، اندازهٔ <Ltr>Page</Ltr> در معماری <Ltr>x86-64</Ltr>{' '}
        برابر با ۴ کیلوبایت است. اما در بعضی <Ltr>Workload</Ltr>ها استفاده از
        صفحات بزرگ‌تر می‌تواند باعث بهبود کارایی شود. دو مفهوم مهم:
      </p>
      <p>
        <strong><Ltr>HugeTLB</Ltr></strong>: امکان استفاده از{' '}
        <Ltr>Huge Pages</Ltr> با مدیریت صریح توسط سیستم یا برنامه را فراهم
        می‌کند.
      </p>
      <p>
        <strong><Ltr>Transparent Huge Pages (THP)</Ltr></strong>: قابلیتی است که
        به <Ltr>Kernel</Ltr> اجازه می‌دهد بدون نیاز به مدیریت مستقیم توسط برنامه،
        از صفحات بزرگ‌تر استفاده کند. برای مثال، در بعضی شرایط می‌توان از صفحات ۲
        مگابایتی به‌جای صفحات ۴ کیلوبایتی استفاده کرد. این قابلیت می‌تواند تعداد{' '}
        <Ltr>Page Table Entry</Ltr>ها و فشار روی <Ltr>TLB</Ltr> را کاهش دهد، اما
        تأثیر آن به نوع <Ltr>Workload</Ltr> بستگی دارد.
      </p>

      <h3>۱۲.۴. NUMA</h3>
      <p>
        در سیستم‌های چندپردازنده‌ای، ممکن است <Ltr>RAM</Ltr> به چند{' '}
        <Ltr>Node</Ltr> تقسیم شده باشد. در معماری <Ltr>NUMA</Ltr>، دسترسی یک{' '}
        <Ltr>CPU</Ltr> به حافظهٔ محلی خودش معمولاً سریع‌تر از دسترسی به حافظهٔ{' '}
        <Ltr>Node</Ltr> دیگر است. <Ltr>Linux</Ltr> تلاش می‌کند تخصیص حافظه را با
        در نظر گرفتن این معماری انجام دهد. این موضوع در سرورهای بزرگ و{' '}
        <Ltr>Workload</Ltr>های حساس به <Ltr>Performance</Ltr> اهمیت دارد.
      </p>

      <h3>۱۲.۵. zram و zswap</h3>
      <p>
        <Ltr>Linux</Ltr> دو قابلیت مهم برای مدیریت <Ltr>Swap</Ltr> فشرده‌شده
        دارد:
      </p>
      <p>
        <strong><Ltr>zram</Ltr></strong>: یک <Ltr>Block Device</Ltr> فشرده‌شده در{' '}
        <Ltr>RAM</Ltr> ایجاد می‌کند که می‌تواند به‌عنوان <Ltr>Swap</Ltr> مورد
        استفاده قرار بگیرد.
      </p>
      <p>
        <strong><Ltr>zswap</Ltr></strong>: یک <Ltr>Cache</Ltr> فشرده‌شده در{' '}
        <Ltr>RAM</Ltr> برای صفحات در مسیر <Ltr>Swap</Ltr> ایجاد می‌کند تا در صورت
        امکان، نیاز به نوشتن مستقیم آن‌ها روی <Ltr>Storage</Ltr> کاهش پیدا کند.
      </p>
      <p>
        هر دو قابلیت می‌توانند هزینهٔ دسترسی به <Ltr>Swap</Ltr> را کاهش دهند، اما
        در مقابل از <Ltr>CPU</Ltr> برای فشرده‌سازی و بازکردن اطلاعات استفاده
        می‌کنند.
      </p>

      <h2>۱۳. جمع‌بندی</h2>
      <p>
        مدیریت حافظه یکی از مهم‌ترین وظایف <Ltr>Linux Kernel</Ltr> است. برای درک
        درست این موضوع باید بدانیم که <Ltr>RAM</Ltr> فقط توسط{' '}
        <Ltr>Process</Ltr>ها مصرف نمی‌شود، بلکه <Ltr>Kernel</Ltr> نیز برای
        مدیریت سیستم، نگهداری اطلاعات فایل‌ها و اجرای عملیات داخلی خود از حافظه
        استفاده می‌کند. مهم‌ترین مفاهیمی که در این درس آموختیم:
      </p>
      <ul>
        <li>
          <Ltr>Virtual Memory</Ltr> و <Ltr>Physical Memory</Ltr> دو مفهوم متفاوت
          هستند.
        </li>
        <li>هر <Ltr>Process</Ltr> فضای آدرس مجازی مستقل خودش را دارد.</li>
        <li>
          <Ltr>Kernel</Ltr> با استفاده از <Ltr>Page Table</Ltr> و{' '}
          <Ltr>MMU</Ltr> آدرس‌های مجازی را به فیزیکی نگاشت می‌کند.
        </li>
        <li>
          <Ltr>Anonymous Memory</Ltr> و <Ltr>File-backed Memory</Ltr> دو دستهٔ
          مهم از صفحات حافظه هستند.
        </li>
        <li>
          <Ltr>Page Cache</Ltr> برای افزایش سرعت دسترسی به فایل‌ها استفاده
          می‌شود.
        </li>
        <li>
          <Ltr>Kernel</Ltr> نیز برای فعالیت‌های داخلی خود حافظه مصرف می‌کند.
        </li>
        <li>
          <Ltr>Slab Allocator</Ltr> برای مدیریت <Ltr>Object</Ltr>های داخلی{' '}
          <Ltr>Kernel</Ltr> استفاده می‌شود.
        </li>
        <li><Ltr>Swap</Ltr> یکی از ابزارهای مدیریت فشار حافظه است.</li>
        <li>
          <Ltr>Memory Reclaim</Ltr> به <Ltr>Kernel</Ltr> اجازه می‌دهد در شرایط
          نیاز، حافظه را آزاد کند.
        </li>
        <li>
          <Ltr>RSS</Ltr> و <Ltr>PSS</Ltr> معیارهای متفاوتی برای بررسی مصرف حافظهٔ{' '}
          <Ltr>Process</Ltr>ها هستند.
        </li>
        <li>
          <Ltr>Cgroups</Ltr> امکان محدودسازی مصرف حافظهٔ <Ltr>Container</Ltr>ها
          را فراهم می‌کنند.
        </li>
      </ul>

      <h3>دستورات مهم این درس</h3>
      <table>
        <thead>
          <tr>
            <th>دستور یا مسیر</th>
            <th>کاربرد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>free -h</Ltr></td>
            <td>مشاهدهٔ وضعیت <Ltr>RAM</Ltr> و <Ltr>Swap</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cat /proc/meminfo</Ltr></td>
            <td>مشاهدهٔ جزئیات حافظهٔ سیستم</td>
          </tr>
          <tr>
            <td><Ltr>vmstat 1</Ltr></td>
            <td>بررسی رفتار حافظه و <Ltr>Swap</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cat /proc/&lt;PID&gt;/maps</Ltr></td>
            <td>مشاهدهٔ نقشهٔ حافظهٔ <Ltr>Process</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cat /proc/&lt;PID&gt;/smaps</Ltr></td>
            <td>مشاهدهٔ جزئیات <Ltr>Memory Mapping</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>pmap -x &lt;PID&gt;</Ltr></td>
            <td>تحلیل حافظهٔ یک <Ltr>Process</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>smem -t -k</Ltr></td>
            <td>بررسی <Ltr>PSS</Ltr> و <Ltr>USS</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>slabtop</Ltr></td>
            <td>مشاهدهٔ مصرف <Ltr>Slab</Ltr> در <Ltr>Kernel</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>swapon --show</Ltr></td>
            <td>مشاهدهٔ وضعیت <Ltr>Swap</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cat /proc/sys/vm/swappiness</Ltr></td>
            <td>مشاهدهٔ پارامتر <Ltr>Swappiness</Ltr></td>
          </tr>
        </tbody>
      </table>
    </>
  )
}
