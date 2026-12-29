import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const manyPartsSql = `SELECT partition_id,count() AS parts,
 sum(rows) AS n,round(avg(rows)) AS avg_rows
FROM system.parts WHERE active AND database='lab'
 AND table='logs' GROUP BY partition_id ORDER BY parts DESC;`

export function ClickhouseManyContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        ساعت دو بامداد، فرستنده شروع به <Ltr>Retry</Ltr> کرده. اولین کارمان زیاد
        کردن سقف <Ltr>Part</Ltr>ها نیست. می‌خواهیم بفهمیم مشکل در یک پارتیشن داغ
        است یا کل ماشین.
      </p>

      <CodeBlock code={manyPartsSql} language="sql" />

      <p>
        اگر تعداد در چند نمونه متوالی بالا می‌رود و اندازه متوسط پایین می‌آید، زمان
        آخرین تغییر فرستنده را می‌پرسیم. در داستان ما مهلت دسته‌بندی اشتباهاً از
        ثانیه به میلی‌ثانیه تغییر کرده. آن را برمی‌گردانیم و با رعایت ظرفیت بافر،
        سرعت بازپخش را محدود می‌کنیم.
      </p>

      <p>
        اگر اندازه دسته تغییری نکرده، وضعیت{' '}
        <Ltr className="font-mono">{'system.merges'}</Ltr>، دیسک و خطاهای
        پس‌زمینه را بررسی می‌کنیم. اجرای سراسری{' '}
        <Ltr className="font-mono">{'OPTIMIZE FINAL'}</Ltr> وسط فشار ممکن است همان{' '}
        <Ltr>I/O</Ltr> کمی را هم که داریم بگیرد. نشانه بهبود، توقف رشد قطعه‌ها
        همراه با کاهش عقب‌ماندگی ورودی است.
      </p>
    </>
  )
}
