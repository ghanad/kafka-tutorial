import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const explainPipeline = `EXPLAIN PIPELINE
SELECT service, avg(duration_ms)
FROM lab.logs GROUP BY service SETTINGS max_threads=4;`

export function ClickhousePipelineContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        گزارش پرداخت روی سرور خلوت سریع است. با باز شدن چند داشبورد هم‌زمان، همه
        کند می‌شوند. آیا باید اجازه بدهیم هر <Ltr>Query</Ltr> از هسته‌های بیشتری
        استفاده کند؟
      </p>

      <CodeBlock code={explainPipeline} language="sql" />

      <p>
        خروجی را از منبع خواندن به سمت نتیجه دنبال کنید. چند مسیر می‌توانند
        بخش‌های متفاوت داده را بخوانند. هر مسیر برای هر سرویس جمع مدت و تعداد
        خودش را می‌سازد. در پایان وضعیت‌های جزئی ترکیب می‌شوند. تعداد مسیرها به
        حجم داده و برنامه اجرا بستگی دارد؛ چهار، سقف این تنظیم است نه وعده چهار
        مسیر.
      </p>

      <p>
        روی سرور خلوت، موازی‌سازی ممکن است زمان یک گزارش را کم کند. اما ده گزارش
        هم‌زمان برای <Ltr>CPU</Ltr> و حافظه رقابت می‌کنند. یک بار با سقف کمتر،
        زمان پاسخ کندترین داشبوردها و تعداد گزارش‌های تکمیل‌شده در دقیقه را
        بسنجید. سریع‌ترین اجرای تنها لزوماً تنظیم مناسب شیفت شلوغ نیست.
      </p>
    </>
  )
}
