import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'
import { NamespaceExplainer } from '../../components/simulators/NamespaceExplainer'

const inspectDemo = `# هر فرایند در /proc فهرستی از namespaceهای خودش را دارد
$ ls -l /proc/$$/ns
lrwxrwxrwx 1 root root 0 ... cgroup -> cgroup:[4026531835]
lrwxrwxrwx 1 root root 0 ... ipc    -> ipc:[4026531839]
lrwxrwxrwx 1 root root 0 ... mnt    -> mnt:[4026531841]
lrwxrwxrwx 1 root root 0 ... net    -> net:[4026531840]
lrwxrwxrwx 1 root root 0 ... pid    -> pid:[4026531836]
lrwxrwxrwx 1 root root 0 ... pid_for_children -> pid:[4026531836]
lrwxrwxrwx 1 root root 0 ... time   -> time:[4026531834]
lrwxrwxrwx 1 root root 0 ... user   -> user:[4026531837]
lrwxrwxrwx 1 root root 0 ... uts    -> uts:[4026531838]

# فقط شناسهٔ inode همان namespace را بخوانید
$ readlink /proc/$$/ns/net
net:[4026531840]

# دو فرایند با inode یکسان، عضو یک namespace هستند
$ stat -Lc %i /proc/$$/ns/net
4026531840
$ stat -Lc %i /proc/1/ns/net
4026531840`

const nsCompareDemo = `# شناسهٔ inode هر namespace را مستقیم بخوانید
$ readlink /proc/4242/ns/net
net:[4026532504]
$ readlink /proc/1/ns/net
net:[4026531840]

# inode متفاوت است، پس این دو فرایند در یک network namespace نیستند

# اما اگر inode یکسان باشد، هر دو عضو یک namespace هستند
$ readlink /proc/4242/ns/pid
pid:[4026532506]
$ readlink /proc/4243/ns/pid
pid:[4026532506]`

const lsnsDemo = `# فهرست namespaceهای زندهٔ سیستم
$ lsns
        NS TYPE   NPROCS   PID USER COMMAND
4026531835 cgroup    182     1 root /sbin/init
4026531837 user      182     1 root /sbin/init
4026531839 ipc       182     1 root /sbin/init
4026531840 net       182     1 root /sbin/init
4026531841 mnt       182     1 root /sbin/init
4026531836 pid       182     1 root /sbin/init
4026531838 uts       182     1 root /sbin/init

# یک نوع مشخص و فرایندهای عضو آن
$ lsns -t net
$ lsns -t net -o NS,TYPE,NPROCS,PID,COMMAND

# namespace شبکهٔ یک فرایند مشخص
$ lsns -p 4242`

const utsDemo = `# UTS namespace نام میزبان را جدا می‌کند
$ hostname
server-01

# ورود به یک UTS namespace تازه (نیازمند دسترسی root)
$ sudo unshare --uts bash
# hostname
server-01
# hostname lab-uts
# hostname
lab-uts
# exit

# بعد از خروج، میزبان دست‌نخورده است
$ hostname
server-01`

const pidDemo = `# PID namespace شماره‌گذاری فرایندها را جدا می‌کند
$ sudo unshare --fork --pid --mount-proc bash
# echo $$
1
# ps -ef
UID   PID  PPID  C STIME TTY          TIME CMD
root    1     0  0 10:00 pts/0    00:00:00 bash
root    8     1  0 10:00 pts/0    00:00:00 ps -ef

# در ترمینال دوم (میزبان) همان bash یک PID معمولی است
$ ps -eo pid,ppid,cmd | grep "unshare --fork"
  4242     1 sudo unshare --fork --pid --mount-proc bash
  4243  4242 bash`

