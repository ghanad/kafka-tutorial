import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { UserKernelSpaceExplainer } from '../../components/simulators/UserKernelSpaceExplainer'

const catDemo = `$ cat /etc/hosts`

const readSequence = `openat(AT_FDCWD, "/etc/hosts", O_RDONLY) = 3
read(3, buffer, 4096) = 20
close(3) = 0`

const straceDemo = `$ strace -e trace=openat,read,close cat /etc/hosts
openat(AT_FDCWD, "/etc/hosts", O_RDONLY) = 3
read(3, "127.0.0.1 localhost\\n", 4096) = 20
read(3, "", 4096)                      = 0
close(3)                               = 0`

const mapsDemo = `$ cat /proc/$$/maps | head -n 4
55d4c1a00000-55d4c1a04000 r--p 00000000 08:01 1234567 /usr/bin/bash
55d4c1a04000-55d4c1a5b000 r-xp 00004000 08:01 1234567 /usr/bin/bash
7ffd3e2f1000-7ffd3e312000 rw-p 00000000 00:00 0      [stack]
7ffd3e3f8000-7ffd3e3fc000 r--p 00000000 00:00 0      [vvar]`

const efaulDemo = `#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

int main(void) {
    char *bad = (char *)0x1;
    int fd = open("/dev/zero", O_RDONLY);

    if (fd < 0) {
        perror("open");
        return 1;
    }

    ssize_t n = read(fd, bad, 10);
    if (n < 0) {
        printf("read failed: errno=%d (%s)\\n", errno, strerror(errno));
    }

    close(fd);
    return 0;
}`

const efaulOutput = `$ gcc bad-read.c -o bad-read && ./bad-read
read failed: errno=14 (Bad address)`

const segfaultDemo = `#include <stdio.h>

int main(void) {
    int *ptr = NULL;
    *ptr = 100;
    return 0;
}`

const segfaultOutput = `$ gcc crash.c -o crash && ./crash
Segmentation fault (core dumped)

$ dmesg | tail -n 1
[ 1234.567890] crash[4242]: segfault at 0 ip 0000000000401136 sp 00007ffd3e2f1a20 error 6 in crash[401000+1000]`

const cacheDemo = `# اجرای اول: داده از دیسک خوانده می‌شود
$ time cat /var/log/syslog > /dev/null
real    0m0.412s

# اجرای دوم: همان فایل در page cache است
$ time cat /var/log/syslog > /dev/null
real    0m0.008s`

const toolsDemo = `# نقشهٔ حافظهٔ user space یک فرایند
$ cat /proc/$$/maps | head

# وضعیت حافظه و page cache در سطح سیستم
$ grep -E 'MemTotal|MemFree|Cached|Buffers' /proc/meminfo

# دیدن پیام‌های هسته، از جمله segfaultها
$ dmesg
$ dmesg -w`

export function LinuxUserKernelSpaceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی در لینوکس دستور <Ltr>ls</Ltr> را اجرا می‌کنید، یک اسکریپت{' '}
        <Ltr>Python</Ltr> می‌نویسید یا وب‌سرور <Ltr>Nginx</Ltr> را راه‌اندازی
        می‌کنید، در واقع یک یا چند فرایند در سیستم ایجاد می‌شوند. این برنامه‌ها
        برای انجام کار خود به منابع مختلفی نیاز دارند: خواندن و نوشتن فایل روی
        دیسک، ارسال و دریافت داده از شبکه، تخصیص حافظه، ایجاد فرایند و استفاده
        از <Ltr>CPU</Ltr> و دستگاه‌های سخت‌افزاری.
      </p>
      <p>
        اما یک پرسش اساسی وجود دارد: آیا هر برنامه‌ای می‌تواند مستقیماً به
        سخت‌افزار و تمام منابع سیستم دسترسی داشته باشد؟ پاسخ خیر است. اگر هر
        برنامه‌ای می‌توانست مستقیم به حافظه، دیسک، کارت شبکه و سایر منابع دست
        بزند، یک خطای ساده در یک برنامه می‌توانست کل سیستم را خراب کند و
        برنامه‌های مخرب می‌توانستند دادهٔ سایر برنامه‌ها یا بخش‌های حساس سیستم
        را دستکاری کنند.
      </p>
      <p>
        برای جلوگیری از این مشکلات، لینوکس از یک مدل جداسازی با دو فضای اجرایی
        اصلی استفاده می‌کند: <Ltr>User Space</Ltr> که برنامه‌های معمولی در آن
        اجرا می‌شوند، و <Ltr>Kernel Space</Ltr> که هسته و بخش‌های اصلی مدیریت
        منابع در آن اجرا می‌شوند. این دو فضا از هم جدا هستند اما برای انجام
        وظایف سیستم مدام با هم ارتباط برقرار می‌کنند. در این درس می‌بینیم این
        جداسازی چگونه انجام می‌شود، برنامه‌ها چگونه از خدمات هسته استفاده
        می‌کنند، و این معماری چه نقشی در امنیت و پایداری لینوکس دارد.
      </p>

      <h2>User Space چیست؟</h2>
      <p>
        <Ltr>User Space</Ltr> محیطی است که برنامه‌های کاربردی در آن اجرا
        می‌شوند. تقریباً تمام برنامه‌هایی که روزانه با آن‌ها کار می‌کنید در این
        فضا هستند: دستورات خط فرمان مانند <Ltr>ls</Ltr>، <Ltr>cat</Ltr> و{' '}
        <Ltr>grep</Ltr>؛ شل‌هایی مانند <Ltr>Bash</Ltr>؛ وب‌سرورهایی مانند{' '}
        <Ltr>Nginx</Ltr> و <Ltr>Apache</Ltr>؛ پایگاه‌های داده مانند{' '}
        <Ltr>PostgreSQL</Ltr> و <Ltr>MySQL</Ltr>؛ برنامه‌های نوشته‌شده با{' '}
        <Ltr>Python</Ltr>، <Ltr>Go</Ltr>، <Ltr>Java</Ltr> و <Ltr>C</Ltr>؛ و
        کتابخانه‌های نرم‌افزاری مانند <Ltr>glibc</Ltr>.
      </p>
      <p>
        برای مثال وقتی دستور زیر را اجرا می‌کنید، برنامهٔ <Ltr>cat</Ltr> در{' '}
        <Ltr>User Space</Ltr> اجرا می‌شود:
      </p>
      <CodeBlock code={catDemo} language="bash" filename="terminal" />
      <p>
        این برنامه می‌تواند منطق خودش را اجرا کند، متغیر بسازد، محاسبه انجام دهد
        و از حافظه‌ای که به آن اختصاص داده شده استفاده کند. اما برای خواندن
        فایل <Ltr>/etc/hosts</Ltr> باید از هسته کمک بگیرد؛ چون مدیریت فایل‌ها و
        دسترسی به دیسک تحت کنترل سیستم‌عامل است.
      </p>
      <p>ویژگی‌های اصلی <Ltr>User Space</Ltr>:</p>
      <ul>
        <li>هر برنامه حافظهٔ مجازی اختصاصی خودش را دارد.</li>
        <li>دسترسی مستقیم به حافظهٔ هسته ندارد.</li>
        <li>
          نمی‌تواند مستقیماً دستورهای دارای سطح دسترسی ممتاز پردازنده را اجرا
          کند.
        </li>
        <li>
          برای استفاده از منابع مدیریت‌شده توسط هسته باید از رابط‌های مشخصی
          مانند <Ltr>System Call</Ltr> استفاده کند.
        </li>
        <li>خطاهای معمولی برنامه عموماً به همان فرایند محدود می‌شوند.</li>
      </ul>

      <h2>Kernel Space چیست؟</h2>
      <p>
        <Ltr>Kernel Space</Ltr> محیطی است که کدهای هستهٔ سیستم‌عامل در آن اجرا
        می‌شوند. هسته مهم‌ترین بخش سیستم‌عامل است و مدیریت منابع سیستم را بر
        عهده دارد. برخی از وظایف اصلی آن عبارت‌اند از:
      </p>
      <table>
        <thead>
          <tr>
            <th>بخش</th>
            <th>مسئولیت</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Process Scheduler</Ltr></td>
            <td>زمان‌بندی اجرای فرایندها و threadها</td>
          </tr>
          <tr>
            <td><Ltr>Memory Management</Ltr></td>
            <td>مدیریت حافظهٔ فیزیکی و مجازی</td>
          </tr>
          <tr>
            <td><Ltr>VFS</Ltr></td>
            <td>مدیریت دسترسی به فایل‌سیستم‌ها</td>
          </tr>
          <tr>
            <td><Ltr>Network Stack</Ltr></td>
            <td>مدیریت ارتباطات شبکه</td>
          </tr>
          <tr>
            <td><Ltr>Device Drivers</Ltr></td>
            <td>ارتباط با سخت‌افزار</td>
          </tr>
          <tr>
            <td><Ltr>System Call Interface</Ltr></td>
            <td>ارائهٔ رابط دسترسی برنامه‌ها به خدمات هسته</td>
          </tr>
          <tr>
            <td><Ltr>Security</Ltr></td>
            <td>اعمال سیاست‌های دسترسی و کنترل مجوزها</td>
          </tr>
        </tbody>
      </table>
      <p>
        برای مثال وقتی <Ltr>Nginx</Ltr> می‌خواهد داده‌ای را از طریق شبکه ارسال
        کند، خود برنامه در <Ltr>User Space</Ltr> اجرا می‌شود؛ اما عملیات شبکه
        از طریق رابط‌های هسته و <Ltr>Network Stack</Ltr> انجام می‌شود.
      </p>
      <p>جدول زیر تفاوت عملی این دو فضا را خلاصه می‌کند:</p>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th><Ltr>User Space</Ltr></th>
            <th><Ltr>Kernel Space</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>محل اجرای کد</td>
            <td>فضای کاربر</td>
            <td>فضای هسته</td>
          </tr>
          <tr>
            <td>سطح دسترسی پردازنده در x86</td>
            <td><Ltr>Ring 3</Ltr></td>
            <td><Ltr>Ring 0</Ltr></td>
          </tr>
          <tr>
            <td>دسترسی به حافظهٔ هسته</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>مدیریت سخت‌افزار</td>
            <td>از طریق هسته</td>
            <td>از طریق درایورها و زیرسیستم‌های هسته</td>
          </tr>
          <tr>
            <td>نمونه برنامه‌ها</td>
            <td><Ltr>Bash</Ltr>، <Ltr>Nginx</Ltr>، <Ltr>Python</Ltr></td>
            <td><Ltr>Scheduler</Ltr>، <Ltr>VFS</Ltr>، <Ltr>Drivers</Ltr></td>
          </tr>
          <tr>
            <td>پیامد خطای معمولی</td>
            <td>معمولاً خرابی همان فرایند</td>
            <td>ممکن است باعث <Ltr>Kernel Oops</Ltr> یا <Ltr>Panic</Ltr> شود</td>
          </tr>
        </tbody>
      </table>
      <Callout variant="info" title="Ring 0 و Ring 3 مخصوص x86 هستند">
        <p>
          <Ltr>Ring 0</Ltr> و <Ltr>Ring 3</Ltr> اصطلاحات معماری <Ltr>x86</Ltr>{' '}
          هستند. سایر معماری‌های پردازنده سازوکارهای سطح دسترسی مخصوص خودشان را
          دارند، اما اصل جداسازی در همه‌شان وجود دارد.
        </p>
      </Callout>

      <h2>آیا کاربر root در Kernel Space اجرا می‌شود؟</h2>
      <p>
        یکی از اشتباهات رایج این است که تصور می‌شود وقتی با کاربر{' '}
        <Ltr>root</Ltr> دستوری را اجرا می‌کنیم، برنامه وارد{' '}
        <Ltr>Kernel Space</Ltr> می‌شود. این تصور اشتباه است. حتی اگر برنامه‌ای
        با دسترسی <Ltr>root</Ltr> اجرا شود، همچنان در <Ltr>User Space</Ltr>{' '}
        است. برای مثال:
      </p>
      <CodeBlock code="$ sudo nginx" language="bash" filename="terminal" />
      <p>
        در این حالت <Ltr>Nginx</Ltr> با شناسهٔ کاربری <Ltr>root</Ltr> اجرا
        می‌شود، اما کد آن همچنان در سطح دسترسی <Ltr>User Mode</Ltr> پردازنده
        قرار دارد. تفاوت <Ltr>root</Ltr> با کاربر عادی در مجوزهایی است که هسته
        هنگام انجام عملیات مختلف بررسی می‌کند. برای مثال کاربر <Ltr>root</Ltr>{' '}
        معمولاً اجازه دارد فایل‌های محافظت‌شدهٔ سیستم را تغییر دهد، پورت‌های خاصی
        را باز کند، تنظیمات شبکه را عوض کند و برخی عملیات مدیریتی انجام دهد. این
        دسترسی‌ها هم تحت تأثیر <Ltr>Linux Capabilities</Ltr> و سیاست‌های امنیتی
        قرار دارند.
      </p>
      <Callout variant="warning" title="دو مفهوم را از هم جدا کنید">
        <p>
          <Ltr>Privilege Level</Ltr> یعنی سطح دسترسی کد در پردازنده، و{' '}
          <Ltr>User Privileges</Ltr> یعنی مجوزهایی که هسته برای انجام عملیات به
          یک کاربر یا فرایند می‌دهد. <Ltr>root</Ltr> بودن سطح مجوزها را تغییر
          می‌دهد، نه سطح اجرای کد در پردازنده. برنامهٔ <Ltr>root</Ltr> هنوز{' '}
          <Ltr>ring 3</Ltr> است.
        </p>
      </Callout>

      <h2>برنامه‌ها چگونه با Kernel ارتباط برقرار می‌کنند؟</h2>
      <p>
        فرض کنید می‌خواهیم محتوای یک فایل را بخوانیم. برنامه‌ای مانند{' '}
        <Ltr>cat</Ltr> نمی‌تواند مستقیماً وارد حافظهٔ دیسک شود و دادهٔ فایل را
        استخراج کند؛ این عملیات باید تحت مدیریت هسته انجام شود. برای این کار از
        مکانیزمی به نام <Ltr>System Call</Ltr> استفاده می‌شود.
      </p>
      <p>
        <Ltr>System Call</Ltr> یا به اختصار <Ltr>syscall</Ltr>، رابطی است که
        برنامه‌های <Ltr>User Space</Ltr> از طریق آن درخواست انجام عملیات مشخصی
        را به هسته می‌فرستند. برخی از <Ltr>syscall</Ltr>های پرکاربرد لینوکس:
      </p>
      <table>
        <thead>
          <tr>
            <th><Ltr>System Call</Ltr></th>
            <th>کاربرد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>openat()</Ltr></td>
            <td>باز کردن فایل</td>
          </tr>
          <tr>
            <td><Ltr>read()</Ltr></td>
            <td>خواندن اطلاعات</td>
          </tr>
          <tr>
            <td><Ltr>write()</Ltr></td>
            <td>نوشتن اطلاعات</td>
          </tr>
          <tr>
            <td><Ltr>close()</Ltr></td>
            <td>بستن <Ltr>File Descriptor</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>fork()</Ltr></td>
            <td>ایجاد فرایند جدید</td>
          </tr>
          <tr>
            <td><Ltr>execve()</Ltr></td>
            <td>اجرای برنامهٔ جدید</td>
          </tr>
          <tr>
            <td><Ltr>mmap()</Ltr></td>
            <td>نگاشت حافظه</td>
          </tr>
          <tr>
            <td><Ltr>socket()</Ltr></td>
            <td>ایجاد <Ltr>Socket</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>connect()</Ltr></td>
            <td>برقراری ارتباط شبکه</td>
          </tr>
        </tbody>
      </table>
      <p>
        وقتی برنامه‌ای می‌خواهد فایلی را بخواند، معمولاً از این توالی استفاده
        می‌کند: باز کردن فایل با <Ltr>openat()</Ltr>، گرفتن{' '}
        <Ltr>File Descriptor</Ltr>، خواندن اطلاعات با <Ltr>read()</Ltr> و بستن
        فایل با <Ltr>close()</Ltr>:
      </p>
      <CodeBlock code={readSequence} language="bash" filename="terminal" />
      <p>
        این <Ltr>syscall</Ltr>ها نقطهٔ ارتباط برنامه با هسته‌اند. در نمودار
        تعاملی زیر یک برنامهٔ <Ltr>cat</Ltr> را می‌بینید که فایل{' '}
        <Ltr>/etc/hosts</Ltr> را باز می‌کند و می‌خواند. هر گام یک رویداد مشخص
        است؛ دقت کنید تا وقتی <Ltr>syscall</Ltr> اجرا نشده، هیچ کد هسته‌ای درگیر
        نیست.
      </p>
      <UserKernelSpaceExplainer />

      <h2>System Call چگونه اجرا می‌شود؟</h2>
      <p>
        <Ltr>System Call</Ltr> مانند فراخوانی یک تابع معمولی نیست. در یک
        فراخوانی تابع معمولی، اجرای برنامه در همان سطح دسترسی ادامه پیدا می‌کند؛
        اما در <Ltr>syscall</Ltr> باید کنترل اجرای پردازنده از{' '}
        <Ltr>User Mode</Ltr> به <Ltr>Kernel Mode</Ltr> منتقل شود. در معماری{' '}
        <Ltr>x86_64</Ltr> این مسیر را مرحله‌به‌مرحله می‌بینیم.
      </p>
      <p>
        <strong>مرحلهٔ اول، آماده‌سازی درخواست:</strong> برنامه شمارهٔ{' '}
        <Ltr>syscall</Ltr> و آرگومان‌هایش را در ثبات‌های مشخص پردازنده می‌گذارد.
        در <Ltr>ABI</Ltr> مربوط به <Ltr>Linux x86_64</Ltr>:
      </p>
      <table>
        <thead>
          <tr>
            <th>اطلاعات</th>
            <th><Ltr>Register</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>شمارهٔ <Ltr>System Call</Ltr></td>
            <td><Ltr>rax</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان اول</td>
            <td><Ltr>rdi</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان دوم</td>
            <td><Ltr>rsi</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان سوم</td>
            <td><Ltr>rdx</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان چهارم</td>
            <td><Ltr>r10</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان پنجم</td>
            <td><Ltr>r8</Ltr></td>
          </tr>
          <tr>
            <td>آرگومان ششم</td>
            <td><Ltr>r9</Ltr></td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>مرحلهٔ دوم، اجرای دستور syscall:</strong> پردازنده دستور ویژهٔ{' '}
        <Ltr>syscall</Ltr> را اجرا می‌کند و کنترل از سطح دسترسی{' '}
        <Ltr>User</Ltr> به <Ltr>Kernel</Ltr> منتقل می‌شود.
      </p>
      <p>
        <strong>مرحلهٔ سوم، ورود به Kernel:</strong> کد ورودی{' '}
        <Ltr>System Call</Ltr> در هسته اجرا می‌شود. پردازنده و کد هسته وضعیت لازم
        را ذخیره می‌کنند و اجرای کد در <Ltr>Kernel Stack</Ltr> همان thread ادامه
        پیدا می‌کند.
      </p>
      <p>
        <strong>مرحلهٔ چهارم، اجرای عملیات:</strong> هسته شمارهٔ{' '}
        <Ltr>syscall</Ltr> را بررسی می‌کند و مسیر اجرایی مربوط به آن را انتخاب
        می‌کند. برای مثال اگر درخواست <Ltr>read()</Ltr> باشد، مسیر مدیریت خواندن
        اطلاعات اجرا می‌شود و بخش‌هایی مانند <Ltr>VFS</Ltr>،{' '}
        <Ltr>Page Cache</Ltr> و درایور ذخیره‌سازی درگیر می‌شوند.
      </p>
      <p>
        <strong>مرحلهٔ پنجم، بازگشت نتیجه:</strong> پس از پایان عملیات، هسته
        نتیجه را آماده می‌کند و کنترل را به <Ltr>User Space</Ltr> برمی‌گرداند. در{' '}
        <Ltr>x86_64</Ltr> مقدار بازگشتی در <Ltr>rax</Ltr> قرار می‌گیرد.
      </p>
      <Callout variant="info" title="جزئیات ورود و خروج به معماری بستگی دارد">
        <p>
          جزئیات دقیق ورود و خروج از هسته به معماری پردازنده و نسخه و پیکربندی
          هسته بستگی دارد. در مسیر معمول <Ltr>x86_64</Ltr> از سازوکارهایی مانند{' '}
          <Ltr>syscall</Ltr> و <Ltr>sysret</Ltr> استفاده می‌شود.
        </p>
      </Callout>

      <h2>User Stack و Kernel Stack چه تفاوتی دارند؟</h2>
      <p>
        هر thread برای اجرای دستورات خود به پشته نیاز دارد. اما اجرای برنامه در{' '}
        <Ltr>User Space</Ltr> و اجرای کد هسته به یک پشتهٔ مشترک متکی نیستند؛ به
        همین دلیل هر thread علاوه بر <Ltr>User Stack</Ltr>، یک{' '}
        <Ltr>Kernel Stack</Ltr> هم دارد.
      </p>
      <p>
        <Ltr>User Stack</Ltr> در فضای آدرس مجازی <Ltr>User Space</Ltr> قرار
        دارد و برای نگهداری متغیرهای محلی، اطلاعات فراخوانی توابع، آدرس بازگشت
        توابع و مدیریت توابع تو در تو استفاده می‌شود. این پشته تحت کنترل برنامه
        است.
      </p>
      <p>
        <Ltr>Kernel Stack</Ltr> برای اجرای کدهای هسته هنگام پردازش درخواست‌های
        سیستم‌عامل استفاده می‌شود. وقتی برنامه‌ای یک <Ltr>System Call</Ltr>{' '}
        اجرا می‌کند، کد هسته برای انجام عملیات از <Ltr>Kernel Stack</Ltr> همان
        thread استفاده می‌کند.
      </p>
      <Callout variant="info" title="چرا دو پشتهٔ جدا داریم؟">
        <p>
          چون <Ltr>User Stack</Ltr> توسط برنامه قابل تغییر است و هسته نباید
          اجرای کد حساس خود را به حافظه‌ای بسپارد که برنامه بتواند آزادانه آن را
          دستکاری کند. بنابراین <Ltr>Kernel Stack</Ltr> بخشی از سازوکار جداسازی
          و محافظت از اجرای هسته است.
        </p>
      </Callout>

      <h2>Kernel چگونه از حافظهٔ User Space اطلاعات می‌گیرد؟</h2>
      <p>
        درخواست <Ltr>read()</Ltr> معمولاً سه آرگومان اصلی دارد:{' '}
        <Ltr>fd</Ltr> (شناسهٔ فایل)، <Ltr>buffer</Ltr> (آدرسی که داده باید در آن
        قرار بگیرد) و <Ltr>size</Ltr> (تعداد بایت‌های درخواستی). نکتهٔ مهم این
        است که <Ltr>buffer</Ltr> یک آدرس در فضای حافظهٔ <Ltr>User Space</Ltr>{' '}
        است.
      </p>
      <CodeBlock code="read(fd, buffer, size);" language="c" filename="signature" />
      <p>
        هسته نمی‌تواند بدون بررسی به هر آدرسی که برنامه ارائه می‌کند اعتماد کند.
        برای همین در مسیرهای انتقال داده بین دو فضا از توابعی مانند{' '}
        <Ltr>copy_from_user()</Ltr> (از <Ltr>User</Ltr> به{' '}
        <Ltr>Kernel</Ltr>) و <Ltr>copy_to_user()</Ltr> (از <Ltr>Kernel</Ltr> به{' '}
        <Ltr>User</Ltr>) استفاده می‌شود. هسته همچنین معتبر بودن دسترسی به حافظه
        را بررسی می‌کند؛ اگر آدرس نامعتبر باشد، عملیات می‌تواند با خطای{' '}
        <Ltr>EFAULT</Ltr> مواجه شود.
      </p>
      <p>
        برنامهٔ زیر عمداً یک آدرس نامعتبر را به <Ltr>read()</Ltr> می‌دهد:
      </p>
      <CodeBlock code={efaulDemo} language="c" filename="bad-read.c" />
      <CodeBlock code={efaulOutput} language="bash" filename="terminal" />
      <p>
        برنامه درخواست خواندن ۱۰ بایت را می‌دهد و آدرس <Ltr>0x1</Ltr> را به‌عنوان
        مقصد ارائه می‌کند. هسته نمی‌تواند داده را در این آدرس معتبر{' '}
        <Ltr>User Space</Ltr> قرار دهد، پس عملیات با خطای <Ltr>EFAULT</Ltr>{' '}
        مواجه می‌شود. مقدار <Ltr>errno=14</Ltr> همان <Ltr>Bad address</Ltr> است.
        نکتهٔ مهم این است که خطا به‌صورت کنترل‌شده به برنامه برگردانده می‌شود و
        هسته به‌خاطر یک آدرس نامعتبر در برنامه سقوط نمی‌کند.
      </p>

      <h2>چرا خطای یک برنامه کل سیستم را نمی‌اندازد؟</h2>
      <p>
        یکی از مهم‌ترین مزایای جداسازی، افزایش پایداری سیستم است. فرض کنید
        برنامه‌ای به‌اشتباه تلاش می‌کند در یک آدرس حافظهٔ غیرمجاز بنویسد:
      </p>
      <CodeBlock code={segfaultDemo} language="c" filename="crash.c" />
      <CodeBlock code={segfaultOutput} language="bash" filename="terminal" />
      <p>چه اتفاقی افتاد؟</p>
      <ol>
        <li>برنامه تلاش کرد به یک آدرس حافظهٔ غیرمجاز دسترسی پیدا کند.</li>
        <li>پردازنده یک <Ltr>Page Fault</Ltr> ایجاد کرد.</li>
        <li>کنترل به هسته منتقل شد تا خطای حافظه بررسی شود.</li>
        <li>
          هسته تشخیص داد دسترسی نامعتبر از <Ltr>User Space</Ltr> آمده است.
        </li>
        <li>سیگنال <Ltr>SIGSEGV</Ltr> به فرایند ارسال شد.</li>
        <li>
          فرایند متوقف شد، اما سایر فرایندهای سیستم به کار خود ادامه دادند.
        </li>
      </ol>
      <p>
        این نشان می‌دهد هسته می‌تواند بسیاری از خطاهای برنامه‌های{' '}
        <Ltr>User Space</Ltr> را در همان محدوده مهار کند. اما اگر خطا در خود
        هسته رخ دهد، وضعیت متفاوت است. هسته به منابع حساس دسترسی دارد و یک خطای
        جدی می‌تواند نتیجه‌ای مانند <Ltr>Kernel Oops</Ltr> یا{' '}
        <Ltr>Kernel Panic</Ltr> داشته باشد؛ در چنین حالتی ممکن است یک عملیات
        هسته متوقف شود، یک درایور از کار بیفتد، سیستم ناپایدار شود یا کل سیستم
        restart شود. به همین دلیل باگ‌های هسته معمولاً پیامدهای جدی‌تری نسبت به
        باگ‌های برنامه‌های معمولی دارند.
      </p>

      <h2>System Call را با strace ببینیم</h2>
      <p>
        ابزار <Ltr>strace</Ltr> یکی از ابزارهای مهم عیب‌یابی در لینوکس است که{' '}
        <Ltr>System Call</Ltr>های یک فرایند را نمایش می‌دهد. ابتدا مطمئن شوید
        نصب است:
      </p>
      <CodeBlock code="$ strace --version" language="bash" filename="terminal" />
      <p>حالا دستور زیر را اجرا کنید:</p>
      <CodeBlock code={straceDemo} language="bash" filename="terminal" />
      <p>این خروجی را بررسی کنیم:</p>
      <ul>
        <li>
          <strong>باز کردن فایل:</strong>{' '}
          <Ltr>openat(AT_FDCWD, "/etc/hosts", O_RDONLY) = 3</Ltr> یعنی برنامه
          درخواست باز کردن فایل را داده، هسته آن را باز کرده و{' '}
          <Ltr>File Descriptor</Ltr> شمارهٔ ۳ را برگردانده است.
        </li>
        <li>
          <strong>خواندن اطلاعات:</strong>{' '}
          <Ltr>read(3, "127.0.0.1 localhost\n", 4096) = 20</Ltr> یعنی برنامه از
          فایل شمارهٔ ۳ خوانده و در این مثال ۲۰ بایت دریافت کرده است.
        </li>
        <li>
          <strong>رسیدن به انتهای فایل:</strong> <Ltr>read(3, "", 4096) = 0</Ltr>{' '}
          یعنی مقدار صفر برگشته که نشان‌دهندهٔ رسیدن به <Ltr>EOF</Ltr> است.
        </li>
        <li>
          <strong>بستن فایل:</strong> <Ltr>close(3) = 0</Ltr> یعنی{' '}
          <Ltr>File Descriptor</Ltr> بسته شده است.
        </li>
      </ul>
      <p>
        هر یک از این <Ltr>syscall</Ltr>ها یک درخواست از <Ltr>User Space</Ltr> به{' '}
        <Ltr>Kernel Space</Ltr> است. نکتهٔ مهم این است که <Ltr>strace</Ltr>{' '}
        فراخوانی‌های سیستمی را نشان می‌دهد، نه تمام توابعی را که برنامه اجرا
        می‌کند؛ بسیاری از توابع کتابخانه‌ای اصلاً به <Ltr>System Call</Ltr> نیاز
        ندارند.
      </p>

      <h2>Page Cache و ارتباطش با Kernel Space</h2>
      <p>
        یکی از وظایف هسته مدیریت حافظه و افزایش کارایی عملیات ورودی و خروجی است.{' '}
        <Ltr>Page Cache</Ltr> بخشی از حافظهٔ سیستم است که هسته از آن برای نگهداری
        موقت دادهٔ فایل‌ها استفاده می‌کند. اگر دادهٔ موردنیاز در{' '}
        <Ltr>Page Cache</Ltr> نباشد، هسته آن را از فضای ذخیره‌سازی می‌خواند و
        صفحات فایل ممکن است در <Ltr>Page Cache</Ltr> باقی بمانند. خواندن دوبارهٔ
        همان فایل، وقتی داده هنوز در cache است، بدون مراجعهٔ مجدد به دیسک فیزیکی
        انجام می‌شود.
      </p>
      <p>
        برای دیدن این رفتار می‌توانید از دستور <Ltr>time</Ltr> استفاده کنید و
        بلافاصله همان دستور را دوباره اجرا کنید:
      </p>
      <CodeBlock code={cacheDemo} language="bash" filename="terminal" />
      <p>
        در بسیاری از شرایط اجرای دوم سریع‌تر است، چون بخش زیادی از دادهٔ فایل در{' '}
        <Ltr>Page Cache</Ltr> قرار دارد. البته این موضوع به اندازهٔ فایل، وضعیت
        cache، نوع ذخیره‌سازی و شرایط سیستم بستگی دارد و تضمینی نیست که اجرای دوم
        همیشه سریع‌تر باشد.
      </p>
      <Callout variant="tip" title="Page Cache متعلق به هسته است، نه یک فرایند">
        <p>
          برنامه‌ها برای خواندن عادی فایل از طریق <Ltr>read()</Ltr> داده را در
          buffer خودشان دریافت می‌کنند. روش‌هایی مانند <Ltr>mmap()</Ltr> هم وجود
          دارند که امکان نگاشت فایل به فضای آدرس مجازی فرایند را فراهم می‌کنند،
          اما <Ltr>Page Cache</Ltr> همچنان در حافظهٔ هسته است.
        </p>
      </Callout>

      <h2>مشاهدهٔ اطلاعات User Space و Kernel Space</h2>
      <p>
        لینوکس ابزارهای مختلفی برای مشاهدهٔ وضعیت فرایندها و اطلاعات حافظه در
        اختیار ما می‌گذارد. چند مورد کاربردی:
      </p>
      <CodeBlock code={toolsDemo} language="bash" filename="terminal" />
      <p>
        هر فرایند یک فضای آدرس مجازی دارد و <Ltr>/proc/&lt;pid&gt;/maps</Ltr>{' '}
        نگاشت‌های این فضا را نشان می‌دهد؛ بخش‌هایی مانند کد برنامه، حافظهٔ
        قابل‌خواندن و نوشتن، <Ltr>Stack</Ltr>، کتابخانه‌های اشتراکی و{' '}
        <Ltr>vvar</Ltr>:
      </p>
      <CodeBlock code={mapsDemo} language="bash" filename="terminal" />
      <p>
        توجه کنید که این فایل نگاشت‌های فضای آدرس مجازی فرایند را نشان می‌دهد، نه
        نقشهٔ کامل حافظهٔ هسته. برای دیدن وضعیت کلی حافظه و شاخص‌های cache از{' '}
        <Ltr>/proc/meminfo</Ltr> استفاده کنید، و برای دیدن پیام‌های هسته (از جمله
        درایورها، سخت‌افزار، خطاهای حافظه و <Ltr>Segmentation Fault</Ltr>ها) از{' '}
        <Ltr>dmesg</Ltr> استفاده کنید. در برخی توزیع‌ها برای مشاهدهٔ پیام‌های
        هسته به دسترسی <Ltr>root</Ltr> یا مجوزهای مشخص نیاز دارید.
      </p>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>«User Space یعنی برنامه هیچ دسترسی به سخت‌افزار ندارد»:</strong>{' '}
          برنامه دسترسی مستقیم ممتاز ندارد، اما می‌تواند از طریق{' '}
          <Ltr>System Call</Ltr> از خدمات هسته استفاده کند.
        </li>
        <li>
          <strong>«کاربر root در Kernel Space اجرا می‌شود»:</strong> خیر؛{' '}
          <Ltr>root</Ltr> بودن سطح مجوزها را تغییر می‌دهد، نه سطح اجرای کد در
          پردازنده.
        </li>
        <li>
          <strong>«System Call همان فراخوانی تابع معمولی است»:</strong> خیر؛{' '}
          <Ltr>System Call</Ltr> باعث انتقال کنترل از <Ltr>User Mode</Ltr> به{' '}
          <Ltr>Kernel Mode</Ltr> می‌شود و سربار مخصوص خود را دارد.
        </li>
        <li>
          <strong>«تمام توابع کتابخانه‌ای باعث اجرای System Call می‌شوند»:</strong>{' '}
          خیر؛ بسیاری از توابع در همان <Ltr>User Space</Ltr> اجرا می‌شوند و برخی
          هم از سازوکارهایی مانند <Ltr>vDSO</Ltr> استفاده می‌کنند.
        </li>
        <li>
          <strong>«اگر یک برنامه Crash کند، سیستم‌عامل هم Crash می‌کند»:</strong>{' '}
          در حالت معمول خیر؛ هسته خطای فرایند را مدیریت می‌کند و اجازه نمی‌دهد
          خرابی یک برنامه به سایر فرایندها سرایت کند.
        </li>
        <li>
          <strong>«تمام حافظهٔ سیستم در اختیار Kernel است»:</strong> خیر؛ هر
          فرایند فضای آدرس مجازی خودش را دارد و هسته هم فضای آدرس و ساختارهای
          حافظهٔ مخصوص خود را مدیریت می‌کند.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>User Space</Ltr> محیط اجرای برنامه‌های کاربردی است؛ برنامه‌هایی
        مانند <Ltr>Bash</Ltr>، <Ltr>Nginx</Ltr>، <Ltr>Python</Ltr> و{' '}
        <Ltr>PostgreSQL</Ltr> در این فضا اجرا می‌شوند و دسترسی مستقیمی به منابع
        حساس ندارند. <Ltr>Kernel Space</Ltr> محیط اجرای هسته است که مدیریت
        حافظه، زمان‌بندی فرایندها، فایل‌سیستم، شبکه و ارتباط با سخت‌افزار را بر
        عهده دارد.
      </p>
      <p>
        برنامه‌ها برای استفاده از خدمات هسته از <Ltr>System Call</Ltr> استفاده
        می‌کنند؛ این سازوکار یک مرز مشخص میان اجرای برنامه و عملیات هسته ایجاد
        می‌کند. این جداسازی امنیت سیستم را افزایش می‌دهد، از دسترسی مستقیم
        برنامه‌ها به منابع حساس جلوگیری می‌کند، اثر خطاهای برنامه‌ها را محدود
        نگه می‌دارد و یک رابط استاندارد برای ارتباط برنامه‌ها با سیستم‌عامل
        فراهم می‌کند. درک این مفاهیم برای ادامهٔ مسیر یادگیری لینوکس ضروری است؛
        چون موضوعاتی مانند <Ltr>Process Management</Ltr>،{' '}
        <Ltr>Memory Management</Ltr>، <Ltr>Namespace</Ltr>، <Ltr>Cgroup</Ltr> و
        کانتینرها همگی به نوعی با همین معماری ارتباط دارند.
      </p>

      <DeepDive title="جزئیات ABI، vDSO، KPTI و Kernel Stack">
        <DeepDiveSection title="System Call ABI در معماری x86_64">
          <p>
            <Ltr>ABI</Ltr> مخفف <Ltr>Application Binary Interface</Ltr> است و
            مجموعه‌ای از قراردادها را مشخص می‌کند که برنامه‌های کامپایل‌شده برای
            ارتباط با سیستم‌عامل باید رعایت کنند. در <Ltr>Linux x86_64</Ltr>{' '}
            قرارداد فراخوانی <Ltr>System Call</Ltr> به این شکل است:
          </p>
          <table>
            <thead>
              <tr>
                <th>مورد</th>
                <th><Ltr>Register</Ltr></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>شمارهٔ <Ltr>System Call</Ltr></td>
                <td><Ltr>rax</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان اول</td>
                <td><Ltr>rdi</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان دوم</td>
                <td><Ltr>rsi</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان سوم</td>
                <td><Ltr>rdx</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان چهارم</td>
                <td><Ltr>r10</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان پنجم</td>
                <td><Ltr>r8</Ltr></td>
              </tr>
              <tr>
                <td>آرگومان ششم</td>
                <td><Ltr>r9</Ltr></td>
              </tr>
              <tr>
                <td>مقدار بازگشتی</td>
                <td><Ltr>rax</Ltr></td>
              </tr>
            </tbody>
          </table>
          <p>
            در این معماری خطاهای <Ltr>System Call</Ltr> معمولاً به شکل مقادیر
            منفی در محدودهٔ مشخصی در <Ltr>rax</Ltr> برگردانده می‌شوند؛ مثلاً{' '}
            <Ltr>-14</Ltr> یعنی <Ltr>EFAULT</Ltr>. لایهٔ کتابخانه‌ای مانند{' '}
            <Ltr>glibc</Ltr> این مقادیر را به خروجی استاندارد برنامه تبدیل
            می‌کند و برای مثال <Ltr>errno</Ltr> را تنظیم می‌کند. به همین دلیل
            رفتار یک <Ltr>System Call</Ltr> در سطح هسته با تابعی که برنامه‌نویس
            در <Ltr>C</Ltr> فراخوانی می‌کند دقیقاً یکسان نیست.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="vDSO؛ وقتی System Call لازم نیست">
          <p>
            همهٔ درخواست‌های برنامه‌ها الزاماً به <Ltr>System Call</Ltr> منجر
            نمی‌شوند. برنامه‌ها به‌دفعات به اطلاعات زمان نیاز دارند و اگر هر بار
            برای دریافت زمان مجبور به ورود به هسته باشند، سربار غیرضروری ایجاد
            می‌شود. لینوکس برای این کار از <Ltr>vDSO</Ltr> یا{' '}
            <Ltr>Virtual Dynamic Shared Object</Ltr> استفاده می‌کند که بخشی از
            کد و داده را در فضای آدرس مجازی فرایند در اختیار برنامه می‌گذارد.
            برای مثال <Ltr>clock_gettime()</Ltr> در شرایط مناسب می‌تواند از طریق{' '}
            <Ltr>vDSO</Ltr> و بدون <Ltr>System Call</Ltr> کامل اجرا شود؛ اگر
            شرایط فراهم نباشد، مسیر جایگزین مبتنی بر <Ltr>System Call</Ltr>{' '}
            استفاده می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="KPTI و هزینهٔ عبور از مرز">
          <p>
            یکی از راهکارهای کاهش اثر حملاتی مانند <Ltr>Meltdown</Ltr> در لینوکس{' '}
            <Ltr>KPTI</Ltr> یا <Ltr>Kernel Page Table Isolation</Ltr> است. در
            برخی پیکربندی‌ها، <Ltr>KPTI</Ltr> باعث می‌شود نگاشت بخش عمده‌ای از
            حافظهٔ هسته هنگام اجرای برنامه‌های <Ltr>User Space</Ltr> از جدول
            صفحه‌های مورد استفادهٔ آن‌ها حذف شود. در نتیجه هنگام ورود به هسته و
            بازگشت به <Ltr>User Space</Ltr> ممکن است نیاز به تغییر جدول صفحه‌ها
            باشد. این کار لایهٔ امنیتی اضافه‌ای ایجاد می‌کند اما می‌تواند سربار
            عملکردی نیز داشته باشد. <Ltr>KPTI</Ltr> یک ویژگی وابسته به معماری،
            سخت‌افزار و پیکربندی هسته است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="اندازهٔ Kernel Stack">
          <p>
            هر thread در لینوکس <Ltr>Kernel Stack</Ltr> مخصوص خودش را دارد که
            برای اجرای کدهای هسته هنگام وقفه‌ها، <Ltr>System Call</Ltr>ها و سایر
            مسیرهای اجرایی استفاده می‌شود. اندازهٔ آن به معماری، نسخهٔ هسته و
            تنظیمات زمان ساخت بستگی دارد؛ برای مثال در <Ltr>x86_64</Ltr> معمولاً
            کوچک است (حدود ۱۶ کیلوبایت). چون فضای <Ltr>Kernel Stack</Ltr> محدود
            است، توسعه‌دهندگان هسته باید در استفاده از توابع بازگشتی و
            متغیرهای محلی بزرگ احتیاط کنند.
          </p>
        </DeepDiveSection>
      </DeepDive>
    </>
  )
}
