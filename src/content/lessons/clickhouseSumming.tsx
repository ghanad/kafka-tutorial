import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const countersTable = `CREATE TABLE lab.counters (
 minute DateTime('UTC'), service String, errors UInt64
) ENGINE=SummingMergeTree(errors) ORDER BY (service,minute);

SELECT service,minute,sum(errors) FROM lab.counters
GROUP BY service,minute;`

export function ClickhouseSummingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        هر فرستنده می‌تواند تعداد خطاهای یک دقیقه را بشمارد. فرستنده اول سه خطا و دومی پنج خطا برای همان دقیقه گزارش می‌کند. این بار آخرین گزارش جای قبلی را نمی‌گیرد؛ جواب هشت است.
      </p>
      <CodeBlock code={countersTable} language="sql" />
      <p>
        جدول تازه خالی است. اگر دو گزارش برسند، ممکن است مدتی دو سطر جدا داشته باشیم و بعد یک سطر با مقدار هشت. <Ltr className="font-mono">{'sum'}</Ltr> در هر دو حالت درست می‌خواند. مشخص کردن <Ltr className="font-mono">{'errors'}</Ltr> در تعریف موتور هم روشن می‌کند چه چیزی باید جمع شود.
      </p>
      <p>
        اگر فرستنده اول به‌جای سهم تازه، مجموع تجمعی خودش را از سه به چهار گزارش کند، جمع کردن سه و چهار اشتباه است. قبل از انتخاب این موتور، از تیم فرستنده بپرسید «این عدد چقدر اضافه شده، یا تا این لحظه چقدر شده؟»
      </p>
    </>
  )
}