const netnsDemo = `# دو namespace شبکهٔ مستقل بسازید
$ sudo ip netns add red
$ sudo ip netns add blue

# یک جفت veth بسازید و هر سر آن را به یک namespace ببرید
$ sudo ip link add veth-red type veth peer name veth-blue
$ sudo ip link set veth-red netns red
$ sudo ip link set veth-blue netns blue

# آدرس‌دهی و بالا آوردن لینک‌ها
$ sudo ip netns exec red ip addr add 10.0.0.1/24 dev veth-red
$ sudo ip netns exec blue ip addr add 10.0.0.2/24 dev veth-blue
$ sudo ip netns exec red ip link set veth-red up
$ sudo ip netns exec blue ip link set veth-blue up
$ sudo ip netns exec red ip link set lo up
$ sudo ip netns exec blue ip link set lo up

# اتصال بین دو namespace
$ sudo ip netns exec red ping -c 2 10.0.0.2`

const netnsInspectDemo = `# فهرست namespaceهای شبکهٔ ساخته‌شده
$ ip netns list
blue
red

# دیدن لینک‌ها و مسیرها داخل یک namespace
$ ip netns exec red ip -br addr
veth-red         UP   10.0.0.1/24
lo               UNKNOWN 127.0.0.1/8 ::1/128

# کدام namespace شبکه به این فرایند تعلق دارد؟
$ sudo ip netns identify 4242
red

# پاک کردن یک namespace (و لینک‌های داخلش)
$ sudo ip netns delete red`

const mountDemo = `# یک mount namespace تازه بسازید
$ sudo unshare --mount bash
# mount --make-rprivate /
# mkdir -p /tmp/lab/a /tmp/lab/b
# echo hello > /tmp/lab/a/file.txt
# mount --bind /tmp/lab/a /tmp/lab/b
# cat /tmp/lab/b/file.txt
hello
# exit

# میزبان این bind mount را نمی‌بیند
$ mount | grep /tmp/lab/b
$ ls /tmp/lab/b
`

const nsenterDemo = `# یک فرایند را در namespace موجودش پیدا کنید
$ pgrep -f "sleep 1000"
4242

# ورود به همهٔ namespaceهای آن فرایند
$ sudo nsenter --target 4242 --all

# یا فقط شبکه و mount؛ سپس دستور دلخواه
$ sudo nsenter --target 4242 --net --mount ip -br addr

# معادل رایج در کانتینر: ورود به namespaceهای PID 1 کانتینر
$ sudo nsenter --target "$(docker inspect -f '{{.State.Pid}}' web)" --all`

const usernsDemo = `# User namespace بدون root واقعی، root مجازی می‌سازد
$ unshare --user --map-root-user id
uid=0(root) gid=0(root) groups=0(root)

# نگاشت شناسه‌ها را ببینید
$ unshare --user --map-root-user cat /proc/self/uid_map
         0       1000          1

# ترکیب user و mount برای ساخت محیط ایزوله بدون sudo
$ unshare --user --map-root-user --mount bash
# mount -t tmpfs tmpfs /tmp/lab
# touch /tmp/lab/secret
# exit
$ ls /tmp/lab/secret
ls: cannot access '/tmp/lab/secret': No such file or directory`

const cgroupCompare = `# namespace دید را جدا می‌کند، cgroup منابع را محدود می‌کند
$ sudo unshare --pid --fork --mount-proc bash
# echo $$
1
# cat /sys/fs/cgroup/memory.max
max

# سقف حافظه را برای یک گروه فرایند اعمال کنید
$ sudo systemd-run --scope -p MemoryMax=256M -p CPUQuota=50% sleep 1000
$ systemctl status "run-*.scope"`

const sharedResourceDemo = `# دو فرایند در دو namespace شبکهٔ جدا، اما در یک cgroup
$ sudo systemd-run --scope -p MemoryMax=256M --unit=lab-shared \\
    bash -c 'ip netns exec red sleep 1000 & ip netns exec blue sleep 1000'

# شبکه‌ها جداست: inode متفاوت
$ readlink /proc/4242/ns/net
net:[4026532504]
$ readlink /proc/4243/ns/net
net:[4026532505]

# اما هر دو در همان cgroup هستند: سقف حافظه مشترک است
$ cat /proc/4242/cgroup
0::/system.slice/lab-shared.scope
$ cat /proc/4243/cgroup
0::/system.slice/lab-shared.scope

# 256M برای مجموع هر دو فرایند است، نه 256M برای هرکدام`

