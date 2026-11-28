import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const nfsVolume = `# ساخت Volume روی NFS با درایور local
docker volume create \\
  --driver local \\
  --opt type=nfs \\
  --opt o=addr=192.168.1.50,rw,nfsvers=4 \\
  --opt device=:/exports/app-data \\
  app-data

# بررسی تنظیمات
docker volume inspect app-data

# استفاده در کانتینر
docker run -d --name web -v app-data:/var/lib/data nginx:1.27`

const pluginVolume = `# نصب یک Volume plugin (نمونه)
docker plugin install rexray/ebs \\
  --grant-all-permissions \\
  EBS_ACCESSKEY=... EBS_SECRETKEY=...

# ساخت Volume با آن درایور
docker volume create --driver rexray/ebs --opt size=20 ebs-data`

export function DockerVolumeDriversContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تا اینجا Volumeها روی دیسک همان ماشین بودند. اما اگر چند میزبان دارید یا
        داده باید از یک فایل‌سرور شبکه‌ای بیاید، به <Ltr>Volume Driver</Ltr>{' '}
        نیاز دارید. در این درس می‌بینیم چطور Volume را به ذخیره‌سازی شبکه‌ای وصل
        کنیم و کجا این کار کافی نیست.
      </p>

      <h2>Volume Driver چیست؟</h2>
      <p>
        هر Volume با یک درایور ساخته می‌شود. درایور پیش‌فرض <Ltr>local</Ltr> است
        که داده را روی دیسک محلی میزبان نگه می‌دارد. درایورهای دیگر می‌توانند
        داده را روی <Ltr>NFS</Ltr>، ذخیره‌سازی ابری یا سیستم‌های توزیع‌شده قرار
        دهند. Docker فقط مسیر mount را مدیریت می‌کند و بقیهٔ کار با درایور است.
      </p>
      <CodeBlock code={nfsVolume} language="bash" filename="terminal" />
      <p>
        درایور <Ltr>local</Ltr> حتی برای <Ltr>NFS</Ltr> هم کافی است؛ چون خود
        لینوکس می‌تواند <Ltr>NFS</Ltr> را mount کند. Docker فقط گزینه‌های mount
        را به هسته می‌دهد.
      </p>

      <h2>درایورهای افزونه</h2>
      <p>
        برای ذخیره‌سازی‌های تخصصی‌تر از <Ltr>Volume Plugin</Ltr> استفاده می‌شود.
        این افزونه‌ها چرخهٔ ساخت، اتصال و حذف Volume را در اختیار می‌گیرند و
        می‌توانند با ذخیره‌سازی ابری یا SAN کار کنند.
      </p>
      <CodeBlock code={pluginVolume} language="bash" filename="terminal" />
      <Callout variant="warning" title="افزونه‌ها نگه‌داری می‌خواهند">
        بسیاری از <Ltr>Volume Plugin</Ltr>های قدیمی دیگر نگه‌داری نمی‌شوند. پیش
        از انتخاب، وضعیت پروژه و سازگاری آن با نسخهٔ Docker را بررسی کنید.
      </Callout>

      <h2>محدودیت‌های مهم</h2>
      <ul>
        <li>
          <strong>وابستگی به میزبان:</strong> Volume محلی فقط روی همان ماشین دیده
          می‌شود.
        </li>
        <li>
          <strong>نبود هماهنگی بین میزبان‌ها:</strong> Docker خودش قفل یا
          هماهنگی بین چند ماشین انجام نمی‌دهد.
        </li>
        <li>
          <strong>مسئولیت در دسترس بودن:</strong> اگر فایل‌سرور قطع شود، کانتینر
          هم داده ندارد.
        </li>
      </ul>
      <p>
        اگر چند میزبان دارید و به ذخیره‌سازی مشترک با رفتار یکسان نیاز دارید،
        معمولاً به‌جای Docker خالی سراغ یک ارکستریتور مثل Kubernetes و{' '}
        <Ltr>CSI</Ltr> می‌روید. Docker برای یک میزبان طراحی شده است.
      </p>

      <DeepDive title="NFS، CIFS و گزینه‌های mount درایور local">
        <DeepDiveSection title="گزینه‌های type">
          <p>
            درایور <Ltr>local</Ltr> از <Ltr>type=nfs</Ltr>،{' '}
            <Ltr>type=cifs</Ltr> و <Ltr>type=tmpfs</Ltr> پشتیبانی می‌کند. هر
            کدام گزینه‌های <Ltr>o=</Ltr> و <Ltr>device=</Ltr> مخصوص خودشان را
            دارند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="نسخهٔ NFS">
          <p>
            تعیین صریح <Ltr>nfsvers=4</Ltr> از افتادن ناخواسته روی نسخهٔ قدیمی
            جلوگیری می‌کند. نسخهٔ قدیمی ممکن است کارایی و امنیت کمتری داشته باشد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="بررسی mount در میزبان">
          <p>
            با <Ltr>mount | grep nfs</Ltr> روی میزبان می‌بینید که کدام مسیرها
            واقعاً mount شده‌اند. این برای عیب‌یابی خطاهای <Ltr>NFS</Ltr> بسیار
            مفید است.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>انتظار اشتراک خودکار بین میزبان‌ها:</strong> Volume محلی فقط
          محلی است.
        </li>
        <li>
          <strong>نبود پایش فایل‌سرور:</strong> قطعی شبکه به خطای کانتینر تبدیل
          می‌شود.
        </li>
        <li>
          <strong>افزونهٔ بدون نگه‌داری:</strong> ریسک امنیتی و ناسازگاری.
        </li>
        <li>
          <strong>فراموش کردن نسخهٔ پروتکل:</strong> رفتار غیرقابل پیش‌بینی در
          mount.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Volume Driver</Ltr> تعیین می‌کند داده کجا ذخیره شود. درایور{' '}
        <Ltr>local</Ltr> برای <Ltr>NFS</Ltr> و <Ltr>CIFS</Ltr> کافی است و
        افزونه‌ها برای ذخیره‌سازی تخصصی‌تر هستند. اما برای چند میزبان و
        هماهنگی واقعی، ابزارهای ارکستراسیون لازم می‌شوند.
      </p>
    </>
  )
}
