import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'
import { DockerRunPathExplainer } from '../../components/simulators/DockerRunPathExplainer'

const dockerInfo = `$ docker info
Server:
 Containers: 3
  Running: 1
 Server Version: 27.3.1
 Storage Driver: overlay2
 Cgroup Driver: systemd
 Runtimes: runc io.containerd.runc.v2
 Default Runtime: runc`

const psTree = `# فرایندهای اصلی روی میزبان
$ ps -eo pid,comm | grep -E "dockerd|containerd|runc|shim"
  812 dockerd
  845 containerd
 2310 containerd-shim-runc-v2
 2331 sh`

export function DockerArchitectureContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        وقتی <Ltr>docker run</Ltr> را تایپ می‌کنید، یک زنجیره از اجزا درگیر
        می‌شوند. شناختن این زنجیره کمک می‌کند بفهمید خطاها از کجا می‌آیند و
        چرا Docker فقط یک برنامهٔ تک‌تکه نیست. در این درس مسیر یک دستور را از
        ترمینال تا اجرای واقعی فرایند دنبال می‌کنیم.
      </p>

      <h2>چهار بازیگر اصلی</h2>
      <p>
        معماری Docker از چند لایه تشکیل شده که هرکدام مسئولیت مشخصی دارند:
      </p>
      <table>
        <thead>
          <tr>
            <th>جزء</th>
            <th>نقش</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>docker</Ltr> (CLI)</td>
            <td>دستور شما را می‌گیرد و از طریق API به Daemon می‌فرستد</td>
          </tr>
          <tr>
            <td><Ltr>dockerd</Ltr> (Daemon)</td>
            <td>مدیریت ایمیج‌ها، شبکه، Volume و دریافت درخواست‌ها</td>
          </tr>
          <tr>
            <td><Ltr>containerd</Ltr></td>
            <td>مدیریت چرخه عمر کانتینر و کشیدن ایمیج</td>
          </tr>
          <tr>
            <td><Ltr>runc</Ltr></td>
            <td>ساخت واقعی کانتینر با فراخوانی مستقیم امکانات هسته</td>
          </tr>
        </tbody>
      </table>

      <h2>مسیر یک دستور docker run</h2>
      <ol>
        <li>
          <strong>CLI:</strong> دستور <Ltr>docker run nginx</Ltr> را می‌خواند و
          به یک درخواست HTTP روی سوکت Daemon تبدیل می‌کند.
        </li>
        <li>
          <strong>dockerd:</strong> درخواست را می‌پذیرد، بررسی می‌کند ایمیج
          وجود دارد یا نه و اگر نبود از Registry می‌کشد.
        </li>
        <li>
          <strong>containerd:</strong> ایمیج را آماده می‌کند و یک{' '}
          <Ltr>shim</Ltr> برای کانتینر می‌سازد.
        </li>
        <li>
          <strong>runc:</strong> با استفاده از <Ltr>Namespace</Ltr> و{' '}
          <Ltr>Cgroup</Ltr> کانتینر را می‌سازد و فرایند را اجرا می‌کند.
        </li>
        <li>
          <strong>shim:</strong> بعد از اجرا زنده می‌ماند تا فرایند کانتینر را
          مدیریت کند، حتی اگر Daemon ری‌استارت شود.
        </li>
      </ol>

      <p>
        در نمودار تعاملی زیر همین مسیر را گام‌به‌گام ببینید؛ در هر گام فقط
        جزئی روشن می‌شود که همان لحظه در حال کار است و بقیه کمرنگ می‌مانند.
      </p>
      <DockerRunPathExplainer />

      <CodeBlock code={psTree} language="bash" filename="terminal" />
      <p>
        در خروجی بالا می‌بینید که <Ltr>dockerd</Ltr>، <Ltr>containerd</Ltr> و
        یک <Ltr>shim</Ltr> جدا برای کانتینر وجود دارند. این جداسازی باعث می‌شود
        ری‌استارت Daemon، کانتینرهای در حال اجرا را از بین نبرد؛ همان‌طور که در
        گام ۸ دیدید، <Ltr>shim</Ltr> بعد از خروج <Ltr>runc</Ltr> زنده می‌ماند.
      </p>

      <h2>چرا این همه لایه؟</h2>
      <p>
        ممکن است بپرسید چرا Docker همهٔ کارها را در یک برنامه انجام نمی‌دهد. جدا
        کردن لایه‌ها سه مزیت دارد:
      </p>
      <ul>
        <li>
          <strong>استانداردسازی:</strong> <Ltr>containerd</Ltr> می‌تواند مستقل
          از Docker استفاده شود؛ Kubernetes هم از آن استفاده می‌کند.
        </li>
        <li>
          <strong>پایداری:</strong> <Ltr>runc</Ltr> فقط یک کار می‌کند و کوچک و
          قابل ممیزی است.
        </li>
        <li>
          <strong>انعطاف:</strong> می‌توان <Ltr>runtime</Ltr> را عوض کرد بدون
          تغییر تجربهٔ کاربری CLI.
        </li>
      </ul>
      <CodeBlock code={dockerInfo} language="bash" filename="terminal" />
      <p>
        خروجی <Ltr>docker info</Ltr> هم نشان می‌دهد Daemon از چه درایور
        ذخیره‌سازی و چه <Ltr>runtime</Ltr>هایی استفاده می‌کند. این اطلاعات در
        عیب‌یابی بسیار مفیدند.
      </p>

      <Callout variant="info" title="CLI و Daemon می‌توانند جدا باشند">
        <Ltr>docker</Ltr> فقط یک کلاینت است. می‌توانید آن را روی لپ‌تاپ داشته
        باشید و به Daemon روی یک سرور دور وصل شوید. به همین دلیل{' '}
        <Ltr>DOCKER_HOST</Ltr> وجود دارد.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        Docker یک زنجیره است: CLI درخواست می‌فرستد، Daemon مدیریت می‌کند،{' '}
        <Ltr>containerd</Ltr> چرخه عمر را می‌گرداند و <Ltr>runc</Ltr> کانتینر
        را واقعاً می‌سازد. درک این زنجیره در عیب‌یابی و فهم تفاوت Docker با
        ابزارهای دیگر حیاتی است. درس بعد همین تفاوت‌ها را از دید استانداردهای{' '}
        <Ltr>OCI</Ltr> بررسی می‌کند.
      </p>
    </>
  )
}
