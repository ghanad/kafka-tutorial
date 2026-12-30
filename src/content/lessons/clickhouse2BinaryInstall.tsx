import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const installRepo = `sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg
curl -fsSL https://packages.clickhouse.com/rpm/lts/repodata/repomd.xml.key | sudo gpg --dearmor -o /usr/share/keyrings/clickhouse-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/clickhouse-keyring.gpg arch=$(dpkg --print-architecture)] https://packages.clickhouse.com/deb stable main" | sudo tee /etc/apt/sources.list.d/clickhouse.list
sudo apt-get update
sudo apt-get install clickhouse-server clickhouse-client`

const installOffline = `sudo dpkg -i clickhouse-server_<version>_amd64.deb
sudo dpkg -i clickhouse-client_<version>_amd64.deb`

const serviceCommands = `sudo systemctl enable --now clickhouse-server
sudo systemctl status clickhouse-server --no-pager`

const loopbackConfig = `<clickhouse>
  <listen_host>127.0.0.1</listen_host>
</clickhouse>`

const healthCheck = `clickhouse-client --query "SELECT 1"`

export function Clickhouse2BinaryInstallContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تیم بانک آرین تصمیم گرفت محیط آزمایشگاهی روی یک ماشین مجازی{' '}
        <Ltr>Ubuntu 22.04</Ltr> با ۸ هسته و ۳۲ گیگابایت رم و یک دیسک{' '}
        <Ltr>SSD</Ltr> راه بیندازد. قبل از هر کاری دو نکته را بررسی کردند. اول،{' '}
        <Ltr>ClickHouse</Ltr> به‌صورت پیش‌فرض از حافظه‌ی زیاد برای کش و اجرای
        موازی استفاده می‌کند، پس رم کم باعث خطاهای حافظه می‌شود. دوم، دیسک{' '}
        <Ltr>SSD</Ltr> تفاوت زیادی در سرعت <Ltr>merge</Ltr> و خواندن ایجاد
        می‌کند و این هزینه‌ی اختیاری نیست.
      </p>

      <h2>نصب از مخزن رسمی</h2>

      <p>
        نصب با باینری یعنی گرفتن بسته‌ی رسمی و اجرای آن به‌عنوان سرویس سیستم.
        راه رسمی، اضافه کردن مخزن بسته است: سه خط دستور روی همان خط فرمان
        کلاسیک؛ افزودن کلید مخزن، نوشتن آدرس مخزن در فایل{' '}
        <Ltr>/etc/apt/sources.list.d</Ltr> و بعد به‌روزرسانی و نصب. بسته‌ی{' '}
        <Ltr>clickhouse-server</Ltr> همراهش <Ltr>clickhouse-client</Ltr> را هم
        می‌آورد. اگر ماشین به اینترنت دسترسی ندارد، که در شبکه‌ی بانک معمولاً
        همین‌طور است، بسته‌ی <Ltr>.deb</Ltr> را بیرون دانلود می‌کنند، به شبکه
        منتقل می‌کنند و با نصب محلی نصب می‌کنند.
      </p>

      <CodeBlock code={installRepo} language="bash" filename="terminal" />

      <CodeBlock code={installOffline} language="bash" filename="offline terminal" />

      <p>
        برای لینوکس‌های مبتنی بر <Ltr>rpm</Ltr> هم بسته‌ی رسمی وجود دارد و روند
        مشابه است.
      </p>

      <h2>سرویس systemd و بررسی سلامت</h2>

      <p>
        بعد از نصب، سرویس با <Ltr>systemd</Ltr> مدیریت می‌شود. با{' '}
        <Ltr>systemctl enable</Ltr> و <Ltr>systemctl start</Ltr> سرویس را بالا
        می‌آورند و با <Ltr>systemctl status</Ltr> وضعیتش را می‌بینند.
      </p>

      <CodeBlock code={serviceCommands} language="bash" filename="terminal" />

      <Callout variant="warning" title="کاربر سرویس را جدی بگیرید">
        <p>
          سرویس به‌صورت پیش‌فرض با کاربر <Ltr>clickhouse</Ltr> اجرا می‌شود. اگر
          داده را در مسیری بگذارید که این کاربر اجازه‌ی نوشتن ندارد، سرویس اصلاً
          بالا نمی‌آید یا در لاگ خطای دسترسی می‌دهد.
        </p>
      </Callout>

      <p>
        برای بررسی سلامت، دو کار ساده انجام می‌دهند. اول، تنظیم سرویس که فقط
        روی <Ltr>loopback</Ltr> گوش بدهد تا در مرحله‌ی آزمایش کسی از بیرون به آن
        دسترسی نداشته باشد. این تغییر را در یک فایل جداگانه زیر{' '}
        <Ltr>/etc/clickhouse-server/config.d</Ltr> می‌گذاریم. دوم، یک کوئری ساده
        مثل <Ltr>SELECT 1</Ltr> از طریق کلاینت.
      </p>

      <CodeBlock
        code={loopbackConfig}
        language="xml"
        filename="config.d/99-loopback.xml"
      />

      <CodeBlock code={healthCheck} language="bash" filename="terminal" />

      <p>
        اگر پاسخ برگشت، یعنی هم سرور و هم کلاینت و هم پروتکل بومی روی پورت{' '}
        <Ltr>9000</Ltr> کار می‌کنند. پورت <Ltr>8123</Ltr> برای <Ltr>HTTP</Ltr>{' '}
        است.
      </p>

      <h2>نکات عملی و جمع‌بندی</h2>

      <p>
        چند نکته‌ی عملی که بعداً وقت تیم را نجات داد. نسخه‌ی <Ltr>ClickHouse</Ltr>{' '}
        را از ابتدا در مستندات ثبت کنید، چون قابلیت‌هایی مثل{' '}
        <Ltr>backup</Ltr> و بعضی اجزای <Ltr>SQL</Ltr> بین نسخه‌ها تفاوت دارند.
        پورت‌های ۹۰۰۰ و ۸۱۲۳ و ۹۰۰۹ نباید با سرویس دیگری در سرور تداخل داشته
        باشند. و مهم‌تر از همه، اگر قصد دارید فضای دیسک را جدا کنید، مسیر داده را
        از همان ابتدا مشخص کنید؛ تغییر آن روی سروری که داده دارد کار ساده‌ای
        نیست.
      </p>

      <Callout variant="tip" title="در محیط بانک، ارتقا یک تغییر برنامه‌ریزی‌شده است">
        <p>
          اگر سرور شما سیم‌لینک دارد یا اینترنت محدود است، همیشه بسته را با
          نسخه‌ی مشخص پین کنید و از ارتقای خودکار سرسری بگذرید. در محیط تولید
          بانک، ارتقا یک اتفاق شبانه نیست؛ بخشی از یک برنامه‌ی تغییر است.
        </p>
      </Callout>
    </>
  )
}
