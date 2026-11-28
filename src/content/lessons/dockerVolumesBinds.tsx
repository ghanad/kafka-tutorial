import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const volumeExample = `# ساخت یک Volume نام‌دار و اتصال آن به کانتینر
docker volume create app-data
docker run -d --name web -v app-data:/var/lib/data nginx:1.27

# داده در Volume می‌ماند، حتی اگر کانتینر حذف شود
docker rm -f web
docker volume ls`

const bindExample = `# اتصال یک پوشهٔ میزبان به کانتینر
docker run --rm -v "$(pwd)/site:/usr/share/nginx/html:ro" nginx:1.27

# مسیر میزبان باید مطلق باشد
docker run --rm --mount type=bind,source="$(pwd)/site",target=/app,readonly myapp:1.0`

const tmpfsExample = `# داده فقط در حافظهٔ میزبان می‌ماند
docker run --rm --tmpfs /tmp:size=64m alpine sh -c 'df -h /tmp'

# معادل با --mount
docker run --rm --mount type=tmpfs,destination=/tmp,tmpfs-size=64m alpine df -h /tmp`

export function DockerVolumesBindsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        Docker سه راه برای پایدار کردن داده یا به اشتراک گذاشتن فایل با کانتینر
        دارد: <Ltr>Volume</Ltr>، <Ltr>Bind Mount</Ltr> و <Ltr>tmpfs</Ltr>. این
        سه شبیه به هم به‌نظر می‌رسند اما محل نگه‌داری، مالکیت و کاربردشان متفاوت
        است. در این درس هرکدام را جدا می‌کنیم و می‌بینیم کدام را کجا انتخاب کنیم.
      </p>

      <h2>مقایسهٔ سریع</h2>
      <table>
        <thead>
          <tr>
            <th>نوع</th>
            <th>محل داده</th>
            <th>مدیریت</th>
            <th>کاربرد اصلی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Volume</Ltr></td>
            <td>پوشهٔ Docker روی میزبان</td>
            <td>با Docker</td>
            <td>دادهٔ پایدار سرویس</td>
          </tr>
          <tr>
            <td><Ltr>Bind Mount</Ltr></td>
            <td>هر مسیر دلخواه میزبان</td>
            <td>با کاربر میزبان</td>
            <td>کد در حال توسعه، فایل پیکربندی</td>
          </tr>
          <tr>
            <td><Ltr>tmpfs</Ltr></td>
            <td>حافظهٔ موقت میزبان</td>
            <td>با Docker</td>
            <td>دادهٔ موقت و حساس</td>
          </tr>
        </tbody>
      </table>

      <h2>Volume</h2>
      <p>
        <Ltr>Volume</Ltr> بهترین انتخاب برای دادهٔ پایدار است. Docker خودش آن را
        می‌سازد و در مسیری مدیریت‌شده روی میزبان نگه می‌دارد. چون Docker مالک
        آن است، در همهٔ سیستم‌عامل‌ها رفتار یکسان دارد و با{' '}
        <Ltr>docker volume</Ltr> می‌توانید آن را فهرست، پشتیبان‌گیری و پاک کنید.
      </p>
      <CodeBlock code={volumeExample} language="bash" filename="terminal" />
      <p>
        وقتی یک <Ltr>Volume</Ltr> نام‌دار را به کانتینر متصل می‌کنید، داده مستقل
        از عمر کانتینر است. حتی اگر کانتینر را حذف کنید، Volume باقی می‌ماند تا
        خودتان آن را پاک کنید.
      </p>

      <h2>Bind Mount</h2>
      <p>
        در <Ltr>Bind Mount</Ltr> یک مسیر از فایل‌سیستم میزبان را مستقیم داخل
        کانتینر می‌بینید. این برای توسعهٔ محلی عالی است: کد را روی میزبان تغییر
        می‌دهید و کانتینر فوراً همان فایل را می‌بیند. اما داده در اختیار میزبان
        است و مجوزها و ساختار پوشه‌ها باید درست تنظیم شوند.
      </p>
      <CodeBlock code={bindExample} language="bash" filename="terminal" />
      <Callout variant="warning" title="مسیر میزبان باید مطلق باشد">
        در <Ltr>Bind Mount</Ltr> مسیر سمت میزبان باید مطلق باشد. اگر مسیر نسبی
        بدهید، Docker ممکن است آن را به‌عنوان نام <Ltr>Volume</Ltr> تفسیر کند و
        نتیجهٔ غیرمنتظره بگیرید.
      </Callout>

      <h2>tmpfs</h2>
      <p>
        <Ltr>tmpfs</Ltr> داده را فقط در حافظهٔ میزبان نگه می‌دارد و هیچ چیزی روی
        دیسک نوشته نمی‌شود. با توقف کانتینر داده از بین می‌رود. برای فایل‌های
        موقت، کش و داده‌های حساسی که نباید روی دیسک بمانند مناسب است.
      </p>
      <CodeBlock code={tmpfsExample} language="bash" filename="terminal" />

      <h2>کدام را انتخاب کنیم؟</h2>
      <ul>
        <li>
          <strong>دادهٔ پایگاه‌داده و فایل‌های سرویس:</strong> <Ltr>Volume</Ltr>.
        </li>
        <li>
          <strong>کد و پیکربندی در حال توسعه:</strong> <Ltr>Bind Mount</Ltr>.
        </li>
        <li>
          <strong>فایل موقت و دادهٔ حساس:</strong> <Ltr>tmpfs</Ltr>.
        </li>
        <li>
          <strong>نیاز به دسترسی مستقیم از میزبان:</strong> <Ltr>Bind Mount</Ltr>.
        </li>
      </ul>

      <DeepDive title="نحو -v در برابر --mount و گزینه‌های پیشرفته">
        <DeepDiveSection title="تفاوت -v و --mount">
          <p>
            <Ltr>-v</Ltr> کوتاه و پرکاربرد است، اما <Ltr>--mount</Ltr> صریح‌تر
            و خواناتر است و خطاهای تایپی را زودتر نشان می‌دهد. در اسکریپت‌های
            تولیدی، <Ltr>--mount</Ltr> انتخاب بهتری است.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="read-only">
          <p>
            با افزودن <Ltr>:ro</Ltr> در <Ltr>-v</Ltr> یا{' '}
            <Ltr>readonly</Ltr> در <Ltr>--mount</Ltr>، فایل‌سیستم را فقط‌خواندنی
            می‌کنید. این کار جلوی تغییر ناخواستهٔ پیکربندی از داخل کانتینر را
            می‌گیرد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="propagation در Bind Mount">
          <p>
            گزینهٔ <Ltr>bind-propagation</Ltr> تعیین می‌کند تغییرهای mount در
            میزبان یا کانتینر چطور دیده شوند. مقادیر رایج{' '}
            <Ltr>rprivate</Ltr> (پیش‌فرض)، <Ltr>rslave</Ltr> و{' '}
            <Ltr>shared</Ltr> هستند و بیشتر در سناریوهای پیشرفتهٔ mount لازم
            می‌شوند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>استفاده از Bind Mount برای دادهٔ پایگاه‌داده:</strong> مجوزها و
          کارایی به‌راحتی خراب می‌شوند.
        </li>
        <li>
          <strong>مسیر نسبی در Bind Mount:</strong> به‌جای پوشه، یک Volume ناخواسته
          ساخته می‌شود.
        </li>
        <li>
          <strong>انتظار ماندگاری از tmpfs:</strong> با توقف کانتینر داده پاک می‌شود.
        </li>
        <li>
          <strong>فراموش کردن ro برای پیکربندی:</strong> کانتینر می‌تواند فایل
          میزبان را تغییر دهد.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>Volume</Ltr> برای دادهٔ پایدار، <Ltr>Bind Mount</Ltr> برای توسعه و
        دسترسی مستقیم به فایل‌های میزبان، و <Ltr>tmpfs</Ltr> برای دادهٔ موقت در
        حافظه است. انتخاب درست به مالکیت داده و عمر مورد انتظار آن بستگی دارد.
      </p>
    </>
  )
}
