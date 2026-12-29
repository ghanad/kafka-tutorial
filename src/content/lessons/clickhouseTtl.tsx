import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const retainedTable = `CREATE TABLE lab.retained AS lab.logs
ENGINE=MergeTree
PARTITION BY toYYYYMM(ts)
ORDER BY (service, ts)
TTL toDateTime(ts) + INTERVAL 30 DAY DELETE;`

export function ClickhouseTtlContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تیم توافق کرده لاگ خام را سی روز نگه داریم. ساعت ۹:۰۴ روز سی‌ویکم هنوز یک ردیف قدیمی پیدا می‌شود. آیا تنظیم اشتباه است؟
      </p>
      <p>
        بیایید نسخه ماهانه را به‌صورت یک جدول خالی جدا بسازیم. این دستور نه داده قبلی را جابه‌جا می‌کند و نه فرستنده را تغییر می‌دهد.
      </p>
      <CodeBlock code={retainedTable} language="sql" />
      <p>
        عبارت <Ltr>TTL</Ltr> زمان واجد شرایط شدن برای حذف را تعیین می‌کند. پاک‌سازی فیزیکی به کار پس‌زمینه وابسته است. اگر همه ردیف‌های یک قطعه منقضی شده باشند، کنار گذاشتن کل آن آسان‌تر از بازنویسی بخشی از آن است.
      </p>
      <p>
        در این قرارداد ساعت از زمان رخداد شروع می‌شود. پس لاگ ۴۰ روز پیش که امروز رسیده از همین حالا منقضی است. اگر بعد از روز سی‌ام حتی نمایش رکورد ممنوع است، دسترسی خواندن را هم محدود کنید و برای نسخه‌های پشتیبان سیاست جدا داشته باشید.
      </p>
    </>
  )
}
