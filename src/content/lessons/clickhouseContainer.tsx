import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const composeYaml = `services:
  db:
    image: clickhouse/clickhouse-server:\${CH_TAG:?set_CH_TAG}
    volumes:
      - labdata:/var/lib/clickhouse
volumes:
  labdata: {}`

const composeCommands = `# Set CH_TAG to an existing, supported, exact version tag first.
read -rp 'ClickHouse image tag: ' CH_TAG
export CH_TAG
docker compose up -d
docker compose exec db clickhouse-client`

export function ClickhouseContainerContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        همکار تازه‌وارد می‌خواهد فقط آخر هفته آزمایش کند. نیازی نیست کنار نصب
        لینوکسی یک دیتابیس دائمی دیگر راه بیندازد. این مسیر جایگزین فصل سوم
        است. نمونه <Ltr className="font-mono">{'compose.yaml'}</Ltr>، با
        کلاینت داخل کانتینر و بدون انتشار پورت:
      </p>

      <CodeBlock code={composeYaml} language="yaml" />

      <CodeBlock code={composeCommands} language="bash" filename="terminal" />

      <p>
        در این تمرین محلی از کاربر پیش‌فرض داخل کانتینر استفاده می‌کنیم؛ شبکه یا
        پورت عمومی اضافه نکنید. تگ معتبر را از{' '}
        <a
          href="https://hub.docker.com/r/clickhouse/clickhouse-server"
          target="_blank"
          rel="noreferrer"
        >
          تصویر رسمی
        </a>{' '}
        بگیرید. بعد از آماده شدن سرویس، نمونه فصل سوم را اینجا بسازید.{' '}
        <Ltr className="font-mono">{'docker compose down'}</Ltr> کانتینر را
        برمی‌دارد ولی <Ltr>Volume</Ltr> نام‌دار می‌ماند. اگر با بالا آمدن دوباره
        جدول قبلی را دیدید، دقیقاً همان اتفاقی افتاده که می‌خواستیم. این ماندگاری
        محلی جای بکاپ را نمی‌گیرد.
      </p>
    </>
  )
}
