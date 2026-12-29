import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const asyncInsert = `CREATE TABLE lab.inbox (id UInt64) ENGINE=MergeTree ORDER BY id;
INSERT INTO lab.inbox SETTINGS async_insert=1,
 wait_for_async_insert=1 VALUES (1);`

export function ClickhouseAsyncContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        بعضی فرستنده‌ها دست ما نیستند. هر کدام درخواست کوچکی می‌فرستند و
        نمی‌توانند با بقیه هماهنگ شوند. می‌شود جمع کردن درخواست‌های سازگار را به
        خود <Ltr>ClickHouse</Ltr> سپرد.
      </p>

      <CodeBlock code={asyncInsert} language="sql" />

      <p>
        در این حالت سرور می‌تواند داده را مدتی در بافر نگه دارد، ولی کلاینت برای
        تأیید تخلیه موفق آن منتظر می‌ماند. تأخیری که در پاسخ <Ltr>INSERT</Ltr>{' '}
        حس می‌کنیم بخشی از همین قرارداد است. این پاسخ به‌تنهایی قول ثبت روی همه{' '}
        <Ltr>Replica</Ltr>ها نیست.
      </p>

      <p>
        با{' '}
        <Ltr className="font-mono">{'wait_for_async_insert=0'}</Ltr> پاسخ
        می‌تواند پیش از نوشته شدن داده برگردد. اگر بعداً خطایی رخ بدهد، فرستنده
        قبلاً تصور کرده کار تمام است. برای لاگ‌هایی که نبودنشان نرخ خطا را عوض
        می‌کند، به‌خاطر چند میلی‌ثانیه این بازخورد را از دست نمی‌دهیم. یک کلاینت
        سریال هم به‌تنهایی فرصت کمی برای جمع شدن چند درخواست هم‌زمان ایجاد
        می‌کند.
      </p>
    </>
  )
}
