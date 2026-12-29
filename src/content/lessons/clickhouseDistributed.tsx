import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const createDistributedTable = `CREATE TABLE lab.logs_all AS lab.logs_local
ENGINE=Distributed(ops,lab,logs_local,cityHash64(request_id));`

export function ClickhouseDistributedContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تا اینجا اگر از <Ltr className="font-mono">{'logs_local'}</Ltr> بپرسیم،
        فقط قسمت همین ماشین را می‌بینیم. برای داشبورد یک درِ ورودی می‌خواهیم. با
        فرض تعریف کلاستر <Ltr className="font-mono">{'ops'}</Ltr> در{' '}
        <Ltr className="font-mono">{'remote_servers'}</Ltr> و آماده بودن جدول‌های
        محلی روی همه اعضا، این الگو را روی میزبان پرس‌وجو می‌سازیم:
      </p>

      <CodeBlock code={createDistributedTable} language="sql" />

      <p>
        در خواندن معمول، هماهنگ‌کننده از هر شارد یک <Ltr>Replica</Ltr> مناسب را
        انتخاب می‌کند. مثلاً شمارش‌های جزئی را می‌گیرد و جمع نهایی را تحویل
        می‌دهد. خواندن از همه <Ltr>Replica</Ltr>ها و جمع کردن نتیجه، یک پرداخت را
        چند بار می‌شمارد.
      </p>

      <p>
        برای نوشتن به شاردهایی با جدول محلی <Ltr>Replicated</Ltr>، در تنظیم هر
        شارد{' '}
        <Ltr className="font-mono">{'internal_replication=true'}</Ltr> می‌گذاریم
        تا تحویل اولیه به یک عضو انجام شود. در ارسال پس‌زمینه، تأیید محلی لزوماً
        به معنی رسیدن به مقصد نیست. برای بررسی صف سراغ{' '}
        <Ltr className="font-mono">{'system.distribution_queue'}</Ltr> می‌رویم.
        خود جدول <Ltr>Distributed</Ltr> جای ذخیره اصلی تاریخچه نیست.
      </p>
    </>
  )
}
