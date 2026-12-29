import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const queryLogSql = `SELECT query_id,query_duration_ms,read_rows,
 read_bytes,memory_usage,result_rows
FROM system.query_log
WHERE type='QueryFinish' AND query_kind='Select'
 AND event_time > now()-INTERVAL 15 MINUTE
ORDER BY query_duration_ms DESC LIMIT 10;`

export function ClickhouseQuerylogContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دو نفر یک <Ltr>Query</Ltr> را اجرا کرده‌اند و زمان‌های متفاوت دیده‌اند.
        برای قضاوت، تاریخچه خود سرور را می‌بینیم. اگر ثبت <Ltr>Query</Ltr> فعال
        باشد، رویدادها با کمی تأخیر وارد این جدول می‌شوند.
      </p>

      <CodeBlock code={queryLogSql} language="sql" />

      <p>
        اگر گزارش فقط دو سطر تحویل داده ولی میلیون‌ها سطر خوانده، بررسی می‌کنیم
        آیا آن محاسبه ذاتاً نیازمند کل تاریخچه بوده یا فیلتر کمکی نکرده. اگر میزان
        خواندن مثل قبل است ولی زمان دو برابر شده، رقابت منابع و انتظار شبکه را هم
        بررسی می‌کنیم.
      </p>

      <p>
        <Ltr className="font-mono">{'read_bytes'}</Ltr> را معادل بایت فیزیکی دیسک
        نگیرید. این جدول هم محلی است؛ در اجرای توزیع‌شده باید نقش هماهنگ‌کننده و
        زیرپرس‌وجوها را با{' '}
        <Ltr className="font-mono">{'initial_query_id'}</Ltr> تشخیص داد تا کار را
        دوبار جمع نزنیم. شکست‌ها هم با فیلتر فعلی نمایش داده نمی‌شوند.
      </p>
    </>
  )
}
