import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const inspectCompression = `SELECT \`column\`, sum(data_uncompressed_bytes) AS raw,
 sum(data_compressed_bytes) AS packed
FROM system.parts_columns
WHERE database='lab' AND table='logs' AND active
GROUP BY \`column\` ORDER BY packed DESC;`

export function ClickhouseCompressionContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        تیم زیرساخت حجم فایل‌های متنی را جمع زده و با همان عدد دیسک سفارش داده.
        اما داخل جدول، نام <Ltr className="font-mono">{'pay'}</Ltr> هزاران بار
        کنار خودش می‌آید و زمان‌های نزدیک تفاوت کمی دارند. این نظم فرصت خوبی
        برای فشرده‌سازی است.
      </p>

      <CodeBlock code={inspectCompression} language="sql" />

      <p>
        اینجا <Ltr className="font-mono">{'raw'}</Ltr> اندازه داده ستونی قبل از
        فشرده‌سازی است، نه اندازه <Ltr>JSON</Ltr> روی شبکه. پیام ثابت{' '}
        <Ltr className="font-mono">{'demo'}</Ltr> در نمونه ما بیش از حد خوب
        فشرده می‌شود. بر اساسش خرید نکنید!
      </p>

      <p>
        اگر روی داده واقعی فضا گران است، نسخه‌ای با <Ltr>ZSTD</Ltr> را کنار{' '}
        <Ltr>LZ4</Ltr> آزمایش کنید. فشرده‌سازی بیشتر می‌تواند خواندن از دیسک را
        کمتر کند اما هنگام نوشتن <Ltr>CPU</Ltr> بخواهد. علاوه بر حجم، زمان ورود
        و زمان اجرای همان گزارش صبح را روی هر دو نسخه بسنجید.
      </p>
    </>
  )
}
