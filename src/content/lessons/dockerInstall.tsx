import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const ubuntuInstall = `# نصب Docker Engine روی اوبونتو
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

# افزودن کلید و مخزن رسمی
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \\
  | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) \\
signed-by=/etc/apt/keyrings/docker.gpg] \\
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" \\
  | sudo tee /etc/apt/sources.list.d/docker.list

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin`

const rootlessSetup = `# اجرای Rootless Docker برای کاربر جاری
dockerd-rootless-setuptool.sh install

# تنظیم متغیر محیطی برای اتصال CLI به Daemon کاربر
export DOCKER_HOST=unix://$XDG_RUNTIME_DIR/docker.sock

# بررسی اینکه Daemon بدون root اجرا می‌شود
docker info --format '{{.SecurityOptions}}'`

export function DockerInstallContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        Docker را می‌توان روی لینوکس، مک و ویندوز نصب کرد، اما روش و معنای نصب
        در هرکدام متفاوت است. در این درس مسیر نصب روی لینوکس را می‌بینیم، تفاوت
        Docker Engine با Docker Desktop را روشن می‌کنیم و <Ltr>Rootless
        mode</Ltr> را معرفی می‌کنیم.
      </p>

      <h2>Docker Engine در برابر Docker Desktop</h2>
      <table>
        <thead>
          <tr>
            <th>گزینه</th>
            <th>برای چه کسی</th>
            <th>نکته</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Ltr>Docker Engine</Ltr></td>
            <td>سرورهای لینوکس</td>
            <td>Daemon بومی، بدون رابط گرافیکی</td>
          </tr>
          <tr>
            <td><Ltr>Docker Desktop</Ltr></td>
            <td>مک و ویندوز</td>
            <td>یک ماشین مجازی سبک را پشت صحنه اجرا می‌کند</td>
          </tr>
        </tbody>
      </table>
      <p>
        روی مک و ویندوز، Docker Desktop یک <Ltr>VM</Ltr> کوچک می‌سازد چون هستهٔ
        آن سیستم‌ها امکانات <Ltr>Namespace</Ltr> لینوکس را ندارند. روی لینوکس،
        Docker Engine مستقیم روی هستهٔ میزبان اجرا می‌شود و سبک‌تر است.
      </p>

      <h2>نصب روی لینوکس</h2>
      <p>
        بهترین روش، استفاده از مخزن رسمی است. نمونهٔ اوبونتو:
      </p>
      <CodeBlock code={ubuntuInstall} language="bash" filename="terminal" />
      <p>
        بعد از نصب، سرویس <Ltr>docker</Ltr> را فعال کنید و با{' '}
        <Ltr>docker version</Ltr> و <Ltr>docker info</Ltr> صحت نصب را بررسی
        کنید. اگر نمی‌خواهید هر بار <Ltr>sudo</Ltr> بزنید، کاربر را به گروه{' '}
        <Ltr>docker</Ltr> اضافه کنید؛ اما توجه کنید که عضویت در این گروه عملاً
        معادل دسترسی root است.
      </p>

      <h2>Rootless mode چیست؟</h2>
      <p>
        به‌طور پیش‌فرض Daemon با کاربر <Ltr>root</Ltr> اجرا می‌شود. این یعنی اگر
        کسی از کانتینر فرار کند، دسترسی root میزبان را دارد. در{' '}
        <Ltr>Rootless mode</Ltr>، خود Daemon و کانتینرها با کاربر عادی اجرا
        می‌شوند و از <Ltr>user namespace</Ltr> برای نگاشت استفاده می‌کنند.
      </p>
      <CodeBlock code={rootlessSetup} language="bash" filename="terminal" />
      <p>
        در این حالت حتی اگر کانتینر به root داخل خودش برسد، در واقعیت یک کاربر
        بی‌اختیار روی میزبان است. Rootless برای محیط‌های اشتراکی و امنیت بالاتر
        توصیه می‌شود، هرچند برخی قابلیت‌ها مثل پورت‌های زیر ۱۰۲۴ یا{' '}
        <Ltr>overlay</Ltr> خاص ممکن است محدود شوند.
      </p>

      <Callout variant="danger" title="گروه docker یعنی root">
        اضافه کردن کاربر به گروه <Ltr>docker</Ltr> راحتی زیادی می‌دهد، اما آن
        کاربر می‌تواند کانتینری با دسترسی کامل به میزبان اجرا کند. اگر امنیت
        مهم است، Rootless را جدی بگیرید.
      </Callout>

      <h2>جمع‌بندی</h2>
      <p>
        روی لینوکس از Docker Engine و روی مک و ویندوز از Docker Desktop استفاده
        کنید. Rootless mode امنیت را بالا می‌برد و برای محیط‌های حساس انتخاب
        بهتری است. حالا آماده‌اید اولین کانتینر را اجرا کنید.
      </p>
    </>
  )
}