export function LinuxNamespacesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اگر کانتینرها و <Ltr>Kubernetes</Ltr> برایتان جادو به نظر می‌رسند، ریشهٔ
        آن‌ها در یک سازوکار نسبتاً سادهٔ لینوکس است: <Ltr>Namespace</Ltr>. در این
        درس می‌بینیم <Ltr>Namespace</Ltr> دقیقاً چه چیزی را از دید یک فرایند
        پنهان می‌کند، چه چیزی را پنهان نمی‌کند، و چگونه با دستورهایی مثل{' '}
        <Ltr>unshare</Ltr>، <Ltr>ip netns</Ltr> و <Ltr>nsenter</Ltr> خودتان
        آن را بسازید و بررسی کنید. هدف این است که بعد از این درس بتوانید پشت هر
        کانتینر، یک ساختار قابل مشاهده و قابل بررسی ببینید.
      </p>

      <h2>Namespace چیست؟</h2>
      <p>
        <Ltr>Namespace</Ltr> یک لایهٔ جداسازی <strong>دید</strong> در هستهٔ
        لینوکس است. وقتی یک فرایند داخل یک namespace قرار می‌گیرد، بخشی از
        سیستم را طوری می‌بیند که انگار فقط همان بخش وجود دارد. مثلاً فرایندی در
        یک <Ltr>PID namespace</Ltr> فکر می‌کند خودش فرایند شمارهٔ{' '}
        <Ltr>1</Ltr> است، یا فرایندی در یک <Ltr>network namespace</Ltr> فقط
        کارت شبکهٔ خودش و <Ltr>loopback</Ltr> خودش را می‌بیند.
      </p>
      <p>
        قیاس ساده: دو نفر را در دو اتاق با پنجره‌های مات تصور کنید. هر کدام فقط
        اتاق خودش را می‌بیند و فکر می‌کند تنها در ساختمان است؛ اما دیوارها،
        سیم‌کشی و سیستم گرمایشی ساختمان یکی است. <Ltr>Namespace</Ltr> همان
        دیوارهای مات است: دید را می‌بندد، اما منابع را محدود نمی‌کند و فرایندها
        همچنان روی همان هستهٔ مشترک اجرا می‌شوند.
      </p>
      <Callout variant="warning" title="Namespace محدودکنندهٔ منابع نیست">
        <p>
          <Ltr>Namespace</Ltr> فقط می‌گوید یک فرایند چه چیزی را <em>می‌بیند</em>.
          اگر فرایندی حافظه یا <Ltr>CPU</Ltr> زیادی مصرف کند،{' '}
          <Ltr>Namespace</Ltr> جلوی آن را نمی‌گیرد. محدودسازی منابع کار{' '}
          <Ltr>Cgroup</Ltr> است. این دو مکمل هم‌اند، نه جایگزین هم.
        </p>
      </Callout>
      <p>
        در نمودار تعاملی زیر یک فرایند را روی میزبان می‌بینید و سپس هر نوع
        namespace را یکی‌یکی اضافه می‌کنیم. نمای میزبان ثابت می‌ماند و فقط نمای
        فرایند عوض می‌شود؛ همین تفاوت، جوهرهٔ جداسازی دید است.
      </p>
      <NamespaceExplainer />

      <h2>چرا Namespace مهم است؟</h2>
      <p>
        تقریباً هر چیزی که امروز «ایزوله» به نظر می‌رسد روی <Ltr>Namespace</Ltr>{' '}
        بنا شده است:
      </p>
      <ul>
        <li>
          <strong>کانتینرها:</strong> یک کانتینر عملاً یک فرایند معمولی است که
          با مجموعه‌ای از <Ltr>Namespace</Ltr>ها و <Ltr>Cgroup</Ltr>ها احاطه
          شده است.
        </li>
        <li>
          <strong><Ltr>Kubernetes</Ltr>:</strong> هر <Ltr>Pod</Ltr> شبکهٔ
          مخصوص خودش را دارد؛ این شبکه همان <Ltr>network namespace</Ltr> است.
        </li>
        <li>
          <strong>سرویس‌های systemd:</strong> بسیاری از سرویس‌ها با گزینه‌هایی
          مثل <Ltr>PrivateTmp</Ltr> یا <Ltr>ProtectSystem</Ltr> در
          namespaceهای جدا اجرا می‌شوند.
        </li>
        <li>
          <strong>محیط آزمایش:</strong> می‌توانید بدون ماشین مجازی، شبکه یا
          فایل‌سیستم ایزوله بسازید و بعد پاک کنید.
        </li>
      </ul>

      <h2>دیدن namespaceهای یک فرایند</h2>
      <p>
        هسته برای هر فرایند در <Ltr>/proc/&lt;pid&gt;/ns/</Ltr> یک فهرست از
        namespaceها نشان می‌دهد. هر خط یک symlink است و شناسهٔ داخل کروشه
        (<Ltr>inode</Ltr>) همان هویت namespace است. دو فرایند که شناسهٔ یکسانی
        دارند، عضو یک namespace هستند.
      </p>
      <CodeBlock code={inspectDemo} language="bash" filename="terminal" />
      <p>
        برای اینکه بفهمید دو فرایند واقعاً در یک namespace هستند یا نه، کافی است{' '}
        <Ltr>inode</Ltr> همان نوع namespace را در هر دو مقایسه کنید. خروجی{' '}
        <Ltr>readlink</Ltr> چیزی شبیه <Ltr>net:[4026532504]</Ltr> است و عدد
        داخل کروشه همان inode است. اگر دو عدد برابر باشند، هر دو فرایند یک
        namespace مشترک را می‌بینند؛ اگر متفاوت باشند، هر کدام namespace
        جداگانه‌ای دارد. همین مقایسه را در گام نهم نمودار تعاملی بالا دیدید:{' '}
        <Ltr>PID 4242</Ltr> و <Ltr>PID 1</Ltr> برای <Ltr>net</Ltr> inodeهای
        متفاوتی برمی‌گردانند، پس در یک شبکه نیستند.
      </p>
      <CodeBlock code={nsCompareDemo} language="bash" filename="terminal" />
      <p>
        نکتهٔ کلیدی این است که این شناسه‌ها <strong>سراسری</strong> هستند: حتی
        اگر فرایندی داخل یک <Ltr>PID namespace</Ltr> شمارهٔ <Ltr>1</Ltr> باشد،
        از دید میزبان یک <Ltr>PID</Ltr> دیگر دارد. برای دیدن فهرست کلی
        namespaceهای سیستم از <Ltr>lsns</Ltr> استفاده کنید.
      </p>
      <CodeBlock code={lsnsDemo} language="bash" filename="terminal" />

      <h2>انواع Namespace</h2>
      <p>
        لینوکس چند نوع namespace دارد و هر کدام یک بخش از دید فرایند را جدا
        می‌کند. جدول زیر خلاصهٔ کاربردی آن‌هاست:
      </p>
      <table>
        <thead>
          <tr>
            <th>نوع</th>
            <th>چه چیزی را جدا می‌کند</th>
            <th>پرکاربردترین نمونه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>mnt</Ltr></td>
            <td>نقشهٔ mountها و سلسله‌مراتب فایل‌سیستم</td>
            <td>فایل‌سیستم مستقل کانتینر</td>
          </tr>
          <tr>
            <td><Ltr>pid</Ltr></td>
            <td>شماره‌گذاری و دید فرایندها</td>
            <td>فرایند <Ltr>PID 1</Ltr> داخل کانتینر</td>
          </tr>
          <tr>
            <td><Ltr>net</Ltr></td>
            <td>کارت‌های شبکه، آدرس‌ها، جدول مسیریابی، پورت‌ها</td>
            <td>شبکهٔ هر <Ltr>Pod</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>uts</Ltr></td>
            <td>نام میزبان و نام دامنه</td>
            <td>نام میزبان مجزای هر کانتینر</td>
          </tr>
          <tr>
            <td><Ltr>ipc</Ltr></td>
            <td>حافظهٔ اشتراکی، سمافورها و صف پیام <Ltr>System V</Ltr></td>
            <td>جلوگیری از تداخل <Ltr>IPC</Ltr> دو برنامه</td>
          </tr>
          <tr>
            <td><Ltr>user</Ltr></td>
            <td>نگاشت شناسهٔ کاربر و گروه و توانایی‌ها</td>
            <td>کانتینر <Ltr>rootless</Ltr></td>
          </tr>
          <tr>
            <td><Ltr>cgroup</Ltr></td>
            <td>دید سلسله‌مراتب <Ltr>cgroup</Ltr></td>
            <td>پنهان کردن مسیرهای میزبان از کانتینر</td>
          </tr>
          <tr>
            <td><Ltr>time</Ltr></td>
            <td>ساعت یکنواخت و زمان بوت</td>
            <td>سرویس‌هایی که به زمان بوت حساس‌اند</td>
          </tr>
        </tbody>
      </table>

      <h2>ساختن Namespace با unshare</h2>
      <p>
        ساده‌ترین ابزار برای ساخت namespace، دستور <Ltr>unshare</Ltr> است. این
        دستور یک فرایند جدید اجرا می‌کند که در namespace تازه قرار دارد؛ نه
        اینکه فرایند فعلی را جابه‌جا کند. با هر گام یکی از انواع را می‌سازیم.
      </p>

      <h3>UTS: نام میزبان مستقل</h3>
      <p>
        <Ltr>UTS namespace</Ltr> نام میزبان را جدا می‌کند. تغییر نام میزبان
        داخل آن، بیرون را تحت تأثیر قرار نمی‌دهد.
      </p>
      <CodeBlock code={utsDemo} language="bash" filename="terminal" />

      <h3>PID: شماره‌گذاری مستقل فرایندها</h3>
      <p>
        <Ltr>PID namespace</Ltr> شماره‌گذاری فرایندها را از نو شروع می‌کند. یک
        نکتهٔ مهم: فقط <strong>فرزندان</strong> فرایندی که namespace را ساخته
        وارد آن می‌شوند. به همین دلیل معمولاً همراه <Ltr>--fork</Ltr> استفاده
        می‌شود تا یک فرزند در namespace جدید متولد شود؛ همان چیزی که در گام سوم
        نمودار بالا دیدید.
      </p>
      <CodeBlock code={pidDemo} language="bash" filename="terminal" />
      <p>
        گزینهٔ <Ltr>--mount-proc</Ltr> باعث می‌شود <Ltr>/proc</Ltr> تازه هم
        mount شود؛ وگرنه <Ltr>ps</Ltr> همچنان فرایندهای میزبان را نشان می‌دهد،
        چون <Ltr>/proc</Ltr> قدیمی به namespace قبلی متصل است.
      </p>
      <Callout variant="tip" title="PID 1 چه ویژگی‌ای دارد؟">
        <p>
          فرایند <Ltr>PID 1</Ltr> در هر <Ltr>PID namespace</Ltr> رفتار ویژه‌ای
          دارد: سیگنال‌هایی مثل <Ltr>SIGTERM</Ltr> که برای فرایندهای دیگر
          پیش‌فرض عمل می‌کنند، برای آن فقط در صورت وجود handler کار می‌کنند.
          همچنین اگر <Ltr>PID 1</Ltr> بمیرد، هسته همهٔ فرایندهای آن namespace را
          می‌کشد. این ریشهٔ بسیاری از مشکلات «کانتینر بعد از{' '}
          <Ltr>docker stop</Ltr> کند می‌میرد» است.
        </p>
      </Callout>

      <h3>Network: شبکهٔ کاملاً مستقل</h3>
      <p>
        <Ltr>Network namespace</Ltr> شامل کارت‌های شبکه، آدرس‌ها، جدول
        مسیریابی، <Ltr>iptables</Ltr> و پورت‌های باز است. یک namespace تازه فقط
        یک <Ltr>loopback</Ltr> خاموش دارد. برای اتصال دو namespace از جفت{' '}
        <Ltr>veth</Ltr> استفاده می‌کنیم؛ مثل یک کابل که دو سرش در دو اتاق است.
      </p>
      <CodeBlock code={netnsDemo} language="bash" filename="terminal" />
      <p>
        دستور <Ltr>ip netns</Ltr> یک لایهٔ مدیریتی روی <Ltr>network namespace</Ltr>{' '}
        است: هر namespace را با یک نام در <Ltr>/var/run/netns/</Ltr> ثبت می‌کند
        تا بتوان بعداً با نام به آن دسترسی داشت. بدون این ثبت، namespace تا
        زمانی زنده می‌ماند که حداقل یک فرایند یا یک mount به آن اشاره کند.
      </p>
      <CodeBlock code={netnsInspectDemo} language="bash" filename="terminal" />

      <h3>Mount: فایل‌سیستم مستقل</h3>
      <p>
        <Ltr>Mount namespace</Ltr> جدول mountهای فرایند را جدا می‌کند. یک{' '}
        <Ltr>bind mount</Ltr> داخل آن برای میزبان نامرئی است. قبل از ساخت
        mountهای جدید، با <Ltr>mount --make-rprivate /</Ltr> جلوی انتشار
        mountها به میزبان را بگیرید.
      </p>
      <CodeBlock code={mountDemo} language="bash" filename="terminal" />
      <p>
        همین سازوکار پایهٔ فایل‌سیستم کانتینر است: ایمیج به‌صورت لایه‌های
        فقط‌خواندنی mount می‌شود، یک لایهٔ قابل نوشتن روی آن می‌آید و سپس
        فرایند با <Ltr>pivot_root</Ltr> ریشهٔ فایل‌سیستم خودش را می‌بیند. جزئیات
        دقیق این مسیر در بخش عمیق آمده است.
      </p>

      <h3>User: root بدون root واقعی</h3>
      <p>
        <Ltr>User namespace</Ltr> شناسهٔ کاربر و گروه را نگاشت می‌کند. با{' '}
        <Ltr>--map-root-user</Ltr> کاربر عادی داخل namespace به‌عنوان{' '}
        <Ltr>root</Ltr> دیده می‌شود، اما بیرون همان کاربر عادی است. این پایهٔ
        کانتینرهای <Ltr>rootless</Ltr> است.
      </p>
      <CodeBlock code={usernsDemo} language="bash" filename="terminal" />

      <h2>ورود به Namespace موجود با nsenter</h2>
      <p>
        اگر فرایندی از قبل در namespace موردنظر است، لازم نیست دوباره بسازید؛
        با <Ltr>nsenter</Ltr> می‌توانید وارد namespaceهای همان فرایند شوید. این
        دقیقاً همان کاری است که ابزارهای کانتینری برای «ورود به کانتینر» انجام
        می‌دهند.
      </p>
      <CodeBlock code={nsenterDemo} language="bash" filename="terminal" />
      <Callout variant="info" title="nsenter در برابر docker exec">
        <p>
          <Ltr>docker exec</Ltr> یک فرایند جدید داخل namespaceهای کانتینر اجرا
          می‌کند. <Ltr>nsenter</Ltr> همین کار را مستقیم و بدون <Ltr>Docker</Ltr>{' '}
          انجام می‌دهد و وقتی daemon در دسترس نیست یا باید یک namespace خاص را
          بررسی کنید، بسیار کاربردی است.
        </p>
      </Callout>

      <h2>Namespace در برابر Cgroup</h2>
      <p>
        این دو اغلب با هم اشتباه گرفته می‌شوند. <Ltr>Namespace</Ltr> مرز دید
        است و <Ltr>Cgroup</Ltr> مرز مصرف منابع. یک کانتینر معمولاً هر دو را
        دارد: فرایند در namespaceهای جدا اجرا می‌شود و همزمان در یک{' '}
        <Ltr>cgroup</Ltr> قرار می‌گیرد تا سقف حافظه و <Ltr>CPU</Ltr> داشته باشد.
      </p>
      <Callout variant="info" title="مثال: namespace جدا، منبع مشترک">
        <p>
          دو فرایند را در دو <Ltr>network namespace</Ltr> جدا به نام‌های{' '}
          <Ltr>red</Ltr> و <Ltr>blue</Ltr> بگذارید. هر کدام فقط کارت شبکهٔ خودش
          را می‌بیند، اما هر دو روی همان هستهٔ لینوکس اجرا می‌شوند، به همان دیسک
          فیزیکی می‌نویسند و اگر در یک <Ltr>cgroup</Ltr> قرار بگیرند، سقف حافظه
          و <Ltr>CPU</Ltr> بینشان مشترک است. اگر یکی حافظه را پر کند، دیگری هم
          کم می‌آورد؛ چون <Ltr>namespace</Ltr> فقط دید را جدا کرده بود، نه منبع
          را.
        </p>
      </Callout>
      <CodeBlock code={sharedResourceDemo} language="bash" filename="terminal" />
      <CodeBlock code={cgroupCompare} language="bash" filename="terminal" />
      <table>
        <thead>
          <tr>
            <th>پرسش</th>
            <th><Ltr>Namespace</Ltr></th>
            <th><Ltr>Cgroup</Ltr></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>چه چیزی را کنترل می‌کند؟</td>
            <td>دید فرایند به سیستم</td>
            <td>مصرف منابع توسط گروهی از فرایندها</td>
          </tr>
          <tr>
            <td>اگر نباشد چه می‌شود؟</td>
            <td>همه چیز را می‌بیند و با دیگران تداخل می‌کند</td>
            <td>یک برنامه می‌تواند کل حافظه یا <Ltr>CPU</Ltr> را بخورد</td>
          </tr>
          <tr>
            <td>نمونهٔ خط فرمان</td>
            <td><Ltr>unshare --net</Ltr></td>
            <td><Ltr>systemd-run -p MemoryMax=256M</Ltr></td>
          </tr>
        </tbody>
      </table>

      <DeepDive title="درون هسته: Namespace چگونه پیاده‌سازی شده است؟">
        <DeepDiveSection title="ساختار nsproxy و ns_common">
          <p>
            هر فرایند در هسته یک اشاره‌گر به <Ltr>struct nsproxy</Ltr> دارد که
            مجموعه‌ای از اشاره‌گرها به namespaceهای فعال است:{' '}
            <Ltr>mnt_ns</Ltr>، <Ltr>pid_ns_for_children</Ltr>،{' '}
            <Ltr>net_ns</Ltr>، <Ltr>uts_ns</Ltr>، <Ltr>ipc_ns</Ltr>،{' '}
            <Ltr>cgroup_ns</Ltr> و <Ltr>time_ns</Ltr>. هر namespace یک{' '}
            <Ltr>struct ns_common</Ltr> دارد که شامل <Ltr>inode</Ltr> و شمارندهٔ
            ارجاع است؛ همان inodeای که در <Ltr>/proc/&lt;pid&gt;/ns</Ltr>{' '}
            می‌بینید.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="clone، unshare و setns">
          <p>
            ساخت namespace با پرچم‌های <Ltr>CLONE_NEW*</Ltr> در فراخوانی{' '}
            <Ltr>clone(2)</Ltr> انجام می‌شود؛ مثلاً <Ltr>CLONE_NEWNET</Ltr> یا{' '}
            <Ltr>CLONE_NEWPID</Ltr>. فراخوانی <Ltr>unshare(2)</Ltr> همین
            پرچم‌ها را برای فرایند فعلی اعمال می‌کند و <Ltr>setns(2)</Ltr>{' '}
            فرایند را به namespace موجودی که یک file descriptor به آن دارد
            منتقل می‌کند. دستورهای <Ltr>unshare</Ltr> و <Ltr>nsenter</Ltr>{' '}
            دقیقاً پوسته‌ای نازک روی همین دو فراخوانی هستند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="PID namespace و pid_for_children">
          <p>
            در <Ltr>/proc/&lt;pid&gt;/ns</Ltr> دو ورودی مرتبط با PID وجود دارد:{' '}
            <Ltr>pid</Ltr> که namespace فعلی فرایند را نشان می‌دهد و{' '}
            <Ltr>pid_for_children</Ltr> که namespace فرزندان آیندهٔ آن است.
            وقتی <Ltr>unshare --pid</Ltr> بدون <Ltr>--fork</Ltr> اجرا می‌شود،
            فرایند فعلی در namespace قبلی می‌ماند و فقط{' '}
            <Ltr>pid_for_children</Ltr> عوض می‌شود؛ به همین دلیل فرایند بعدی
            وارد namespace تازه می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="pivot_root و ریشهٔ فایل‌سیستم">
          <p>
            کانتینرها معمولاً به‌جای <Ltr>chroot</Ltr> از <Ltr>pivot_root</Ltr>{' '}
            استفاده می‌کنند، چون <Ltr>chroot</Ltr> یک لایهٔ امنیتی کامل نیست و
            با <Ltr>chdir</Ltr> و مسیرهای نسبی قابل فرار است. ترتیب معمول چنین
            است:
          </p>
          <CodeBlock
            code={`mkdir -p /newroot/oldroot
mount --bind /newroot /newroot
pivot_root /newroot /newroot/oldroot
exec chroot . /bin/sh`}
            language="bash"
            filename="pivot_root"
          />
          <p>
            بعد از <Ltr>pivot_root</Ltr>، ریشهٔ فایل‌سیستم فرایند عوض می‌شود و
            ریشهٔ قبلی زیر <Ltr>/oldroot</Ltr> قابل unmount است. این کار فقط
            داخل یک <Ltr>mount namespace</Ltr> تازه معنا دارد؛ وگرنه ریشهٔ کل
            سیستم را جابه‌جا می‌کنید.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>اشتباه گرفتن Namespace با ماشین مجازی.</strong> هیچ سیستم‌عاملی
          بوت نمی‌شود و هیچ هستهٔ جداگانه‌ای وجود ندارد؛ فقط دید فرایند تغییر
          می‌کند.
        </li>
        <li>
          <strong>انتظار محدودسازی منابع از Namespace.</strong> برای سقف حافظه
          و <Ltr>CPU</Ltr> باید <Ltr>Cgroup</Ltr> تنظیم کنید.
        </li>
        <li>
          <strong>فراموش کردن <Ltr>--fork</Ltr> در PID namespace.</strong> بدون
          آن، خود دستور در namespace قبلی می‌ماند و فقط فرزندان وارد namespace
          تازه می‌شوند.
        </li>
        <li>
          <strong>فراموش کردن mount تازهٔ <Ltr>/proc</Ltr>.</strong> بدون{' '}
          <Ltr>--mount-proc</Ltr>، ابزارهایی مثل <Ltr>ps</Ltr> فرایندهای
          namespace قبلی را نشان می‌دهند.
        </li>
        <li>
          <strong>ساخت mount بدون <Ltr>--make-rprivate</Ltr>.</strong> در برخی
          توزیع‌ها mountها به میزبان منتشر می‌شوند و محیط میزبان را تغییر
          می‌دهند.
        </li>
        <li>
          <strong>جا گذاشتن namespaceهای شبکه.</strong> namespace بدون فرایند
          معمولاً خودبه‌خود پاک نمی‌شود؛ با <Ltr>ip netns delete</Ltr> تمیزش
          کنید.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Namespace</Ltr> دید یک فرایند را به بخشی از سیستم محدود می‌کند:
        فرایندها، شبکه، فایل‌سیستم، نام میزبان، <Ltr>IPC</Ltr> و شناسه‌های
        کاربر. این جداسازی روی همان هستهٔ مشترک انجام می‌شود و به‌تنهایی منابع
        را محدود نمی‌کند؛ برای آن <Ltr>Cgroup</Ltr> لازم است. با{' '}
        <Ltr>/proc/&lt;pid&gt;/ns</Ltr> و <Ltr>lsns</Ltr> می‌توانید وضعیت را
        ببینید، با <Ltr>unshare</Ltr> و <Ltr>ip netns</Ltr> بسازید و با{' '}
        <Ltr>nsenter</Ltr> وارد آن شوید. همین سه ابزار، پایهٔ درک کانتینر و
        عیب‌یابی آن هستند.
      </p>
    </>
  )
}
