import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const prewhereQuery = `SELECT ts,message FROM lab.logs
PREWHERE service='pay' AND status>=500
ORDER BY ts DESC LIMIT 20;`

export function ClickhousePrewhereContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        مسئول شیفت این بار خود پیام خطا را می‌خواهد. نمی‌توانیم ستون{' '}
        <Ltr className="font-mono">{'message'}</Ltr> را حذف کنیم، اما می‌توانیم
        قبل از باز کردن بسته سنگین پیام‌ها ببینیم کدام بخش‌ها اصلاً خطایی دارند.
      </p>

      <CodeBlock code={prewhereQuery} language="sql" />

      <p>
        در مرحله اول ستون‌های لازم برای شرط خوانده می‌شوند. اگر در بخشی هیچ سطری
        باقی نماند، می‌شود از خواندن داده پیام آن بخش صرف‌نظر کرد. اگر تقریباً
        در هر بخش یک خطا داشته باشیم، صرفه‌جویی ممکن است خیلی کمتر از چیزی باشد
        که از سهم دو درصدی خطا حدس می‌زنیم.
      </p>

      <p>
        <Ltr>ClickHouse</Ltr> می‌تواند خودش بعضی شرط‌های{' '}
        <Ltr className="font-mono">{'WHERE'}</Ltr> را به این مرحله منتقل کند.
        قبل از تغییر همه گزارش‌ها، نسخه عادی را با همین نسخه از نظر بایت
        خوانده‌شده مقایسه کنید. روی پیام ثابت و کوتاه آزمایشگاه انتظار تفاوت
        چشمگیر نداشته باشید.
      </p>
    </>
  )
}
