import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const installClickhouse = `sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg
curl -fsSL https://packages.clickhouse.com/rpm/lts/repodata/repomd.xml.key | sudo gpg --dearmor -o /usr/share/keyrings/clickhouse-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/clickhouse-keyring.gpg arch=$(dpkg --print-architecture)] https://packages.clickhouse.com/deb stable main" | sudo tee /etc/apt/sources.list.d/clickhouse.list
sudo apt-get update
sudo apt-get install clickhouse-server clickhouse-client
sudo systemctl enable --now clickhouse-server
clickhouse-client --password --query 'SELECT version(), hostName()'`

export function ClickhouseLinuxContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        روی یک ماشین آزمایشی تازه با <Ltr>Ubuntu</Ltr> یا <Ltr>Debian</Ltr>{' '}
        شروع می‌کنیم. فعلاً فقط خودمان از همان ماشین وصل می‌شویم. پورت عمومی لازم
        نداریم. مسیر زیر برای بسته‌های رسمی است؛ پیش از اجرا، کلید و آدرس مخزن را
        با{' '}
        <a
          href="https://clickhouse.com/docs/install/debian_ubuntu"
          target="_blank"
          rel="noreferrer"
        >
          راهنمای نصب
        </a>{' '}
        تطبیق بدهید.
      </p>

      <CodeBlock code={installClickhouse} language="bash" filename="terminal" />

      <p>
        در نصب تعاملی برای <Ltr className="font-mono">{'default'}</Ltr> رمز قوی
        بگذارید. سرور فرایند ماندگار است؛ کلاینت فقط با آن حرف می‌زند. دیدن نسخه
        و نام ماشین یعنی علاوه بر بالا آمدن سرویس، احراز هویت و اجرای{' '}
        <Ltr>Query</Ltr> هم جواب داده‌اند. نسخه را ثبت کنید تا ماشین بعدی
        ناخواسته متفاوت نشود.
      </p>
    </>
  )
}
