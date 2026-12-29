import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const checkService = `systemctl status clickhouse-server --no-pager
sudo ss -lntp | grep -E ':(8123|9000)\\b'
curl -fsS http://127.0.0.1:8123/ping`

export function ClickhouseServiceContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        کلاینت می‌گوید اتصال برقرار نشد. قبل از دست بردن در تنظیمات شبکه، روی
        خود ماشین سه سؤال می‌پرسیم: فرایند زنده است؟ روی چه آدرسی گوش می‌دهد؟
        یک درخواست ساده را جواب می‌دهد؟
      </p>

      <CodeBlock code={checkService} language="bash" filename="terminal" />

      <p>
        در تنظیم معمول، <Ltr className="font-mono">{'8123'}</Ltr> برای{' '}
        <Ltr>HTTP</Ltr> و <Ltr className="font-mono">{'9000'}</Ltr> برای پروتکل{' '}
        <Ltr>Native</Ltr> کلاینت است. پاسخ{' '}
        <Ltr className="font-mono">{'Ok.'}</Ltr> از اولی، مجوز ورود کاربر به دومی
        را ثابت نمی‌کند. اگر اتصال رد می‌شود اول آدرس و پورت را ببینید؛ اگر پیام
        خطای رمز دارید، درخواست به سرور رسیده است.
      </p>

      <p>
        اگر فرایند بالا نمی‌آید، سرنخ را در{' '}
        <Ltr className="font-mono">
          {'sudo journalctl -u clickhouse-server -n 80'}
        </Ltr>{' '}
        و{' '}
        <Ltr className="font-mono">{'/var/log/clickhouse-server/'}</Ltr> پیدا
        کنید. تغییرات محلی سرور را در فایل‌های کوچک زیر{' '}
        <Ltr className="font-mono">{'/etc/clickhouse-server/config.d/'}</Ltr> نگه
        دارید تا برگشت آخرین تغییر ساده باشد. برای حل خطای اتصال، همه رابط‌ها را
        عمومی نکنید.
      </p>
    </>
  )
}
