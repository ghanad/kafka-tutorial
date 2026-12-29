import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const freshSql = `SELECT service,max(ts) AS event_time,
 max(ingested_at) AS arrival,
 dateDiff('second',max(ts),now64(3)) AS age_s
FROM lab.logs GROUP BY service;`

export function ClickhouseFreshContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        <Ltr>Grafana</Ltr> هنوز جواب <Ltr>SQL</Ltr> می‌گیرد و <Ltr>CPU</Ltr>{' '}
        پایین است. مسئول شیفت می‌گوید آخرین خطایی که با چشم دیده روی نمودار نیست.
        سلامت فرایند را داریم، ولی سلامت مسیر را نه.
      </p>

      <CodeBlock code={freshSql} language="sql" />

      <p>
        اگر زمان ورود جلو می‌رود ولی زمان رویداد عقب مانده، شاید صف در حال بازپخش
        گذشته است. دو بیشینه ممکن است متعلق به دو سطر مختلف باشند؛ با تفریقشان
        تأخیر یک رویداد را محاسبه نکنید. در آزمایشگاه تولیدکننده پیوسته نداریم، پس
        زیاد شدن سن طبیعی است.
      </p>

      <p>
        برای سرویس کم‌ترافیک، یک رویداد آزمایشی علامت‌دار با فاصله معلوم از همان
        مسیر می‌فرستیم و از آمار مشتری‌ها کنار می‌گذاریم. نبودنش را از سمت
        مصرف‌کننده هشدار می‌دهیم. سرویس کاملاً غایب در <Ltr>GROUP BY</Ltr> حتی یک
        سطر هم ندارد؛ نتیجه را با فهرست سرویس‌های مورد انتظار مقایسه کنید.
      </p>
    </>
  )
}
