import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const manageVolumes = `# ساخت، فهرست و بررسی
docker volume create db-data
docker volume ls
docker volume inspect db-data

# حذف یک Volume مشخص
docker volume rm db-data

# حذف Volumeهای بی‌استفاده
docker volume prune`

const namedVsAnonymous = `# Volume نام‌دار: نام را خودتان انتخاب می‌کنید
docker run -d --name db1 -v db-data:/var/lib/postgresql/data postgres:16

# Volume بی‌نام: Docker یک نام تصادفی می‌سازد
docker run -d --name db2 -v /var/lib/postgresql/data postgres:16

# فهرست Volumeها و اتصالشان به کانتینرها
docker volume ls
docker ps --format '{{.Names}} {{.Mounts}}'`

const autoRemove = `# --rm کانتینر را پس از خروج حذف می‌کند
docker run --rm -v /data alpine true

# Volume بی‌نامِ آن هم حذف می‌شود
docker volume ls

# اما Volume نام‌دار با --rm پاک نمی‌شود
docker run --rm -v keep-me:/data alpine true
docker volume ls | grep keep-me`

export function DockerVolumeManagementContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Volume</Ltr>ها دو نوع‌اند: نام‌دار و بی‌نام. تفاوتشان فقط در اسم
        نیست؛ روی اینکه چه کسی آن را مدیریت می‌کند و کِی پاک می‌شود هم اثر دارد.
        در این درس می‌بینیم Volumeها را چطور بسازیم، بررسی کنیم و بدون حذف دادهٔ
        اشتباه پاک‌سازی کنیم.
      </p>

      <h2>دستورهای پایه</h2>
      <CodeBlock code={manageVolumes} language="bash" filename="terminal" />
      <p>
        <Ltr>docker volume inspect</Ltr> مسیر واقعی Volume روی میزبان، درایور و
        برچسب‌ها را نشان می‌دهد. این خروجی برای عیب‌یابی و پشتیبان‌گیری لازم
        می‌شود.
      </p>

      <h2>نام‌دار در برابر بی‌نام</h2>
      <p>
        اگر در <Ltr>-v</Ltr> سمت چپ دونقطه یک نام بنویسید، Volume نام‌دار
        می‌سازید. اگر فقط مسیر کانتینر را بدهید، Docker یک Volume بی‌نام با نام
        تصادفی می‌سازد. Volume نام‌دار را می‌توانید در چند کانتینر و در چند بار
        اجرا دوباره استفاده کنید؛ Volume بی‌نام عملاً به همان کانتینر گره خورده
        است.
      </p>
      <CodeBlock code={namedVsAnonymous} language="bash" filename="terminal" />
      <table>
        <thead>
          <tr>
            <th>ویژگی</th>
            <th>Volume نام‌دار</th>
            <th>Volume بی‌نام</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>نام</td>
            <td>انتخاب شما</td>
            <td>تصادفی</td>
          </tr>
          <tr>
            <td>استفادهٔ دوباره</td>
            <td>آسان</td>
            <td>سخت</td>
          </tr>
          <tr>
            <td>حذف با <Ltr>--rm</Ltr></td>
            <td>خیر</td>
            <td>بله</td>
          </tr>
          <tr>
            <td>کاربرد</td>
            <td>دادهٔ پایدار</td>
            <td>دادهٔ موقت کانتینر</td>
          </tr>
        </tbody>
      </table>

      <h2>کِی Volume بی‌نام پاک می‌شود؟</h2>
      <p>
        Volume بی‌نام تا وقتی کانتینری به آن متصل است باقی می‌ماند. اگر کانتینر
        را با <Ltr>--rm</Ltr> اجرا کنید، پس از خروج کانتینر Volume بی‌نام هم حذف
        می‌شود. اما Volume نام‌دار با <Ltr>--rm</Ltr> پاک نمی‌شود و باید صریحاً
        آن را حذف کنید.
      </p>
      <CodeBlock code={autoRemove} language="bash" filename="terminal" />
      <Callout variant="warning" title="Volumeهای بی‌نام به‌سرعت زیاد می‌شوند">
        هر اجرای <Ltr>docker run</Ltr> با Volume بی‌نام یک Volume تازه می‌سازد.
        اگر کانتینرها را بدون <Ltr>--rm</Ltr> حذف کنید، این Volumeها باقی
        می‌مانند و فضای دیسک را پر می‌کنند.
      </Callout>

      <h2>پاک‌سازی ایمن</h2>
      <p>
        <Ltr>docker volume prune</Ltr> فقط Volumeهایی را حذف می‌کند که به هیچ
        کانتینری متصل نیستند. با این حال، Volumeهای نام‌دارِ سرویس‌های خاموش هم
        «بی‌استفاده» حساب می‌شوند. قبل از اجرا فهرست را ببینید و اگر مطمئن
        نیستید، Volumeهای مهم را با برچسب مشخص کنید.
      </p>
      <Callout variant="danger" title="prune روی دادهٔ پایگاه‌داده">
        اگر پایگاه‌داده‌ای را موقتاً متوقف کرده‌اید، Volume آن «بی‌استفاده» است و
        ممکن است با <Ltr>docker volume prune</Ltr> پاک شود. در محیط تولید از
        برچسب و سیاست پشتیبان‌گیری استفاده کنید.
      </Callout>

      <DeepDive title="برچسب، فیلتر و مدیریت Volume در مقیاس">
        <DeepDiveSection title="برچسب‌گذاری">
          <p>
            با <Ltr>--label app=shop</Ltr> در زمان ساخت Volume می‌توانید آن را
            دسته‌بندی کنید. بعداً با <Ltr>docker volume ls --filter label=app=shop</Ltr>{' '}
            فقط Volumeهای همان برنامه را می‌بینید و پاک‌سازی هدفمندتر می‌شود.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="فیلتر dangling">
          <p>
            <Ltr>docker volume ls --filter dangling=true</Ltr> Volumeهای بدون
            اتصال را نشان می‌دهد. این فهرست پیش از پاک‌سازی، دید بهتری از آنچه
            واقعاً رها شده می‌دهد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Volume در Compose">
          <p>
            در <Ltr>docker compose</Ltr> بخش <Ltr>volumes</Ltr> در بالای فایل،
            Volumeهای نام‌دار را تعریف می‌کند و سرویس‌ها با نام به آن‌ها وصل
            می‌شوند. این تعریف صریح از ساخت Volumeهای بی‌نامِ ناخواسته جلوگیری
            می‌کند.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>رها کردن Volumeهای بی‌نام:</strong> رشد پنهان مصرف دیسک.
        </li>
        <li>
          <strong>prune بدون بررسی:</strong> حذف Volume سرویس خاموش.
        </li>
        <li>
          <strong>نام‌گذاری متناقض:</strong> دشواری در پیدا کردن Volume درست.
        </li>
        <li>
          <strong>تصور اینکه --rm همه‌چیز را پاک می‌کند:</strong> Volume نام‌دار
          باقی می‌ماند.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        برای دادهٔ پایدار از Volume نام‌دار استفاده کنید، Volumeهای بی‌نام را
        موقت بدانید و پیش از هر پاک‌سازی فهرست و برچسب‌ها را بررسی کنید. مدیریت
        درست Volume همان مدیریت درست فضای دیسک است.
      </p>
    </>
  )
}
