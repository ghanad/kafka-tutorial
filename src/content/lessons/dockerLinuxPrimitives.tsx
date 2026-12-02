import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { LinuxPrimitivesExplainer } from '../../components/simulators/LinuxPrimitivesExplainer'

const namespaceDemo = `# هر کانتینر یک PID namespace جدا دارد
$ docker run --rm alpine ps aux
PID   USER     TIME  COMMAND
    1 root      0:00 ps aux

# از دید میزبان همان فرایند یک PID معمولی است
$ ps aux | grep "sleep"
root  4242  ...  sleep 1000

# namespaceهای یک فرایند روی میزبان قابل دیدن است
$ ls -l /proc/4242/ns
lrwxrwxrwx ... net -> net:[4026532504]
lrwxrwxrwx ... pid -> pid:[4026532507]
lrwxrwxrwx ... mnt -> mnt:[4026532501]
lrwxrwxrwx ... uts -> uts:[4026532503]`

const cgroupDemo = `# محدود کردن حافظه، CPU و تعداد فرایندهای یک کانتینر
$ docker run --rm \\
    --memory 256m \\
    --cpus 1.5 \\
    --pids-limit 256 \\
    alpine sh -c "echo limited"

# سقف حافظه در cgroup قابل مشاهده است
$ docker inspect -f '{{.HostConfig.Memory}}' <container>
268435456

# مصرف زندهٔ منابع
$ docker stats --no-stream`

const overlayDemo = `# مسیر لایه‌های یک کانتینر روی میزبان (درایور overlay2)
$ ls /var/lib/docker/overlay2/<id>
diff  link  lower  merged  work

# diff   = لایهٔ قابل نوشتن همین کانتینر (upperdir)
# lower  = فهرست لایه‌های فقط‌خواندنی ایمیج (lowerdir)
# merged = فیوزشدن همهٔ لایه‌ها؛ همان چیزی که برنامه می‌بیند

# یک فایل مشترک را روی میزبان و داخل کانتینر مقایسه کنید
$ ls -i /var/lib/docker/overlay2/<id>/diff/etc/hostname
$ docker exec <container> ls -i /etc/hostname`

export function DockerLinuxPrimitivesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کانتینر یک فناوری جادویی جدا نیست؛ ترکیبی هوشمندانه از سه امکان قدیمی
        لینوکس است. اگر این سه را بشناسید، رفتار عجیب کانتینرها دیگر مرموز
        نیست. در این درس <Ltr>Namespaces</Ltr>، <Ltr>Cgroups</Ltr> و{' '}
        <Ltr>Union File System</Ltr> را می‌بینیم و نقش هرکدام را روشن می‌کنیم.
        این سه با هم تفاوت بین «یک فرایند روی سرور» و «یک کانتینر» را می‌سازند.
      </p>

      <h2>تصویر بزرگ: کانتینر = فرایند + سه امکان هسته</h2>
      <p>
        وقتی <Ltr>docker run</Ltr> می‌زنید، Docker یک فرایند جدید روی همان هستهٔ
        میزبان اجرا می‌کند. آن‌چه این فرایند را «کانتینر» می‌کند، سه سازوکار
        هستهٔ لینوکس است که هرکدام یک مشکل جدا را حل می‌کند:
      </p>
      <table>
        <thead>
          <tr>
            <th>سازوکار</th>
            <th>چه کاری می‌کند</th>
            <th>اگر نبود چه می‌شد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Namespace</Ltr></td>
            <td>دید فرایند را جدا می‌کند: فرایند، شبکه و فایل‌سیستم خودش را می‌بیند</td>
            <td>فرایند همهٔ فرایندها و منابع میزبان را می‌دید و با آن‌ها تداخل می‌کرد</td>
          </tr>
          <tr>
            <td><Ltr>Cgroup</Ltr></td>
            <td>مصرف منابع را محدود و اندازه‌گیری می‌کند</td>
            <td>یک کانتینر معیوب می‌توانست کل <Ltr>CPU</Ltr> و حافظهٔ میزبان را بخورد</td>
          </tr>
          <tr>
            <td><Ltr>Union File System</Ltr></td>
            <td>فایل‌سیستم را از لایه‌های مشترک و یک لایهٔ قابل نوشتن می‌سازد</td>
            <td>هر کانتینر باید نسخهٔ کامل و مستقل ایمیج را روی دیسک نگه می‌داشت</td>
          </tr>
        </tbody>
      </table>
      <p>
        در نمودار تعاملی زیر همین مسیر را گام‌به‌گام ببینید: با یک فرایند ساده
        شروع می‌کنیم و هر گام یکی از این سه سازوکار را روشن می‌کند. نمای میزبان
        و نمای کانتینر را کنار هم می‌بینید تا اثر هر گام مشخص شود.
      </p>
      <LinuxPrimitivesExplainer />

      <h2>Namespace: جداسازی دید</h2>
      <p>
        <Ltr>Namespace</Ltr> کاری می‌کند که یک فرایند، بخشی از سیستم را نبیند.
        فرایند داخل کانتینر فکر می‌کند تنها فرایند سیستم است، شبکهٔ خودش را دارد
        و نام میزبان خودش را می‌بیند. اما این فقط تغییر دید است؛ همه چیز روی
        همان هسته اجرا می‌شود و هیچ سیستم‌عاملی بوت نمی‌شود.
      </p>
      <p>
        یک قیاس ساده: دو نفر در دو اتاق با پنجره‌های مات نشسته‌اند. هر کدام فقط
        اتاق خودش را می‌بیند و فکر می‌کند تنها در ساختمان است؛ اما ساختمان و
        سیستم گرمایشی یکی است. <Ltr>Namespace</Ltr> همان دیوارهای مات است: دید
        را می‌بندد، نه منابع را جدا می‌کند.
      </p>
      <CodeBlock code={namespaceDemo} language="bash" filename="terminal" />
      <p>
        در خروجی اول، <Ltr>ps</Ltr> داخل کانتینر فقط فرایندهای همان کانتینر را
        می‌بیند و همان فرایند <Ltr>PID 1</Ltr> است. از دید میزبان اما همان
        فرایند یک <Ltr>PID</Ltr> معمولی است. انواع مهم <Ltr>Namespace</Ltr>{' '}
        این‌ها هستند:
      </p>
      <table>
        <thead>
          <tr>
            <th>Namespace</th>
            <th>چه چیزی را جدا می‌کند</th>
            <th>نمونهٔ اثر</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>pid</Ltr></td>
            <td>فهرست فرایندها؛ فرایند اول کانتینر <Ltr>PID 1</Ltr> می‌شود</td>
            <td>داخل کانتینر <Ltr>ps aux</Ltr> فقط ۲ خط دارد</td>
          </tr>
          <tr>
            <td><Ltr>net</Ltr></td>
            <td>کارت شبکه، آدرس IP، جدول مسیریابی و پورت‌ها</td>
            <td>پورت <Ltr>80</Ltr> دو کانتینر با هم تداخل ندارد</td>
          </tr>
          <tr>
            <td><Ltr>mnt</Ltr></td>
            <td>نقاط اتصال فایل‌سیستم و ریشهٔ آن</td>
            <td>داخل کانتینر <Ltr>/</Ltr> همان لایه‌های ایمیج است</td>
          </tr>
          <tr>
            <td><Ltr>uts</Ltr></td>
            <td>نام میزبان و دامنه</td>
            <td><Ltr>hostname</Ltr> داخل کانتینر شناسهٔ کانتینر است</td>
          </tr>
          <tr>
            <td><Ltr>ipc</Ltr></td>
            <td>حافظهٔ مشترک و صف پیام بین فرایندها</td>
            <td>دو کانتینر حافظهٔ مشترک هم را نمی‌بینند</td>
          </tr>
          <tr>
            <td><Ltr>user</Ltr></td>
            <td>نگاشت شناسهٔ کاربران و گروه‌ها</td>
            <td><Ltr>root</Ltr> داخل کانتینر روی میزبان کاربر عادی است</td>
          </tr>
        </tbody>
      </table>
      <p>
        نکتهٔ مهم این است که <Ltr>PID 1</Ltr> بودن مسئولیت دارد: فرایند اول
        باید فرایندهای یتیم را جمع کند و سیگنال‌ها را درست بپذیرد. برنامه‌ای که
        برای <Ltr>PID 1</Ltr> نوشته نشده باشد، می‌تواند سیگنال <Ltr>SIGTERM</Ltr>{' '}
        را نادیده بگیرد و باعث شود <Ltr>docker stop</Ltr> ده ثانیه معطل بماند.
        به همین دلیل گاهی از <Ltr>--init</Ltr> یا <Ltr>tini</Ltr> استفاده
        می‌کنیم.
      </p>
      <Callout variant="tip" title="همهٔ کانتینرها یک namespace ندارند">
        می‌توانید عمداً یک namespace را به اشتراک بگذارید. مثلاً{' '}
        <Ltr>--network host</Ltr> کانتینر را در شبکهٔ میزبان قرار می‌دهد و{' '}
        <Ltr>--pid host</Ltr> آن را در فضای <Ltr>PID</Ltr> میزبان. این کار سرعت
        و سادگی می‌آورد، اما جداسازی را کم می‌کند؛ آگاهانه انتخاب کنید.
      </Callout>

      <DeepDive title="جزئیات فنی: دیدن و ورود به namespaceها">
        <DeepDiveSection title="namespaceها کجا زندگی می‌کنند؟">
          <p>
            هر namespace یک شناسهٔ عددی دارد و برای هر فرایند زیر{' '}
            <Ltr>/proc/&lt;pid&gt;/ns/</Ltr> قابل مشاهده است. اگر دو فرایند به
            یک عدد اشاره کنند، در namespace مشترک‌اند. دستور <Ltr>lsns</Ltr> هم
            فهرست همهٔ namespaceهای سیستم را نشان می‌دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="ساخت دستی و ورود به آن">
          <p>
            با <Ltr>unshare --pid --fork --mount-proc bash</Ltr> می‌توانید بدون
            Docker یک namespace بسازید و رفتار آن را ببینید. از سمت مقابل،{' '}
            <Ltr>nsenter</Ltr> اجازه می‌دهد داخل namespaceهای یک فرایند موجود
            وارد شوید. <Ltr>docker exec</Ltr> هم عملاً همین کار را می‌کند: از
            طریق <Ltr>containerd</Ltr> و <Ltr>runc</Ltr> در همان namespaceهای
            کانتینر اجرا می‌شود، نه روی میزبان.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="قیاس با دستور debug">
          <p>
            اگر کانتینر درست بالا نیامد، می‌توانید با{' '}
            <Ltr>docker run --rm -it --pid=container:&lt;id&gt; --net=container:&lt;id&gt; alpine sh</Ltr>{' '}
            یک کانتینر عیب‌یابی بسازید که دقیقاً همان namespaceها را می‌بیند.
            این کار برای <Ltr>tcpdump</Ltr> و بررسی شبکه بسیار رایج است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>Cgroup: محدودسازی منابع</h2>
      <p>
        <Ltr>Namespace</Ltr> فقط دید را جدا می‌کند و جلوی مصرف بی‌رویهٔ منابع را
        نمی‌گیرد. اگر یک کانتینر بی‌نهایت حافظه بخواهد، بدون محدودیت می‌تواند
        کل ماشین را از کار بیندازد. <Ltr>Cgroup</Ltr> (<Ltr>Control Group</Ltr>)
        مصرف <Ltr>CPU</Ltr>، حافظه، دیسک و شبکه را برای یک گروه از فرایندها
        محدود و اندازه‌گیری می‌کند.
      </p>
      <CodeBlock code={cgroupDemo} language="bash" filename="terminal" />
      <p>
        در این مثال کانتینر حداکثر ۲۵۶ مگابایت حافظه، ۱.۵ هستهٔ <Ltr>CPU</Ltr>{' '}
        و ۲۵۶ فرایند در اختیار دارد. اگر از حافظه بیشتر استفاده کند، هستهٔ
        لینوکس آن را با <Ltr>OOM killer</Ltr> متوقف می‌کند و کانتینر با کد
        خروج <Ltr>137</Ltr> (همان <Ltr>128 + 9</Ltr>) می‌میرد. همین سازوکار است
        که تراکم امن ده‌ها کانتینر روی یک ماشین را ممکن می‌کند.
      </p>
      <table>
        <thead>
          <tr>
            <th>گزینه</th>
            <th>چه چیزی را محدود می‌کند</th>
            <th>سخت یا نرم</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>--memory</Ltr></td>
            <td>سقف حافظه؛ عبور از آن یعنی <Ltr>OOM kill</Ltr></td>
            <td>سخت</td>
          </tr>
          <tr>
            <td><Ltr>--memory-reservation</Ltr></td>
            <td>مرز نرم؛ فقط زیر فشار حافظه اعمال می‌شود</td>
            <td>نرم</td>
          </tr>
          <tr>
            <td><Ltr>--cpus</Ltr></td>
            <td>سهم <Ltr>CPU</Ltr>؛ مثلاً <Ltr>1.5</Ltr> یعنی یک‌ونیم هسته</td>
            <td>سخت</td>
          </tr>
          <tr>
            <td><Ltr>--cpu-shares</Ltr></td>
            <td>وزن نسبی بین کانتینرها؛ فقط هنگام رقابت اثر دارد</td>
            <td>نرم</td>
          </tr>
          <tr>
            <td><Ltr>--pids-limit</Ltr></td>
            <td>سقف تعداد فرایندها؛ جلوی <Ltr>fork bomb</Ltr> را می‌گیرد</td>
            <td>سخت</td>
          </tr>
        </tbody>
      </table>
      <Callout variant="warning" title="محدودیت نگذاشتن، «بی‌خطر» نیست">
        اگر <Ltr>--memory</Ltr> تعیین نکنید، کانتینر می‌تواند تا سقف حافظهٔ
        میزبان بالا برود. روی یک سرور مشترک، یک کانتینر نشتی‌دار می‌تواند
        بقیهٔ سرویس‌ها را با <Ltr>OOM</Ltr> از پا دربیاورد. حداقل برای حافظه
        سقف بگذارید.
      </Callout>

      <DeepDive title="جزئیات فنی: cgroup v1 در برابر v2">
        <DeepDiveSection title="دو نسخهٔ ناسازگار">
          <p>
            نسل اول <Ltr>cgroup</Ltr> برای هر منبع یک سلسله‌مراتب جدا داشت؛ به
            همین دلیل مدیریت آن پیچیده بود. <Ltr>cgroup v2</Ltr> یک
            سلسله‌مراتب واحد با فایل‌های یکپارچه ارائه می‌دهد. توزیع‌های جدید
            لینوکس و <Ltr>Docker</Ltr> امروز پیش‌فرض روی <Ltr>v2</Ltr> هستند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="کجا را نگاه کنیم؟">
          <p>
            در <Ltr>cgroup v2</Ltr> مسیرها زیر <Ltr>/sys/fs/cgroup</Ltr> هستند و
            برای هر کانتینر فایل‌هایی مثل <Ltr>memory.max</Ltr> یا{' '}
            <Ltr>cpu.max</Ltr> وجود دارد. در <Ltr>v1</Ltr> به‌جای این‌ها
            فایل‌هایی مثل <Ltr>memory.limit_in_bytes</Ltr> و{' '}
            <Ltr>cpu.cfs_quota_us</Ltr> می‌بینید. گزینهٔ <Ltr>--cpus 1.5</Ltr>{' '}
            در نهایت به همین فایل‌ها تبدیل می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="اندازه‌گیری، نه فقط محدودسازی">
          <p>
            <Ltr>cgroup</Ltr> فقط سقف نمی‌گذارد؛ مصرف را هم می‌شمارد. دستور{' '}
            <Ltr>docker stats</Ltr> همین شمارنده‌های <Ltr>cgroup</Ltr> را
            می‌خواند و عدد لحظه‌ای مصرف را نشان می‌دهد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>Union File System: لایه‌بندی فایل‌سیستم</h2>
      <p>
        ایمیج از چند لایهٔ فقط‌خواندنی ساخته می‌شود. وقتی کانتینر اجرا می‌شود،
        یک لایهٔ نازک قابل نوشتن روی آن‌ها اضافه می‌شود.{' '}
        <Ltr>Union File System</Ltr> این لایه‌ها را طوری روی هم می‌چیند که از
        دید برنامه یک فایل‌سیستم واحد به نظر برسند. اگر فایلی در لایهٔ بالاتر
        تغییر کند، نسخهٔ بالایی دیده می‌شود و نسخهٔ پایینی دست‌نخورده می‌ماند.
      </p>
      <p>
        این لایهٔ قابل نوشتن هم مثل یک برگهٔ شفاف روی نقشه است؛ هرچه روی آن
        بنویسید از لایه‌های زیرین مسدود می‌شود، اما خود لایه‌های زیرین تغییر
        نمی‌کنند. مزیت بزرگ این است که صدها کانتینر می‌توانند لایه‌های پایه را
        مشترک استفاده کنند و فقط لایهٔ نازک خودشان را داشته باشند.
      </p>
      <CodeBlock code={overlayDemo} language="bash" filename="terminal" />
      <p>
        یک محاسبهٔ ساده: ایمیجی پانصد مگابایتی داریم و می‌خواهیم ده کانتینر از
        آن اجرا کنیم. اگر هر کانتینر نسخهٔ کامل ایمیج را می‌خواست، حدود پنج
        گیگابایت فضا لازم بود. با لایه‌های مشترک، همان لایه‌های فقط‌خواندنی یک
        بار روی دیسک هستند و فقط یک لایهٔ قابل نوشتن کوچک به‌ازای هر کانتینر
        اضافه می‌شود. به همین دلیل اجرای ده کانتینر از یک ایمیج، ده برابر فضای
        ایمیج مصرف نمی‌کند.
      </p>
      <Callout variant="danger" title="داده‌ای که باید بماند را در لایهٔ کانتینر نگذارید">
        لایهٔ قابل نوشتن با حذف کانتینر از بین می‌رود. هر داده‌ای که باید بعداً
        باقی بماند (پایگاه‌داده، فایل‌های آپلودی، لاگ) باید در{' '}
        <Ltr>Volume</Ltr> یا <Ltr>Bind Mount</Ltr> باشد، نه در فایل‌سیستم
        کانتینر.
      </Callout>

      <DeepDive title="جزئیات فنی: overlay2 و Copy-on-Write">
        <DeepDiveSection title="ساختار پوشه‌ها">
          <p>
            درایور پیش‌فرض امروز <Ltr>overlay2</Ltr> است. برای هر کانتینر
            پوشه‌ای زیر <Ltr>/var/lib/docker/overlay2</Ltr> ساخته می‌شود که
            شامل <Ltr>diff</Ltr> (لایهٔ قابل نوشتن)، <Ltr>lower</Ltr> (فهرست
            لایه‌های فقط‌خواندنی)، <Ltr>work</Ltr> (پوشهٔ داخلی) و{' '}
            <Ltr>merged</Ltr> (نمای یکپارچه) است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Copy-on-Write">
          <p>
            وقتی کانتینر فایلی را که در لایهٔ پایین است تغییر می‌دهد، کل فایل
            ابتدا به لایهٔ قابل نوشتن کپی می‌شود و بعد تغییر می‌کند. این رفتار{' '}
            <Ltr>Copy-on-Write</Ltr> نام دارد و باعث صرفه‌جویی در فضا می‌شود،
            اما نوشتن‌های سنگین روی فایل‌های بزرگ (مثل بازنویسی مداوم یک فایل{' '}
            <Ltr>log</Ltr> چند گیگابایتی) می‌تواند کند باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="چرا Volume سریع‌تر است؟">
          <p>
            <Ltr>Volume</Ltr> اصلاً از <Ltr>overlayfs</Ltr> عبور نمی‌کند؛ مستقیم
            روی فایل‌سیستم میزبان سوار می‌شود. بنابراین نه هزینهٔ{' '}
            <Ltr>Copy-on-Write</Ltr> را دارد و نه با حذف کانتینر از بین می‌رود.
            برای دادهٔ پایدار و نوشتن‌های زیاد، همین دلیل کافی است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <Callout variant="info" title="کانتینر = فرایند + سه لایهٔ جداسازی">
        اگر بخواهیم ساده بگوییم: کانتینر یک فرایند معمولی است که با{' '}
        <Ltr>Namespace</Ltr> جدا شده، با <Ltr>Cgroup</Ltr> محدود شده و
        فایل‌سیستمش از لایه‌های ایمیج ساخته شده است. هیچ ماشین مجازی‌ای در کار
        نیست.
      </Callout>

      <h2>اشتباه‌های رایج</h2>
      <ul>
        <li>
          <strong>گمان اینکه کانتینر یک مرز امنیتی قوی است.</strong>{' '}
          <Ltr>Namespace</Ltr> دید را جدا می‌کند، اما همه روی یک هسته اجرا
          می‌شوند. برای جداسازی قوی‌تر به <Ltr>user namespace</Ltr>،{' '}
          <Ltr>gVisor</Ltr> یا <Ltr>VM</Ltr> سبک نیاز دارید.
        </li>
        <li>
          <strong>محدودیت نگذاشتن روی حافظه.</strong> بدون{' '}
          <Ltr>--memory</Ltr>، یک کانتینر معیوب می‌تواند بقیهٔ سرویس‌های میزبان
          را با <Ltr>OOM</Ltr> از پا دربیاورد.
        </li>
        <li>
          <strong>ذخیرهٔ داده در لایهٔ کانتینر.</strong> با{' '}
          <Ltr>docker rm</Ltr> همه‌چیز از بین می‌رود و با{' '}
          <Ltr>docker commit</Ltr> هم حجم ایمیج بی‌دلیل بزرگ می‌شود.
        </li>
        <li>
          <strong>نگه‌داشتن فرایند طولانی در <Ltr>PID 1</Ltr> بدون مدیریت سیگنال.</strong>{' '}
          اگر برنامه سیگنال‌ها را درست نمی‌گیرد، <Ltr>docker stop</Ltr> کند
          می‌شود؛ از <Ltr>--init</Ltr> استفاده کنید.
        </li>
        <li>
          <strong>اشتباه گرفتن <Ltr>--cpus</Ltr> با <Ltr>--cpu-shares</Ltr>.</strong>{' '}
          اولی یک سقف سخت است، دومی فقط یک وزن نسبی که صرفاً زیر رقابت اثر
          دارد.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Namespace</Ltr> دید را جدا می‌کند، <Ltr>Cgroup</Ltr> منابع را
        محدود می‌کند و <Ltr>Union File System</Ltr> فایل‌سیستم لایه‌ای می‌سازد.
        این سه با هم همان چیزی را می‌سازند که به آن کانتینر می‌گوییم؛ یک فرایند
        معمولی روی هستهٔ مشترک، نه یک ماشین مجازی. در درس بعد می‌بینیم Docker
        چگونه این امکانات را از یک دستور ساده به یک سیستم کامل تبدیل می‌کند:
        مسیر <Ltr>docker run</Ltr> از <Ltr>CLI</Ltr> تا <Ltr>runc</Ltr>.
      </p>
    </>
  )
}
