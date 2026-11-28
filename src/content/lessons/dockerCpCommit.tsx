import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const cpCommands = `# کپی از میزبان به کانتینر
docker cp ./config.yaml web:/etc/app/config.yaml

# کپی از کانتینر به میزبان
docker cp web:/var/log/app.log ./app.log`

const commitCommand = `# ساخت ایمیج از وضعیت فعلی کانتینر
docker commit web mycompany/web-debug:snapshot-1

# بررسی ایمیج ساخته‌شده
docker history mycompany/web-debug:snapshot-1`

export function DockerCpCommitContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        گاهی می‌خواهید فایلی را به کانتینر بدهید یا از آن بگیرید، و گاهی وسوسه
        می‌شوید تغییرات یک کانتینر را به ایمیج تبدیل کنید. اولی کار روزمره است؛
        دومی معمولاً تله است. در این درس هر دو را می‌بینیم و دلیل پرهیز از{' '}
        <Ltr>commit</Ltr> را روشن می‌کنیم.
      </p>

      <h2>انتقال فایل با cp</h2>
      <CodeBlock code={cpCommands} language="bash" filename="terminal" />
      <p>
        <Ltr>docker cp</Ltr> در هر دو جهت کار می‌کند و برای انتقال سریع یک فایل
        پیکربندی یا بیرون کشیدن لاگ مفید است. اما برای دادهٔ پایدار از{' '}
        <Ltr>Volume</Ltr> استفاده کنید، چون فایل‌های کپی‌شده در لایهٔ کانتینر
        با حذف کانتینر از بین می‌روند.
      </p>

      <h2>commit: ساخت ایمیج از کانتینر</h2>
      <CodeBlock code={commitCommand} language="bash" filename="terminal" />
      <p>
        <Ltr>docker commit</Ltr> وضعیت فعلی لایهٔ قابل نوشتن کانتینر را به یک
        ایمیج جدید تبدیل می‌کند. در نگاه اول راحت است: وارد کانتینر شوید، چیزی
        نصب کنید و از آن ایمیج بسازید. اما در عمل مشکلات جدی دارد.
      </p>

      <h2>چرا commit توصیه نمی‌شود؟</h2>
      <ul>
        <li>
          <strong>قابل بازتولید نیست:</strong> هیچ سندی از مراحل وجود ندارد؛
          نمی‌دانید ایمیج دقیقاً چطور ساخته شده است.
        </li>
        <li>
          <strong>قابل بازبینی نیست:</strong> تغییرات در یک لایهٔ مبهم پنهان
          می‌شوند، نه در دستورهای خوانای <Ltr>Dockerfile</Ltr>.
        </li>
        <li>
          <strong>حجم اضافه:</strong> فایل‌های موقت، کش و لاگ هم وارد ایمیج
          می‌شوند.
        </li>
        <li>
          <strong>امنیت:</strong> ممکن است ناخواسته رمز یا دادهٔ حساس را وارد
          ایمیج کنید.
        </li>
      </ul>
      <p>
        راه درست این است که تغییر را در <Ltr>Dockerfile</Ltr> بنویسید و ایمیج را
        با <Ltr>docker build</Ltr> بسازید. آن‌وقت ایمیج شما نسخه‌بندی، بازبینی و
        بازتولیدپذیر است.
      </p>

      <Callout variant="danger" title="commit را به تولید نبرید">
        <Ltr>commit</Ltr> فقط برای آزمایش سریع یا نجات موقت یک وضعیت است. برای
        هر ایمیجی که قرار است نگه‌داری شود، از <Ltr>Dockerfile</Ltr> استفاده
        کنید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        <Ltr>docker cp</Ltr> برای انتقال فایل است و <Ltr>docker commit</Ltr> برای
        ساخت ایمیج از یک کانتینر. اولی مفید است، دومی به‌ندرت انتخاب درست است.
        در درس بعد می‌بینیم چطور ایمیج را بدون Registry جابه‌جا کنیم.
      </p>
    </>
  )
}
