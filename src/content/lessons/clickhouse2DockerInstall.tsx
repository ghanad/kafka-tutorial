import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const composeYaml = `services:
  clickhouse:
    image: clickhouse/clickhouse-server:\${CH_TAG:?set_CH_TAG}
    ports:
      - "127.0.0.1:8123:8123"
      - "127.0.0.1:9000:9000"
    volumes:
      - ch_data:/var/lib/clickhouse
      - ch_config:/etc/clickhouse-server
      - ch_logs:/var/log/clickhouse-server
    environment:
      CLICKHOUSE_PASSWORD: \${CLICKHOUSE_PASSWORD:?set_CLICKHOUSE_PASSWORD}
volumes:
  ch_data: {}
  ch_config: {}
  ch_logs: {}`

const composeCommands = `read -rp 'ClickHouse image tag: ' CH_TAG
export CH_TAG
read -rsp 'ClickHouse password: ' CLICKHOUSE_PASSWORD; echo
export CLICKHOUSE_PASSWORD
docker compose up -d
docker compose exec clickhouse clickhouse-client --password`

export function Clickhouse2DockerInstallContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Docker</Ltr> برای تیم <Ltr>DevOps</Ltr> بانک آرین انتخاب طبیعی بود،
        چون همه‌ی سرویس‌های کنار <Ltr>ClickHouse</Ltr> را هم با همان روش مستند
        کرده بودند. اما <Ltr>Docker</Ltr> در <Ltr>ClickHouse</Ltr> دو تله دارد
        که اگر رعایت نشود، داده از دست می‌رود.
      </p>

      <h2>تله‌ی اول: نگهداری داده</h2>

      <p>
        اگر داده را در لایه‌ی نوشتنی کانتینر بگذارید، با حذف کانتینر همه چیز
        می‌رود. راه‌حل، <Ltr>mount</Ltr> کردن یک <Ltr>volume</Ltr> به مسیر داده
        و مسیر تنظیمات است. در فایل <Ltr>compose</Ltr> دو مسیر جدا تعریف می‌شود:
        یکی برای پیکربندی و یکی برای داده. بهتر است مسیر لاگ هم جدا باشد تا حجم
        لاگ باعث پر شدن لایه‌ی کانتینر نشود.
      </p>

      <p>
        یک نمونه‌ی تنظیمات که در محیط توسعه‌ی آن‌ها جواب داد این شکل بود: تصویر
        رسمی <Ltr>clickhouse/clickhouse-server</Ltr> با تگ نسخه‌ی مشخص به‌جای{' '}
        <Ltr>latest</Ltr>، پورت‌ها برای ۸۱۲۳ و ۹۰۰۰ روی <Ltr>loopback</Ltr>، یک{' '}
        <Ltr>volume</Ltr> برای داده، یک <Ltr>volume</Ltr> برای تنظیمات، یک{' '}
        <Ltr>volume</Ltr> برای لاگ و متغیر رمز عبور کاربر پیش‌فرض.
      </p>

      <CodeBlock code={composeYaml} language="yaml" filename="compose.yaml" />

      <CodeBlock code={composeCommands} language="bash" filename="terminal" />

      <h2>تله‌ی دوم: تصویر و کلاینت</h2>

      <p>
        تصویر رسمی هم سرور دارد و هم کلاینت. گاهی تیم‌ها یک کانتینر جداگانه فقط
        برای کلاینت می‌سازند که کار درستی است، اما راحت‌ترین راه این است که با{' '}
        <Ltr>exec</Ltr> وارد همان کانتینر سرور شوید و کلاینت را اجرا کنید. اگر
        از <Ltr>compose</Ltr> استفاده می‌کنید، می‌توانید یک سرویس واحد با نام{' '}
        <Ltr>clickhouse</Ltr> تعریف کنید و از داخل شبکه‌ی همان{' '}
        <Ltr>compose</Ltr>، سرویس‌های دیگر با نام <Ltr>clickhouse</Ltr> به آن
        وصل شوند.
      </p>

      <p>
        نکته‌ی شبکه: اگر <Ltr>Kafka</Ltr> و <Ltr>ClickHouse</Ltr> هر دو در{' '}
        <Ltr>Docker</Ltr> هستند، بهتر است در یک شبکه‌ی مشترک باشند و آدرس{' '}
        <Ltr>Kafka</Ltr> در جدول <Ltr>Kafka</Ltr> با نام سرویس کانتینری نوشته
        شود، نه با <Ltr>localhost</Ltr>. در غیر این صورت، <Ltr>ClickHouse</Ltr>{' '}
        در پیام‌ها گیر می‌کند و علتش را ماه‌ها پیدا نمی‌کنند.
      </p>

      <h2>تصمیم نهایی: باینری یا Docker؟</h2>

      <p>
        برای محیط تولید، تیم بانک به این نتیجه رسید که باینری روی سرور بهتر است،
        چون مدیریت منابع <Ltr>CPU</Ltr> و دیسک و <Ltr>systemd</Ltr> و
        مانیتورینگ ساده‌تر است. <Ltr>Docker</Ltr> را برای محیط توسعه و آموزش
        نگه داشتند. هیچ‌کدام غلط نیست؛ انتخاب به سطح بلوغ عملیاتی تیم بستگی
        دارد.
      </p>
    </>
  )
}
