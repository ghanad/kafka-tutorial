import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createRoles = `CREATE ROLE dashboard_reader;
GRANT SELECT ON lab.counters TO dashboard_reader;
CREATE ROLE log_writer;
GRANT INSERT ON lab.logs TO log_writer;`

export function ClickhouseRolesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای راه افتادن نمودار، رمز مدیر را به <Ltr>Grafana</Ltr> داده‌ایم. حالا هر
        کسی که بتواند از اتصال آن <Ltr>Query</Ltr> دلخواه بفرستد، اختیارات خیلی
        بیشتری از دیدن نمودار دارد. از کاری که واقعاً لازم است شروع می‌کنیم.
      </p>

      <CodeBlock code={createRoles} language="sql" />

      <p>
        این دستورها به حساب دارای مجوز مدیریت دسترسی نیاز دارند و فقط نقش می‌سازند.
        بعد از ساخت کاربران مستقل با روش امن سازمان، با الگویی مثل{' '}
        <Ltr className="font-mono">
          {'GRANT dashboard_reader TO grafana_user'}
        </Ltr>{' '}
        نقش را وصل و نقش فعال را بررسی می‌کنیم. در کلاستر، دسترسی باید در تمام
        مسیر اجرا درست باشد.
      </p>

      <p>
        آزمون مهم فقط باز شدن نمودار نیست. کاربر <Ltr>Grafana</Ltr> باید بتواند
        شمارنده را ببیند و در خواندن{' '}
        <Ltr className="font-mono">{'lab.logs'}</Ltr> شکست بخورد. اگر گزارش جدید
        زمان پاسخ می‌خواهد، اول می‌پرسیم آیا می‌شود خلاصه مناسب به نقش داد یا
        واقعاً متن خام لازم است.
      </p>
    </>
  )
}
