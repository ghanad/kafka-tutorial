import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { UserKernelSpaceExplainer } from '../../components/simulators/UserKernelSpaceExplainer'

const straceDemo = `$ strace -f -e trace=openat,read,close cat /etc/hosts
openat(AT_FDCWD, "/etc/hosts", O_RDONLY) = 3
read(3, "127.0.0.1\\tlocalhost\\n", 4096) = 22
read(3, "", 4096)                       = 0
close(3)                                = 0`

const mapsDemo = `$ cat /proc/$$/maps | head -n 4
55d4c1a00000-55d4c1a04000 r--p 00000000 08:01 1234567 /usr/bin/bash
55d4c1a04000-55d4c1a5b000 r-xp 00004000 08:01 1234567 /usr/bin/bash
7ffd3e2f1000-7ffd3e312000 rw-p 00000000 00:00 0      [stack]
7ffd3e3f8000-7ffd3e3fc000 r--p 00000000 00:00 0      [vvar]`

const efaulDemo = `#include <errno.h>
#include <stdio.h>
#include <string.h>
#include <unistd.h>

int main(void) {
    char *bad = (char *)0x1;
    ssize_t n = read(0, bad, 10);
    printf("read=%zd errno=%d (%s)\\n", n, errno, strerror(errno));
    return 0;
}`

const efaulOutput = `$ gcc bad-read.c -o bad-read && ./bad-read
read=-1 errno=14 (Bad address)`

const segfaultDemo = `$ ./crash
Segmentation fault (core dumped)

$ dmesg | tail -n 1
[ 1234.567890] crash[4242]: segfault at 0 ip 0000000000401136 sp 00007ffd3e2f1a20 error 6 in crash[401000+1000]`

const cacheDemo = `# اجرای اول: داده از دیسک خوانده می‌شود
$ time cat /var/log/syslog > /dev/null
real    0m0.412s

# اجرای دوم: همان فایل در page cache است
$ time cat /var/log/syslog > /dev/null
real    0m0.008s`

const toolsDemo = `# فراخوانی‌های سیستمی یک برنامه و زمان صرف‌شده در هر کدام
$ strace -c -f ls

# نقشهٔ حافظهٔ user space یک فرایند
$ cat /proc/$$/maps | head

# وضعیت page cache در سطح سیستم
$ grep -E 'MemTotal|MemFree|Cached' /proc/meminfo

# دیدن پیام‌های هسته، از جمله segfaultها
$ dmesg -w`

export function LinuxUserKernelSpaceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هر برنامه‌ای که در لینوکس اجرا می‌کنید، در یکی از دو دنیای مشخص زندگی
        می‌کند: <Ltr>user space</Ltr> یا <Ltr>kernel space</Ltr>. مرز این دو
        دنیا فقط یک اصطلاح نیست؛ یک مرز سخت‌افزاری و امنیتی است که تعیین می‌کند
        کد شما به چه چیزی دسترسی دارد و چه زمانی باید از هسته کمک بگیرد. در این
        درس می‌بینیم یک <Ltr>system call</Ltr> دقیقاً از کجا شروع می‌شود، در
        هسته چه مسیری طی می‌کند، و چرا خراب شدن یک برنامه معمولاً کل سیستم را
        نمی‌اندازد.
      </p>

      <h2>دو دنیا روی یک هسته</h2>
      <p>
        برنامه‌های معمولی، کتابخانه‌ها، پوسته و حتی سرویس‌هایی که با{' '}
        <Ltr>root</Ltr> اجرا می‌شوند، همه در <Ltr>user space</Ltr> هستند. کد
        آن‌ها در سطح دسترسی <Ltr>ring 3</Ltr> پردازنده اجرا می‌شود: می‌توانند
        حافظهٔ خودشان را بخوانند و بنویسند، اما نمی‌توانند مستقیم به دیسک، کارت
        شبکه، حافظهٔ هسته یا ثبات‌های حساس پردازنده دست بزنند.
      </p>
      <p>
        <Ltr>kernel space</Ltr> دنیای کد هسته است: زمان‌بند، مدیریت حافظه،{' '}
        <Ltr>VFS</Ltr>، درایورها، پشتهٔ شبکه و <Ltr>system call</Ltr>ها. این کد
        در <Ltr>ring 0</Ltr> اجرا می‌شود و به همهٔ سخت‌افزار و حافظه دسترسی دارد.
        جدول زیر تفاوت عملی این دو را خلاصه می‌کند:
      </p>
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th><Ltr>user space</Ltr></th>
            <th><Ltr>kernel space</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>سطح دسترسی CPU</td>
            <td><Ltr>ring 3</Ltr></td>
            <td><Ltr>ring 0</Ltr></td>
          </tr>
          <tr>
            <td>دسترسی به سخت‌افزار</td>
            <td>فقط غیرمستقیم، با <Ltr>syscall</Ltr></td>
            <td>مستقیم</td>
          </tr>
          <tr>
            <td>دسترسی به حافظهٔ هسته</td>
            <td>ندارد</td>
            <td>دارد</td>
          </tr>
          <tr>
            <td>خطا در کد</td>
            <td>معمولاً فقط همان فرایند می‌میرد</td>
            <td>می‌تواند کل سیستم را از کار بیندازد</td>
          </tr>
          <tr>
            <td>نمونه</td>
            <td><Ltr>bash</Ltr>، <Ltr>nginx</Ltr>، <Ltr>python</Ltr></td>
            <td>درایور دیسک، <Ltr>VFS</Ltr>، زمان‌بند</td>
          </tr>
        </tbody>
      </table>
      <Callout variant="warning" title="root بودن شما را به kernel space نمی‌برد">
        <p>
          یک برنامهٔ <Ltr>root</Ltr> در <Ltr>user space</Ltr> اجرا می‌شود و
          همچنان <Ltr>ring 3</Ltr> است. <Ltr>root</Ltr> فقط اجازهٔ صدا زدن
          <Ltr>syscall</Ltr>های بیشتری را دارد یا بررسی‌های مجوز هسته را رد
          می‌کند؛ اما کد برنامه هنوز نمی‌تواند مستقیم به حافظهٔ هسته یا
          سخت‌افزار دست بزند.
        </p>
      </Callout>
      <p>
        در نمودار تعاملی زیر یک برنامهٔ <Ltr>cat</Ltr> را می‌بینید که فایل{' '}
        <Ltr>/etc/hosts</Ltr> را باز می‌کند و می‌خواند. هر گام یک رویداد مشخص
        است؛ دقت کنید که تا وقتی <Ltr>syscall</Ltr> اجرا نشده، هیچ کد هسته‌ای
        درگیر نیست.
      </p>
      <UserKernelSpaceExplainer />

      <h2>مرز را در عمل ببینید</h2>
      <p>
        بهترین راه دیدن مرز، <Ltr>strace</Ltr> است. این ابزار هر{' '}
        <Ltr>system call</Ltr> را با آرگومان‌ها و مقدار برگشتی نشان می‌دهد.
        مثلاً وقتی <Ltr>cat</Ltr> فایل <Ltr>/etc/hosts</Ltr> را می‌خواند:
      </p>
      <CodeBlock code={straceDemo} language="bash" filename="terminal" />
      <p>
        خط اول یک <Ltr>openat</Ltr> است که <Ltr>fd=3</Ltr> برمی‌گرداند. خط دوم
        با <Ltr>read</Ltr> محتوای فایل را در یک buffer می‌خواهد و{' '}
        <Ltr>22</Ltr> بایت می‌گیرد. خط سوم دوباره <Ltr>read</Ltr> می‌زند و{' '}
        <Ltr>0</Ltr> می‌گیرد؛ یعنی به انتهای فایل رسیده است. خط آخر{' '}
        <Ltr>close</Ltr> است. هر خط، یک گذر کامل از مرز{' '}
        <Ltr>user/kernel</Ltr> است.
      </p>
      <p>
        اگر بخواهید ببینید حافظهٔ یک فرایند در <Ltr>user space</Ltr> چه شکلی
        است، <Ltr>/proc/&lt;pid&gt;/maps</Ltr> را بخوانید:
      </p>
      <CodeBlock code={mapsDemo} language="bash" filename="terminal" />
      <p>
        این فهرست فقط نگاشت‌های <Ltr>user space</Ltr> را نشان می‌دهد: کد برنامه،
        کتابخانه‌ها، پشته و <Ltr>vvar</Ltr>. حافظهٔ هسته در این نقشه نیست، چون
        فرایند اصلاً اجازهٔ دیدن آن را ندارد.
      </p>

      <h2>مسیر یک system call</h2>
      <p>
        یک <Ltr>syscall</Ltr> شبیه صدا زدن یک تابع معمولی نیست. مراحل زیر را
        در نظر بگیرید:
      </p>
      <ol>
        <li>
          برنامه شمارهٔ <Ltr>syscall</Ltr> را در ثبات <Ltr>rax</Ltr> و
          آرگومان‌ها را در ثبات‌های دیگر می‌گذارد.
        </li>
        <li>
          دستور <Ltr>syscall</Ltr> اجرا می‌شود و پردازنده از <Ltr>ring 3</Ltr>{' '}
          به <Ltr>ring 0</Ltr> می‌رود.
        </li>
        <li>
          هسته روی <Ltr>kernel stack</Ltr> همان فرایند بالا می‌آید؛ نه روی پشتهٔ
          <Ltr>user space</Ltr>.
        </li>
        <li>
          شمارهٔ فراخوانی در <Ltr>sys_call_table</Ltr> جست‌وجو می‌شود و تابع
          هستهٔ مربوطه اجرا می‌شود.
        </li>
        <li>
          هسته ورودی‌های <Ltr>user</Ltr> را اعتبارسنجی می‌کند؛ مثلاً pointer
          مسیر فایل با <Ltr>copy_from_user</Ltr> کپی می‌شود.
        </li>
        <li>
          عملیات واقعی انجام می‌شود: <Ltr>VFS</Ltr>، <Ltr>page cache</Ltr>،
          درایور یا پشتهٔ شبکه.
        </li>
        <li>
          نتیجه در <Ltr>rax</Ltr> قرار می‌گیرد و با <Ltr>sysret</Ltr> به{' '}
          <Ltr>ring 3</Ltr> برمی‌گردیم.
        </li>
      </ol>
      <Callout variant="info" title="چرا kernel stack جداست؟">
        <p>
          پشتهٔ <Ltr>user space</Ltr> در حافظه‌ای است که برنامه می‌تواند آزادانه
          آن را تغییر دهد. اگر هسته روی همان پشته اجرا می‌شد، یک برنامهٔ خراب یا
          مخرب می‌توانست داده‌های هسته را دستکاری کند. به همین دلیل هر thread یک{' '}
          <Ltr>kernel stack</Ltr> جداگانه دارد.
        </p>
      </Callout>

      <h2>copy_from_user و copy_to_user</h2>
      <p>
        هسته هیچ‌وقت به pointerهای <Ltr>user space</Ltr> اعتماد نمی‌کند. اگر
        برنامه بگوید «این آدرس را بخوان»، هسته اول بررسی می‌کند که آدرس واقعاً
        داخل حافظهٔ همان فرایند باشد. برای انتقال داده بین دو فضا از توابع
        <Ltr>copy_from_user</Ltr> و <Ltr>copy_to_user</Ltr> استفاده می‌شود.
      </p>
      <p>
        اگر آدرس نامعتبر باشد، به‌جای اینکه هسته سقوط کند، یک خطای کنترل‌شده
        برمی‌گردد. برنامهٔ زیر عمداً یک آدرس نامعتبر به <Ltr>read</Ltr> می‌دهد:
      </p>
      <CodeBlock code={efaulDemo} language="c" filename="bad-read.c" />
      <CodeBlock code={efaulOutput} language="bash" filename="terminal" />
      <p>
        مقدار <Ltr>errno=14</Ltr> همان <Ltr>EFAULT</Ltr> است؛ یعنی{' '}
        <Ltr>Bad address</Ltr>. برنامه خطا را می‌بیند، اما سیستم سالم می‌ماند.
        این دقیقاً همان مرز امنیتی است که در نمودار بالا دیدید.
      </p>

      <h2>چرا خطای یک برنامه کل سیستم را نمی‌اندازد</h2>
      <p>
        فرض کنید یک برنامهٔ <Ltr>C</Ltr> به آدرس <Ltr>0x0</Ltr> بنویسد. پردازنده
        یک <Ltr>page fault</Ltr> می‌دهد و کنترل به هسته می‌رسد. هسته بررسی
        می‌کند که خطا از <Ltr>user space</Ltr> آمده است؛ پس به فرایند سیگنال{' '}
        <Ltr>SIGSEGV</Ltr> می‌فرستد. فقط همان فرایند می‌میرد و بقیهٔ سیستم به کار
        خود ادامه می‌دهد.
      </p>
      <CodeBlock code={segfaultDemo} language="bash" filename="terminal" />
      <p>
        خط <Ltr>dmesg</Ltr> نشان می‌دهد هسته خطا را ثبت کرده است: آدرس خطا،{' '}
        <Ltr>instruction pointer</Ltr> و نام برنامه. اگر همین نوع خطا داخل خود
        هسته رخ دهد، نتیجه متفاوت است و می‌تواند <Ltr>oops</Ltr> یا{' '}
        <Ltr>kernel panic</Ltr> شود؛ چون آن‌جا دیگر مرزی وجود ندارد که خطا را
        مهار کند.
      </p>

      <h2>page cache؛ چرا خواندن دوم سریع‌تر است</h2>
      <p>
        وقتی فایلی را می‌خوانید، داده در <Ltr>page cache</Ltr> که بخشی از حافظهٔ
        هسته است نگه داشته می‌شود. خواندن بعدی همان فایل به دیسک نمی‌رود؛ هسته
        داده را از حافظهٔ خودش با <Ltr>copy_to_user</Ltr> به buffer برنامه کپی
        می‌کند. به همین دلیل اجرای دوم یک دستور معمولاً بسیار سریع‌تر است:
      </p>
      <CodeBlock code={cacheDemo} language="bash" filename="terminal" />
      <p>
        اعداد بالا نمونه‌اند و به دیسک و اندازهٔ فایل بستگی دارند؛ مهم این است که
        بار دوم مسیر دیسک حذف می‌شود. <Ltr>page cache</Ltr> مال برنامه نیست و
        برنامه نمی‌تواند مستقیم آن را بخواند؛ همیشه یک کپی در مرز انجام می‌شود.
      </p>

      <h2>ابزارهای مشاهده</h2>
      <p>
        برای بررسی رفتار واقعی مرز <Ltr>user/kernel</Ltr> این ابزارها کافی‌اند:
      </p>
      <CodeBlock code={toolsDemo} language="bash" filename="terminal" />
      <ul>
        <li>
          <Ltr>strace</Ltr>: فراخوانی‌های سیستمی و خطاهای آن‌ها.
        </li>
        <li>
          <Ltr>/proc/&lt;pid&gt;/maps</Ltr>: نقشهٔ حافظهٔ <Ltr>user space</Ltr>.
        </li>
        <li>
          <Ltr>/proc/meminfo</Ltr>: وضعیت حافظه و <Ltr>page cache</Ltr>.
        </li>
        <li>
          <Ltr>dmesg</Ltr>: پیام‌های هسته، از جمله <Ltr>segfault</Ltr> و خطاهای
          درایور.
        </li>
      </ul>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>«user space یعنی بدون دسترسی به سخت‌افزار»:</strong> دسترسی
          مستقیم ندارد، اما با <Ltr>syscall</Ltr> می‌تواند از هسته بخواهد هر
          کاری را انجام دهد.
        </li>
        <li>
          <strong>«syscall مثل یک تابع معمولی است»:</strong> هر فراخوانی تغییر
          حلقهٔ CPU، ذخیره و بازیابی وضعیت و بررسی ورودی دارد؛ رایگان نیست.
        </li>
        <li>
          <strong>«root یعنی kernel space»:</strong> نه؛ برنامهٔ{' '}
          <Ltr>root</Ltr> هنوز در <Ltr>ring 3</Ltr> است.
        </li>
        <li>
          <strong>«kernel space همیشه امن است»:</strong> نه؛ باگ در هسته به کل
          سیستم دسترسی دارد و خطرناک‌تر است.
        </li>
        <li>
          <strong>«page cache مال برنامه است»:</strong> نه؛ در حافظهٔ هسته است و
          داده با کپی به برنامه می‌رسد.
        </li>
        <li>
          <strong>«null pointer کل سیستم را می‌اندازد»:</strong> نه؛ هسته خطای
          فرایند را مهار می‌کند و <Ltr>SIGSEGV</Ltr> می‌فرستد.
        </li>
      </ul>

      <DeepDive title="جزئیات ABI، vDSO و جداسازی صفحه‌ها">
        <DeepDiveSection title="قرارداد ثبات‌ها در x86_64">
          <p>
            شمارهٔ <Ltr>syscall</Ltr> در <Ltr>rax</Ltr> است و آرگومان‌ها به
            ترتیب در <Ltr>rdi</Ltr>، <Ltr>rsi</Ltr>، <Ltr>rdx</Ltr>،{' '}
            <Ltr>r10</Ltr>، <Ltr>r8</Ltr> و <Ltr>r9</Ltr> قرار می‌گیرند. مقدار
            برگشتی هم در <Ltr>rax</Ltr> است. خطاها به‌صورت عدد منفی برمی‌گردند؛
            مثلاً <Ltr>-14</Ltr> یعنی <Ltr>EFAULT</Ltr>. دستور{' '}
            <Ltr>syscall</Ltr> ثبات‌های <Ltr>rcx</Ltr> و <Ltr>r11</Ltr> را هم
            تغییر می‌دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="vDSO؛ وقتی syscall لازم نیست">
          <p>
            بعضی فراخوانی‌های پرتکرار مثل <Ltr>clock_gettime</Ltr> و{' '}
            <Ltr>gettimeofday</Ltr> از طریق <Ltr>vDSO</Ltr> در خود{' '}
            <Ltr>user space</Ltr> اجرا می‌شوند. هسته یک صفحهٔ حافظهٔ فقط‌خواندنی
            در اختیار برنامه می‌گذارد که کد و دادهٔ لازم را دارد؛ بنابراین خواندن
            زمان نیازی به تغییر حلقهٔ CPU ندارد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="KPTI و هزینهٔ عبور از مرز">
          <p>
            در سیستم‌های امروزی، صفحه‌های حافظهٔ هسته در حالت{' '}
            <Ltr>user</Ltr> معمولاً از جدول صفحه‌های فرایند حذف می‌شوند (
            <Ltr>KPTI</Ltr>). هنگام <Ltr>syscall</Ltr>، هسته باید جدول صفحه‌ها
            را عوض کند و برگرداند. این کار امنیت را بیشتر می‌کند، اما هر عبور از
            مرز کمی گران‌تر می‌شود؛ به همین دلیل کاهش تعداد <Ltr>syscall</Ltr>ها
            در برنامه‌های حساس به کارایی مهم است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="kernel stack و خوابیدن فرایند">
          <p>
            هر thread در <Ltr>x86_64</Ltr> یک <Ltr>kernel stack</Ltr> کوچک
            (معمولاً ۱۶ کیلوبایت) دارد. کد هسته روی آن اجرا می‌شود و اگر فرایند
            برای <Ltr>I/O</Ltr> بخوابد، وضعیتش همین‌جا ذخیره می‌شود. استفادهٔ
            زیاد از پشته یا خوابیدن در Context نامناسب می‌تواند باعث خرابی هسته
            شود؛ به همین دلیل کد هسته با کد <Ltr>user space</Ltr> قواعد متفاوتی
            دارد.
          </p>
        </DeepDiveSection>
      </DeepDive>
    </>
  )
}
