import { Ltr } from '../../components/ui/Ltr'
import { ClickhouseRoutingExplainer } from '../../components/simulators/ClickhouseRoutingExplainer'

export function ClickhouseRoutingContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        برای اینکه گزارش هر سرویس محلی بماند، کلید توزیع را نام سرویس می‌گذاریم.
        روز فروش ویژه، پرداخت ۹۰ درصد ترافیک را می‌گیرد. حالا هر تعداد ماشین هم
        داشته باشیم، کلید <Ltr className="font-mono">{'pay'}</Ltr> همیشه به یک
        مقصد می‌رود.
      </p>

      <ClickhouseRoutingExplainer />

      <p>
        در گام‌های توضیح تعاملی، تفاوت توزیع بر اساس سرویس و هش شناسه درخواست را
        می‌بینید. اگر شناسه‌ها متنوع باشند،{' '}
        <Ltr className="font-mono">{'cityHash64(request_id)'}</Ltr> معمولاً بار را
        بهتر پخش می‌کند. هزینه‌اش این است که گزارش یک سرویس ممکن است به همه
        شاردها نیاز داشته باشد. برای همین در جدول محلی هنوز ترتیب سرویس و زمان
        مفید است.
      </p>

      <p>
        در داده آزمایشگاه شناسه‌ها یکتایند. در تولید اول سهم شناسه خالی یا مقدار
        ثابت <Ltr className="font-mono">{'unknown'}</Ltr> را می‌سنجیم. هش یک مقدار
        ثابت همیشه ثابت است. همچنین سهم بایت هر شارد را ببینید؛ تقسیم مساوی تعداد
        ردیف‌ها تضمین نمی‌کند شاردی که پیام‌های بزرگ گرفته فضای کافی داشته باشد.
      </p>
    </>
  )
}
