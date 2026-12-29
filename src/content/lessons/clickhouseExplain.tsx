import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const explainQuery = `EXPLAIN indexes=1
SELECT count() FROM lab.logs WHERE service='pay';

EXPLAIN indexes=1
SELECT count() FROM lab.logs WHERE request_id='r-100';`

export function ClickhouseExplainContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        پشتیبانی می‌گوید جست‌وجوی <Ltr className="font-mono">{'r-100'}</Ltr> باید سریع باشد، چون فقط یک جواب دارد. برای بررسی، به‌جای زمان‌سنج اول از خود برنامه‌ریز می‌پرسیم چند بخش را می‌تواند کنار بگذارد.
      </p>
      <CodeBlock code={explainQuery} language="sql" />
      <p>
        در خروجی دنبال <Ltr className="font-mono">{'PrimaryKey'}</Ltr> و <Ltr className="font-mono">{'Granules'}</Ltr> بگردید. کسری مثل <Ltr className="font-mono">{'7/13'}</Ltr> یعنی از سیزده گروه، هفت گروه در آن مرحله باقی مانده‌اند. این عدد مثالی است، نه خروجی تضمین‌شده.
      </p>
      <p>
        شرط سرویس معمولاً اجازه می‌دهد بخش بزرگی از سبد خرید را حذف کنیم. شناسه در کلید نیست؛ با وجود تنها یک جواب، ممکن است همه گروه‌ها کاندید بمانند. فرق مهم همین است: کم بودن تعداد جواب‌ها با کم بودن هزینه پیدا کردنشان یکی نیست. برای آزمایش منصفانه، روی داده بزرگ‌تر و با تعداد <Ltr>Part</Ltr> مشابه هم بررسی کنید.
      </p>
    </>
  )
}
