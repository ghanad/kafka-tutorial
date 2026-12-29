import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const restoreSql = `RESTORE TABLE lab.logs AS lab.logs_check
FROM Disk('backups','shift-01.zip');
SELECT service,count(),countIf(status>=500),min(ts),max(ts)
FROM lab.logs_check GROUP BY service;`

export function ClickhouseRestoreContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        روی محیط آزمایشی، خودمان را جای مسئول شیفت می‌گذاریم. از لحظه اعلام حادثه
        زمان می‌گیریم. اگر جدول اصلی هنوز چیزی دارد، نمی‌خواهیم با وارد کردن داده
        قدیمی روی آن، مرز بین سالم و خراب را گم کنیم.
      </p>

      <CodeBlock code={restoreSql} language="sql" />

      <p>
        نام مقصد باید تازه باشد. در نمونه دست‌نخورده انتظار داریم پنجاه هزار پرداخت
        و هزار خطای پرداخت ببینیم. زمان ابتدا و انتها را با گزارشی که لحظه بکاپ ثبت
        کرده‌ایم تطبیق می‌دهیم. برابر بودن تعداد به‌تنهایی کافی نیست؛ ممکن است یک
        بازه جا افتاده و دیگری دوباره شمرده شده باشد.
      </p>

      <p>
        قبل از تغییر مقصد داشبورد، بازپخش را تا نقطه توافق‌شده پیش می‌بریم و
        خلاصه‌ها را هم تطبیق می‌دهیم. این تمرین برای <Ltr>MergeTree</Ltr> معمولی
        است. روی جدول <Ltr>Replicated</Ltr>، بازیابی آزمایشی باید از مسیرهای{' '}
        <Ltr>Keeper</Ltr> تولید هم جدا باشد.
      </p>
    </>
  )
}
