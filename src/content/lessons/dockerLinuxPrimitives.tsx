import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const namespaceDemo = `# هر کانتینر یک PID namespace جدا دارد
docker run --rm alpine ps aux

# از دید میزبان همان فرایند یک PID معمولی است
ps aux | grep sleep`

const cgroupDemo = `# محدود کردن حافظه و CPU یک کانتینر
docker run --rm -m 256m --cpus 1.5 alpine sh -c "echo limited"`

export function DockerLinuxPrimitivesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کانتینر یک فناوری جادویی جدا نیست؛ ترکیبی هوشمندانه از سه امکان قدیمی
        لینوکس است. اگر این سه را بشناسید، رفتار عجیب کانتینرها دیگر مرموز
        نیست. در این درس <Ltr>Namespaces</Ltr>، <Ltr>Cgroups</Ltr> و{' '}
        <Ltr>Union File System</Ltr> را می‌بینیم و نقش هرکدام را روشن می‌کنیم.
      </p>

      <h2>Namespace: جداسازی دید</h2>
      <p>
        <Ltr>Namespace</Ltr> کاری می‌کند که یک فرایند، بخشی از سیستم را نبیند.
        فرایند داخل کانتینر فکر می‌کند تنها فرایند سیستم است، شبکهٔ خودش را دارد
        و نام میزبان خودش را می‌بیند. اما این فقط تغییر دید است؛ همه چیز روی
        همان هسته اجرا می‌شود.
      </p>
      <CodeBlock code={namespaceDemo} language="bash" filename="terminal" />
      <p>
        در خروجی اول، <Ltr>ps</Ltr> داخل کانتینر فقط فرایندهای همان کانتینر را
        می‌بیند. از دید میزبان همان فرایند یک <Ltr>PID</Ltr> معمولی است. انواع
        مهم <Ltr>Namespace</Ltr> این‌ها هستند:
      </p>
      <table>
        <thead>
          <tr>
            <th>Namespace</th>
            <th>چه چیزی را جدا می‌کند</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>pid</Ltr></td>
            <td>فهرست فرایندها؛ فرایند اول کانتینر <Ltr>PID 1</Ltr> می‌شود</td>
          </tr>
          <tr>
            <td><Ltr>net</Ltr></td>
            <td>کارت شبکه، آدرس IP، جدول مسیریابی و پورت‌ها</td>
          </tr>
          <tr>
            <td><Ltr>mnt</Ltr></td>
            <td>نقاط اتصال فایل‌سیستم</td>
          </tr>
          <tr>
            <td><Ltr>uts</Ltr></td>
            <td>نام میزبان و دامنه</td>
          </tr>
          <tr>
            <td><Ltr>ipc</Ltr></td>
            <td>حافظهٔ مشترک و صف پیام بین فرایندها</td>
          </tr>
          <tr>
            <td><Ltr>user</Ltr></td>
            <td>نگاشت شناسهٔ کاربران و گروه‌ها</td>
          </tr>
        </tbody>
      </table>

      <h2>Cgroup: محدودسازی منابع</h2>
      <p>
        <Ltr>Namespace</Ltr> فقط دید را جدا می‌کند و جلوی مصرف بی‌رویهٔ منابع را
        نمی‌گیرد. اگر یک کانتینر بی‌نهایت حافظه بخواهد، بدون محدودیت می‌تواند
        کل ماشین را از کار بیندازد. <Ltr>Cgroup</Ltr> (Control Group) مصرف CPU،
        حافظه، دیسک و شبکه را برای یک گروه از فرایندها محدود و اندازه‌گیری
        می‌کند.
      </p>
      <CodeBlock code={cgroupDemo} language="bash" filename="terminal" />
      <p>
        در این مثال کانتینر حداکثر ۲۵۶ مگابایت حافظه و ۱.۵ هستهٔ CPU در اختیار
        دارد. اگر از حافظه بیشتر استفاده کند، هستهٔ لینوکس آن را با{' '}
        <Ltr>OOM Killer</Ltr> متوقف می‌کند. همین سازوکار است که تراکم امن ده‌ها
        کانتینر روی یک ماشین را ممکن می‌کند.
      </p>

      <h2>Union File System: لایه‌بندی فایل‌سیستم</h2>
      <p>
        ایمیج از چند لایهٔ فقط‌خواندنی ساخته می‌شود. وقتی کانتینر اجرا می‌شود،
        یک لایهٔ نازک قابل نوشتن روی آن‌ها اضافه می‌شود. <Ltr>Union File
        System</Ltr> این لایه‌ها را طوری روی هم می‌چیند که از دید برنامه یک
        فایل‌سیستم واحد به نظر برسند. اگر فایلی در لایهٔ بالاتر تغییر کند، نسخهٔ
        بالایی دیده می‌شود و نسخهٔ پایینی دست‌نخورده می‌ماند.
      </p>
      <p>
        نتیجهٔ عملی این است که ده کانتینر از یک ایمیج، لایه‌های پایه را مشترک
        استفاده می‌کنند و فقط لایهٔ قابل نوشتن هرکدام جداست. به همین دلیل اجرای
        ده کانتینر از یک ایمیج، ده برابر فضای ایمیج مصرف نمی‌کند.
      </p>

      <DeepDive title="جزئیات فنی: overlay2 و Copy-on-Write">
        <DeepDiveSection title="Copy-on-Write">
          <p>
            وقتی کانتینر فایلی را که در لایهٔ پایین است تغییر می‌دهد، فایل به
            لایهٔ قابل نوشتن کپی می‌شود و سپس تغییر می‌کند. این رفتار{' '}
            <Ltr>Copy-on-Write</Ltr> نام دارد و باعث صرفه‌جویی در فضا می‌شود،
            اما نوشتن‌های سنگین روی فایل‌های بزرگ می‌تواند کند باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="overlay2">
          <p>
            درایور پیش‌فرض امروز <Ltr>overlay2</Ltr> است. این درایور لایه‌ها را
            با <Ltr>overlayfs</Ltr> روی هم سوار می‌کند و کارایی خوبی دارد. برای
            داده‌ای که باید پایدار بماند از <Ltr>Volume</Ltr> استفاده کنید، نه
            از لایهٔ قابل نوشتن.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <Callout variant="info" title="کانتینر = فرایند + سه لایهٔ جداسازی">
        اگر بخواهیم ساده بگوییم: کانتینر یک فرایند معمولی است که با{' '}
        <Ltr>Namespace</Ltr> جدا شده، با <Ltr>Cgroup</Ltr> محدود شده و
        فایل‌سیستمش از لایه‌های ایمیج ساخته شده است. هیچ ماشین مجازی‌ای در کار
        نیست.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Namespace</Ltr> دید را جدا می‌کند، <Ltr>Cgroup</Ltr> منابع را
        محدود می‌کند و <Ltr>Union File System</Ltr> فایل‌سیستم لایه‌ای می‌سازد.
        این سه با هم همان چیزی را می‌سازند که به آن کانتینر می‌گوییم. در درس
        بعد می‌بینیم Docker چگونه این امکانات را از یک دستور ساده به یک سیستم
        کامل تبدیل می‌کند.
      </p>
    </>
  )
}
