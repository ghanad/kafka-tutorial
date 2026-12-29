import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const migrationSql = `ALTER TABLE lab.logs ADD COLUMN IF NOT EXISTS
 app_version LowCardinality(String) DEFAULT 'unknown';
SELECT app_version,count() FROM lab.logs GROUP BY app_version;`

export function ClickhouseMigrationContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بعد از انتشار تازه، تیم می‌پرسد خطاها مربوط به کدام نسخه برنامه‌اند.
        لازم نیست برای شروع کل تاریخچه را بازنویسی کنیم. ابتدا تغییر سازگار را
        روی نمونه جدا امتحان می‌کنیم:
      </p>

      <CodeBlock code={migrationSql} language="sql" />

      <p>
        برای <Ltr>Part</Ltr> قدیمی که هنوز ستون را ندارد، مقدار پیش‌فرض هنگام
        خواندن محاسبه می‌شود. دیدن صد هزار{' '}
        <Ltr className="font-mono">{'unknown'}</Ltr> به این معنی نیست که صد
        هزار مقدار روی دیسک نوشته شده‌اند. اگر بعداً عبارت پیش‌فرض را تغییر
        بدهیم، ردیف‌های فاقد مقدار فیزیکی ممکن است نتیجه دیگری نشان دهند.
      </p>

      <p>
        ابتدا جدول‌ها و مسیرهای خواندن و نوشتن را سازگار می‌کنیم، بعد
        تولیدکننده را با فهرست نام ستون‌ها منتشر می‌کنیم. از اولین دقیقه انتظار
        صفر شدن <Ltr className="font-mono">{'unknown'}</Ltr> را نداریم. سهم آن
        را فقط بین لاگ‌های تازه، به تفکیک سرویس، می‌سنجیم. اگر مجبور به برگشت
        برنامه شویم، ستون اختیاری مانع ارسال نسخه قبل نمی‌شود.
      </p>
    </>
  )
}
