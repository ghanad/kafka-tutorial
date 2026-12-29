import { ClickhouseGranulesExplainer } from '../../components/simulators/ClickhouseGranulesExplainer'
import { Ltr } from '../../components/ui/Ltr'

export function ClickhouseGranulesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        دفتر بزرگی را فرض کنید که ردیف‌هایش بر اساس سرویس و بعد زمان مرتب شده‌اند. به‌جای نوشتن نشانی همه ردیف‌ها، بالای یک برگه جدا فقط اولین کلید هر چند هزار ردیف را یادداشت می‌کنیم. برگه کوچک می‌ماند و برای رد کردن بخش بزرگی از دفتر کافی است.
      </p>
      <p>
        در <Ltr>ClickHouse</Ltr> به این گروه ردیف‌ها <Ltr>Granule</Ltr> می‌گوییم. ایندکس اولیه کم‌تراکم یا <Ltr>Sparse</Ltr> است. از روی کلیدها می‌فهمیم کدام بازه‌ها ممکن است جواب داشته باشند. <Ltr>Mark</Ltr>ها موقعیت خواندن داده ستون‌ها را مشخص می‌کنند. هنوز باید شرط واقعی را روی ردیف‌های کاندید بررسی کنیم.
      </p>
      <ClickhouseGranulesExplainer />
      <p>
        در گام‌های چهارم و پنجم توضیح بالا، کوچک و بزرگ کردن اندازه گروه را مقایسه
        می‌کنیم. گروه ریزتر دقت بیشتری می‌دهد اما نشانه‌های بیشتری لازم دارد. مقدار
        رایج <Ltr className="font-mono">{'index_granularity'}</Ltr> برابر ۸۱۹۲ ردیف
        است؛ محدودیت بایتی هم می‌تواند گروه‌ها را کوچک‌تر کند. این عدد اندازه ثابت
        هر بار خواندن دیسک نیست.
      </p>
    </>
  )
}
