import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const heavyQuery = `SELECT request_id,count() FROM lab.logs
GROUP BY request_id ORDER BY count() DESC LIMIT 10
SETTINGS max_threads=2,max_memory_usage=268435456,
 max_execution_time=15;`

export function ClickhouseLimitsContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        یکی از همکارها برای پیدا کردن درخواست تکراری، گزارش را به‌جای سرویس بر
        اساس شناسه گروه‌بندی کرده. جدول موقت محاسبه، حالا برای تعداد زیادی کلید
        وضعیت نگه می‌دارد. داشبورد شیفت هم‌زمان از نفس افتاده است.
      </p>

      <CodeBlock code={heavyQuery} language="sql" />

      <p>
        این اعداد فقط برای یک آزمایش‌اند.{' '}
        <Ltr className="font-mono">{'LIMIT 10'}</Ltr> خروجی را کوچک می‌کند؛
        الزاماً ساخت گروه‌های قبلی را ارزان نمی‌کند. محدودیت حافظه برای همین{' '}
        <Ltr>Query</Ltr> روی هر سرور اعمال می‌شود، نه برای مجموع همه گزارش‌ها. سقف
        زمان هم قطع دقیق در ثانیه پانزدهم را تضمین نمی‌کند.
      </p>

      <p>
        برای سیاست پایدار، روی حساب تحلیل‌گر <Ltr>Settings Profile</Ltr> و محدودیت
        تغییر تنظیمات بگذارید. اگر مشکل تکرار صدها گزارش کوچک در یک ساعت است،{' '}
        <Ltr>Quota</Ltr> برای مصرف در بازه زمانی انتخاب مناسب‌تری است. هم‌زمانی را
        هم جدا کنترل کنید.
      </p>
    </>
  )
}
