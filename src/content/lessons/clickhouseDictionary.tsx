import { CodeBlock } from '../../components/ui/CodeBlock'
import { Ltr } from '../../components/ui/Ltr'

const cardinalityQuery = `SELECT count(), uniqExact(service), uniqExact(request_id)
FROM lab.logs;`

export function ClickhouseDictionaryContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اگر فهرست نام سرویس‌های شیفت را روی کاغذ بنویسیم، دو خط بیشتر نمی‌شود. برای شناسه درخواست‌ها صد هزار خط لازم داریم. به تعداد مقادیر متمایز یک ستون، کاردینالیتی می‌گوییم.
      </p>
      <CodeBlock code={cardinalityQuery} language="sql" />
      <p>
        روی نمونه اولیه جواب به‌ترتیب صد هزار، دو و صد هزار است. حالا تصور کنید بالای هر دسته داده بنویسیم صفر یعنی <Ltr className="font-mono">{'cart'}</Ltr> و یک یعنی <Ltr className="font-mono">{'pay'}</Ltr>. برای هر ردیف به‌جای متن، شماره‌اش را نگه می‌داریم. <Ltr className="font-mono">{'LowCardinality(String)'}</Ltr> از همین ایده فرهنگ مقادیر استفاده می‌کند. در <Ltr>Query</Ltr> هنوز با خود نام سرویس کار می‌کنیم.
      </p>
      <p>
        برای شناسه‌ای که یک بار ظاهر می‌شود باید هم مقدار اصلی را در فرهنگ بنویسیم، هم نشانی‌اش را نگه داریم. اینجا احتمالاً چیزی نصیبمان نمی‌شود. تعداد متمایز را در داده نماینده بسنجید؛ اندازه فرهنگ و الگوی تکرار در قطعه‌های واقعی مهم‌تر از یک حد جادویی است.
      </p>
    </>
  )
}
