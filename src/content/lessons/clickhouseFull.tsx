import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const fullDiskSql = `SELECT database,table,disk_name,
 formatReadableSize(sum(bytes_on_disk)) AS used
FROM system.parts WHERE active
GROUP BY database,table,disk_name
ORDER BY sum(bytes_on_disk) DESC LIMIT 12;`

export function ClickhouseFullContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هشدار فضای آزاد رسیده. یکی از همکارها می‌خواهد بزرگ‌ترین پوشه زیر مسیر داده
        را پاک کند. دست نگه می‌داریم؛ فایل‌های یک <Ltr>Part</Ltr> مستقل از وضعیت
        ثبت‌شده سرور نیستند.
      </p>

      <CodeBlock code={fullDiskSql} language="sql" />

      <p>
        این فهرست را با مصرف فایل‌سیستم مقایسه می‌کنیم. اختلاف ممکن است مربوط به
        قطعه‌های غیرفعال، فایل‌های موقت، لاگ سیستم یا نسخه‌های محلی باشد. اگر{' '}
        <Ltr>Merge</Ltr> بزرگ در جریان است، خروجی هنوز کنار ورودی‌ها فضا می‌خواهد.
      </p>

      <p>
        اول بار غیرضروری را کم می‌کنیم، برای ورودی بافر مطمئن در نظر می‌گیریم و اگر
        ممکن است فضا اضافه می‌کنیم. حذف ردیفی بزرگ ممکن است خودش نیازمند بازنویسی
        باشد. تنها اگر یک پارتیشن کامل خارج از قرارداد نگهداری است، بعد از تأیید
        دامنه، نسخه پشتیبان و مجوز حذف، کنار گذاشتن همان پارتیشن را بررسی می‌کنیم.
      </p>
    </>
  )
}
