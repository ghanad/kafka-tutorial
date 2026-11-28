import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const lifecycle = `# ساخت بدون اجرا
docker create --name web nginx:1.27

# اجرا
docker start web

# توقف نرم (SIGTERM، سپس SIGKILL بعد از مهلت)
docker stop web

# توقف فوری
docker kill web

# توقف موقت فرایند
docker pause web
docker unpause web

# حذف کانتینر متوقف‌شده
docker rm web`

const psStates = `$ docker ps -a
CONTAINER ID   IMAGE        STATUS                     NAMES
9f2a1c...      nginx:1.27   Up 2 minutes               web
3b7d4e...      nginx:1.27   Exited (0) 5 minutes ago   old-web`

export function DockerContainerLifecycleContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کانتینر یک فرایند است، پس وضعیت‌هایش هم مثل یک فرایند است. شناختن
        وضعیت‌ها کمک می‌کند بدانید چرا یک کانتینر «بالا» نیست و چه دستوری باید
        بزنید. در این درس چرخهٔ عمر کامل را می‌بینیم.
      </p>

      <h2>وضعیت‌های اصلی</h2>
      <table>
        <thead>
          <tr>
            <th>وضعیت</th>
            <th>معنی</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>created</Ltr></td>
            <td>ساخته شده اما فرایندش هنوز اجرا نشده</td>
          </tr>
          <tr>
            <td><Ltr>running</Ltr></td>
            <td>فرایند اصلی در حال اجراست</td>
          </tr>
          <tr>
            <td><Ltr>paused</Ltr></td>
            <td>فرایند موقتاً متوقف شده اما حافظه‌اش حفظ می‌شود</td>
          </tr>
          <tr>
            <td><Ltr>exited</Ltr></td>
            <td>فرایند اصلی تمام شده؛ کانتینر هنوز وجود دارد</td>
          </tr>
          <tr>
            <td><Ltr>dead</Ltr></td>
            <td>وضعیت خطا در حذف یا مدیریت کانتینر</td>
          </tr>
        </tbody>
      </table>

      <h2>دستورهای چرخه عمر</h2>
      <CodeBlock code={lifecycle} language="bash" filename="terminal" />
      <p>
        تفاوت <Ltr>create</Ltr> و <Ltr>run</Ltr> این است که <Ltr>run</Ltr> معادل{' '}
        <Ltr>create</Ltr> به‌همراه <Ltr>start</Ltr> است. <Ltr>stop</Ltr> اول
        سیگنال <Ltr>SIGTERM</Ltr> می‌فرستد و اگر فرایند در مهلت پیش‌فرض (ده
        ثانیه) خارج نشود، <Ltr>SIGKILL</Ltr> می‌زند.
      </p>

      <h2>stop در برابر kill</h2>
      <p>
        <Ltr>stop</Ltr> فرصت خروج تمیز می‌دهد: برنامه می‌تواند اتصال‌ها را ببندد
        و داده را ذخیره کند. <Ltr>kill</Ltr> بلافاصله فرایند را می‌کشد و ممکن
        است باعث از دست رفتن داده یا فایل نیمه‌کاره شود. در عمل همیشه اول{' '}
        <Ltr>stop</Ltr> بزنید.
      </p>

      <h2>چرا کانتینر متوقف‌شده فضای دیسک می‌گیرد؟</h2>
      <p>
        وقتی کانتینر متوقف می‌شود، لایهٔ قابل نوشتن و متادیتایش باقی می‌ماند تا
        بتوانید لاگش را بخوانید یا بعداً دوباره شروعش کنید. تا وقتی{' '}
        <Ltr>docker rm</Ltr> نزنید، آن کانتینر وجود دارد و فضا مصرف می‌کند.
      </p>
      <CodeBlock code={psStates} language="bash" filename="terminal" />
      <p>
        در <Ltr>docker ps -a</Ltr> وضعیت <Ltr>Exited (0)</Ltr> یعنی فرایند با
        کد خروج صفر تمام شده است. کد خروج غیرصفر نشانهٔ خطاست. در فصل لاگ و
        عیب‌یابی این کدها را کامل بررسی می‌کنیم.
      </p>

      <Callout variant="tip" title="حذف خودکار با --rm">
        اگر کانتینر فقط برای یک کار موقت است، از <Ltr>--rm</Ltr> استفاده کنید
        تا بعد از خروج خودکار حذف شود و فضای دیسک انباشته نشود.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        کانتینر از <Ltr>created</Ltr> به <Ltr>running</Ltr> می‌رود، می‌تواند
        موقتاً متوقف یا متوقف شود و تا حذف نشود باقی می‌ماند. <Ltr>stop</Ltr>{' '}
        خروج تمیز و <Ltr>kill</Ltr> خروج فوری است. در درس بعد پرکاربردترین
        گزینه‌های <Ltr>docker run</Ltr> را می‌بینیم.
      </p>
    </>
  )
}
